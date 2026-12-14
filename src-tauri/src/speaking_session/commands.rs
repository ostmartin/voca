use super::{Session, Sessions};
use crate::{AppError, database::SessionStore, gemini};
use tauri::{State, ipc::Channel};

#[tauri::command]
#[specta::specta]
pub async fn load_sessions(
    store: State<'_, SessionStore>,
    legacy: Option<String>,
) -> Result<Sessions, AppError> {
    store.load(legacy).await
}

#[tauri::command]
#[specta::specta]
pub async fn save_active_session(
    store: State<'_, SessionStore>,
    session: Option<Session>,
) -> Result<(), AppError> {
    store.save_active(session).await
}

#[tauri::command]
#[specta::specta]
pub async fn colleague_reply(
    topic: String,
    turns: Vec<gemini::Turn>,
    deltas: Channel<String>,
) -> Result<gemini::Reply, AppError> {
    gemini::colleague_reply(topic, turns, |text| {
        let _ = deltas.send(text.to_owned());
    })
    .await
}

#[tauri::command]
#[specta::specta]
pub async fn tutor_feedback(
    topic: String,
    turns: Vec<gemini::Turn>,
) -> Result<gemini::Review, AppError> {
    gemini::tutor_feedback(topic, turns).await
}
