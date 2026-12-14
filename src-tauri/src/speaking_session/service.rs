use super::domain::{Session, SessionMode, SessionView, TurnInput};
use crate::{
    AppError,
    database::{ActiveSession, SessionStore},
    gemini,
};
use tokio::sync::{Mutex, MutexGuard};

#[derive(serde::Serialize, specta::Type)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
pub enum ReplyEvent {
    Session(SessionView),
    Delta(String),
}

#[derive(serde::Deserialize, specta::Type)]
#[serde(
    tag = "kind",
    rename_all = "camelCase",
    rename_all_fields = "camelCase"
)]
pub enum ReplyAction {
    Start {
        topic: String,
        mode: SessionMode,
    },
    Submit {
        session_id: String,
        previous_turn_id: String,
        text: String,
        input: TurnInput,
    },
    Retry {
        session_id: String,
        previous_turn_id: Option<String>,
    },
}

#[derive(serde::Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SessionResult {
    state: SessionView,
    reply_text: Option<String>,
    error: Option<AppError>,
}

#[derive(serde::Serialize, specta::Type)]
pub struct SessionHistory {
    active: Option<SessionView>,
    history: Vec<Session>,
}

pub(crate) struct SessionService {
    store: SessionStore,
    operation: Mutex<()>,
}

impl SessionService {
    pub(crate) fn new(store: SessionStore) -> Self {
        Self {
            store,
            operation: Mutex::new(()),
        }
    }

    pub(super) async fn load(&self, legacy: Option<String>) -> Result<SessionHistory, AppError> {
        let _operation = self.operation.lock().await;
        let sessions = self.store.load(legacy).await?;
        Ok(SessionHistory {
            active: sessions.active.map(SessionView::from),
            history: sessions.history,
        })
    }

    fn begin_operation(&self) -> Result<MutexGuard<'_, ()>, AppError> {
        self.operation
            .try_lock()
            .map_err(|_| AppError::new("session_busy", "A session action is already in progress."))
    }

    pub(super) async fn select(
        &self,
        session_id: Option<String>,
    ) -> Result<Option<SessionView>, AppError> {
        let _operation = self.begin_operation()?;
        Ok(self.store.select(session_id).await?.map(SessionView::from))
    }

    async fn active(&self, session_id: &str) -> Result<ActiveSession, AppError> {
        self.store
            .active()
            .await?
            .filter(|active| active.session.id == session_id)
            .ok_or_else(|| AppError::new("session_state", "This session is no longer active."))
    }

    pub(super) async fn reply(
        &self,
        action: ReplyAction,
        emit: impl Fn(ReplyEvent),
    ) -> Result<SessionResult, AppError> {
        let _operation = self.begin_operation()?;
        let mut active = match action {
            ReplyAction::Start { topic, mode } => {
                self.store.create(Session::start(topic, mode)?).await?
            }
            ReplyAction::Submit {
                session_id,
                previous_turn_id,
                text,
                input,
            } => {
                let mut active = self.active(&session_id).await?;
                active
                    .session
                    .prepare_reply(Some(&previous_turn_id), Some((text, input)))?;
                self.store.update_reply(active).await?
            }
            ReplyAction::Retry {
                session_id,
                previous_turn_id,
            } => {
                let mut active = self.active(&session_id).await?;
                active
                    .session
                    .prepare_reply(previous_turn_id.as_deref(), None)?;
                active
            }
        };
        emit(ReplyEvent::Session(active.session.clone().into()));

        let session = &mut active.session;
        let reply = match session.mode {
            SessionMode::Demo => {
                let text = session.demo_reply();
                emit(ReplyEvent::Delta(text.clone()));
                Ok(gemini::Reply { text, usage: None })
            }
            SessionMode::Gemini => {
                gemini::colleague_reply(session.topic.clone(), session.transcript(), |delta| {
                    emit(ReplyEvent::Delta(delta.to_owned()));
                })
                .await
            }
        };
        let (reply_text, error) = match reply {
            Ok(reply) => {
                session.complete_reply(reply.text.clone(), reply.usage);
                (Some(reply.text), None)
            }
            Err(error) => {
                session.record_usage(None);
                (None, Some(error))
            }
        };
        Ok(SessionResult {
            state: self.store.update_reply(active).await?.session.into(),
            reply_text,
            error,
        })
    }

    pub(super) async fn finish(&self, session_id: String) -> Result<SessionResult, AppError> {
        let _operation = self.begin_operation()?;
        let mut active = self.active(&session_id).await?;
        if active.session.feedback.is_some() {
            return Ok(SessionResult {
                state: active.session.into(),
                reply_text: None,
                error: None,
            });
        }
        if active.session.begin_review()? {
            active = self.store.update_reply(active).await?;
        }
        let session = &mut active.session;
        let review = match session.mode {
            SessionMode::Demo => Ok(gemini::Review {
                feedback: session.demo_feedback(),
                usage: None,
            }),
            SessionMode::Gemini => {
                gemini::tutor_feedback(session.topic.clone(), session.transcript()).await
            }
        };
        let error = match review {
            Ok(review) => {
                session.feedback = Some(review.feedback);
                session.record_usage(review.usage);
                None
            }
            Err(error) => {
                session.record_usage(None);
                Some(error)
            }
        };
        Ok(SessionResult {
            state: self.store.update_reply(active).await?.session.into(),
            reply_text: None,
            error,
        })
    }

    pub(super) async fn record_latency(
        &self,
        session_id: String,
        reply_id: String,
        elapsed: u64,
    ) -> Result<SessionView, AppError> {
        let _operation = self.begin_operation()?;
        let mut active = self.active(&session_id).await?;
        if active.session.record_latency(reply_id, elapsed) {
            active = self.store.update_reply(active).await?;
        }
        Ok(active.session.into())
    }
}
