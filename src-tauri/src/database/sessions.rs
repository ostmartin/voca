use super::Database;
use crate::{
    AppError,
    speaking_session::{Session, Sessions},
};
use rusqlite::{Connection, OptionalExtension, TransactionBehavior, params};

pub(crate) struct SessionStore(pub(super) Database);

pub(crate) struct ActiveSession {
    pub(crate) session: Session,
    stored_data: String,
}

fn storage_error(_: impl std::fmt::Debug) -> AppError {
    AppError::new(
        "session_storage",
        "Could not read or save sessions locally.",
    )
}

impl SessionStore {
    async fn run<T: Send + 'static>(
        &self,
        work: impl FnOnce(&mut Connection) -> Result<T, AppError> + Send + 'static,
    ) -> Result<T, AppError> {
        self.0.run(work).await.map_err(storage_error)?
    }

    pub(crate) async fn load(&self, legacy: Option<String>) -> Result<Sessions, AppError> {
        self.run(move |db| {
            if let Some(legacy) = legacy {
                import_legacy(db, &legacy)?;
            }
            let active = read_active(db)?.map(|active| active.session);
            let mut query = db.prepare(
                "SELECT data FROM sessions WHERE has_feedback = 1 ORDER BY started_at DESC, rowid DESC",
            ).map_err(storage_error)?;
            let history = query.query_map([], |row| row.get::<_, String>(0)).map_err(storage_error)?
                .map(|row| decode(&row.map_err(storage_error)?))
                .collect::<Result<_, _>>()?;
            Ok(Sessions { active, history })
        }).await
    }

    pub(crate) async fn active(&self) -> Result<Option<ActiveSession>, AppError> {
        self.run(|db| read_active(db)).await
    }

    pub(crate) async fn select(&self, id: Option<String>) -> Result<Option<Session>, AppError> {
        self.run(move |db| {
            let tx = db
                .transaction_with_behavior(TransactionBehavior::Immediate)
                .map_err(storage_error)?;
            let session = if let Some(id) = &id {
                let data = tx
                    .query_row(
                        "SELECT data FROM sessions WHERE id = ?1 AND has_feedback = 1",
                        [id],
                        |row| row.get::<_, String>(0),
                    )
                    .optional()
                    .map_err(storage_error)?
                    .ok_or_else(|| {
                        AppError::new("session_state", "This saved session is unavailable.")
                    })?;
                Some(decode(&data)?)
            } else {
                None
            };
            tx.execute("UPDATE session_state SET active_id = ?1 WHERE id = 1", [id])
                .map_err(storage_error)?;
            tx.commit().map_err(storage_error)?;
            Ok(session)
        })
        .await
    }

    pub(crate) async fn create(&self, session: Session) -> Result<ActiveSession, AppError> {
        self.run(move |db| {
            let tx = db
                .transaction_with_behavior(TransactionBehavior::Immediate)
                .map_err(storage_error)?;
            let stored_data = encode(&session)?;
            let inserted = insert_session(&tx, &session, &stored_data)?;
            let updated = tx
                .execute(
                    "UPDATE session_state SET active_id = ?1 WHERE id = 1 AND active_id IS NULL",
                    [&session.id],
                )
                .map_err(storage_error)?;
            if inserted == 0 || updated == 0 {
                return Err(AppError::new(
                    "session_state",
                    "A session is already active.",
                ));
            }
            tx.commit().map_err(storage_error)?;
            Ok(ActiveSession {
                session,
                stored_data,
            })
        })
        .await
    }

    pub(crate) async fn update_reply(
        &self,
        mut active: ActiveSession,
    ) -> Result<ActiveSession, AppError> {
        self.run(move |db| {
            let data = encode(&active.session)?;
            let updated = db
                .execute(
                    "UPDATE sessions SET data = ?1, has_feedback = ?2 WHERE id = ?3 AND data = ?4
                 AND id = (SELECT active_id FROM session_state WHERE id = 1)",
                    params![
                        data,
                        active.session.feedback.is_some(),
                        active.session.id,
                        active.stored_data
                    ],
                )
                .map_err(storage_error)?;
            if updated == 0 {
                return Err(AppError::new(
                    "session_state",
                    "This session has changed. Try again.",
                ));
            }
            active.stored_data = data;
            Ok(active)
        })
        .await
    }

    #[cfg(test)]
    pub(crate) async fn set_completion_interruption(&self, enabled: bool) -> Result<(), AppError> {
        self.run(move |db| {
            let sql = if enabled {
                "CREATE TRIGGER interrupt_completion BEFORE UPDATE OF data ON sessions
                 WHEN (json_array_length(NEW.data, '$.turns') = 3
                       AND json_array_length(OLD.data, '$.turns') < 3)
                   OR json_type(NEW.data, '$.feedback') = 'object'
                 BEGIN SELECT RAISE(ABORT, 'interrupted'); END;"
            } else {
                "DROP TRIGGER interrupt_completion;"
            };
            db.execute_batch(sql).map_err(storage_error)
        })
        .await
    }
}

fn encode(session: &Session) -> Result<String, AppError> {
    serde_json::to_string(session).map_err(storage_error)
}

fn decode(data: &str) -> Result<Session, AppError> {
    serde_json::from_str(data).map_err(storage_error)
}

fn read_active(db: &Connection) -> Result<Option<ActiveSession>, AppError> {
    let data: Option<String> = db
        .query_row(
            "SELECT data FROM sessions JOIN session_state ON sessions.id = active_id",
            [],
            |row| row.get(0),
        )
        .optional()
        .map_err(storage_error)?;
    data.map(|stored_data| {
        Ok(ActiveSession {
            session: decode(&stored_data)?,
            stored_data,
        })
    })
    .transpose()
}

fn insert_session(db: &Connection, session: &Session, data: &str) -> Result<usize, AppError> {
    db.execute(
        "INSERT INTO sessions (id, started_at, has_feedback, data) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(id) DO NOTHING",
        params![
            session.id,
            session.started_at,
            session.feedback.is_some(),
            data
        ],
    )
    .map_err(storage_error)
}

fn import_legacy(db: &mut Connection, legacy: &str) -> Result<(), AppError> {
    let tx = db
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(storage_error)?;
    let imported: bool = tx
        .query_row(
            "SELECT legacy_imported FROM session_state WHERE id = 1",
            [],
            |row| row.get(0),
        )
        .map_err(storage_error)?;
    if imported {
        return Ok(());
    }
    let mut sessions: Sessions = serde_json::from_str(legacy).map_err(|_| {
        AppError::new(
            "session_import",
            "Could not import the previous session history.",
        )
    })?;
    let empty: bool = tx
        .query_row("SELECT NOT EXISTS (SELECT 1 FROM sessions)", [], |row| {
            row.get(0)
        })
        .map_err(storage_error)?;
    // The active copy takes priority if the old store also includes it in history.
    for session in sessions
        .active
        .iter_mut()
        .chain(sessions.history.iter_mut())
    {
        session.restore_turn_ids();
        insert_session(&tx, session, &encode(session)?)?;
    }
    if empty {
        tx.execute(
            "UPDATE session_state SET active_id = ?1 WHERE id = 1",
            [sessions.active.as_ref().map(|session| &session.id)],
        )
        .map_err(storage_error)?;
    }
    tx.execute(
        "UPDATE session_state SET legacy_imported = 1 WHERE id = 1",
        [],
    )
    .map_err(storage_error)?;
    tx.commit().map_err(storage_error)
}
