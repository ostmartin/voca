use crate::{AppError, gemini, voice};
use tauri::ipc::Channel;

#[tauri::command]
#[specta::specta]
pub fn gemini_model() -> String {
    gemini::model_name()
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

#[tauri::command]
#[specta::specta]
pub async fn start_recording() -> Result<(), AppError> {
    voice::start_recording().await
}

#[tauri::command]
#[specta::specta]
pub async fn stop_recording() -> Result<String, AppError> {
    voice::stop_recording().await
}

#[tauri::command]
#[specta::specta]
pub async fn speak(text: String) -> Result<u64, AppError> {
    voice::speak(text).await
}
