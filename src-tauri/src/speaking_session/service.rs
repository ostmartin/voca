use super::domain::{Session, SessionView, TurnInput};
use crate::{
    AppError,
    ai::Provider,
    database::{ActiveSession, SessionStore},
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
    provider: Provider,
    operation: Mutex<()>,
}

impl SessionService {
    pub(crate) fn new(store: SessionStore, provider: Provider) -> Self {
        Self {
            store,
            provider,
            operation: Mutex::new(()),
        }
    }

    pub(super) async fn load(&self) -> Result<SessionHistory, AppError> {
        let _operation = self.operation.lock().await;
        let sessions = self.store.load().await?;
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
            ReplyAction::Start { topic } => {
                let model = self.provider.model().map(str::to_owned);
                self.store.create(Session::start(topic, model)?).await?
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
        let reply = self
            .provider
            .colleague_reply(session.topic.clone(), session.transcript(), |delta| {
                emit(ReplyEvent::Delta(delta.to_owned()));
            })
            .await;
        let (reply_text, error) = match reply {
            Ok(reply) => {
                session.complete_reply(reply.text.clone());
                session.record_usage(self.provider.model(), reply.usage);
                (Some(reply.text), None)
            }
            Err(error) => {
                session.record_usage(self.provider.model(), None);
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
        let review = self
            .provider
            .tutor_feedback(session.topic.clone(), session.transcript())
            .await;
        let error = match review {
            Ok(review) => {
                session.feedback = Some(review.feedback);
                session.record_usage(self.provider.model(), review.usage);
                None
            }
            Err(error) => {
                session.record_usage(self.provider.model(), None);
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
