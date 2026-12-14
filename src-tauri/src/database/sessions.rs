use super::Database;
use crate::{
    AppError,
    speaking_session::{Session, Sessions},
};
use rusqlite::{Connection, OptionalExtension, TransactionBehavior, params};

pub(crate) struct SessionStore(pub(super) Database);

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
            let active = read_active(db)?;
            let mut query = db.prepare(
                "SELECT data FROM sessions WHERE has_feedback = 1 ORDER BY started_at DESC, rowid DESC",
            ).map_err(storage_error)?;
            let history = query.query_map([], |row| row.get::<_, String>(0)).map_err(storage_error)?
                .map(|row| decode(&row.map_err(storage_error)?))
                .collect::<Result<_, _>>()?;
            Ok(Sessions { active, history })
        }).await
    }

    pub(crate) async fn save_active(&self, session: Option<Session>) -> Result<(), AppError> {
        self.run(move |db| {
            let tx = db
                .transaction_with_behavior(TransactionBehavior::Immediate)
                .map_err(storage_error)?;
            if let Some(session) = &session {
                write_session(&tx, session, true)?;
            }
            tx.execute(
                "UPDATE session_state SET active_id = ?1 WHERE id = 1",
                [session.as_ref().map(|session| &session.id)],
            )
            .map_err(storage_error)?;
            tx.commit().map_err(storage_error)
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

fn read_active(db: &Connection) -> Result<Option<Session>, AppError> {
    let data: Option<String> = db
        .query_row(
            "SELECT data FROM sessions JOIN session_state ON sessions.id = active_id",
            [],
            |row| row.get(0),
        )
        .optional()
        .map_err(storage_error)?;
    data.as_deref().map(decode).transpose()
}

fn write_session(db: &Connection, session: &Session, overwrite: bool) -> Result<usize, AppError> {
    db.execute(
        "INSERT INTO sessions (id, started_at, has_feedback, data) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(id) DO UPDATE SET started_at = excluded.started_at,
            has_feedback = excluded.has_feedback, data = excluded.data WHERE ?5",
        params![
            session.id,
            session.started_at,
            session.feedback.is_some(),
            encode(session)?,
            overwrite,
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
        write_session(&tx, session, false)?;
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
