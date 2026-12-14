use super::{
    SessionService,
    domain::SessionView,
    service::{ReplyAction, ReplyEvent, SessionHistory, SessionResult},
};
use crate::AppError;
use tauri::{State, ipc::Channel};

#[tauri::command]
#[specta::specta]
pub async fn load_sessions(
    service: State<'_, SessionService>,
    legacy: Option<String>,
) -> Result<SessionHistory, AppError> {
    service.load(legacy).await
}

#[tauri::command]
#[specta::specta]
pub async fn select_session(
    service: State<'_, SessionService>,
    session_id: Option<String>,
) -> Result<Option<SessionView>, AppError> {
    service.select(session_id).await
}

#[tauri::command]
#[specta::specta]
pub async fn session_reply(
    service: State<'_, SessionService>,
    action: ReplyAction,
    events: Channel<ReplyEvent>,
) -> Result<SessionResult, AppError> {
    service
        .reply(action, |event| {
            let _ = events.send(event);
        })
        .await
}

#[tauri::command]
#[specta::specta]
pub async fn finish_session(
    service: State<'_, SessionService>,
    session_id: String,
) -> Result<SessionResult, AppError> {
    service.finish(session_id).await
}

#[tauri::command]
#[specta::specta]
pub async fn record_reply_latency(
    service: State<'_, SessionService>,
    session_id: String,
    reply_id: String,
    elapsed: u64,
) -> Result<SessionView, AppError> {
    service.record_latency(session_id, reply_id, elapsed).await
}
