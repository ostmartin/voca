use crate::AppError;

#[tauri::command]
#[specta::specta]
pub async fn start_recording() -> Result<(), AppError> {
    super::start_recording().await
}

#[tauri::command]
#[specta::specta]
pub async fn stop_recording() -> Result<String, AppError> {
    super::stop_recording().await
}

#[tauri::command]
#[specta::specta]
pub async fn speak(text: String) -> Result<u64, AppError> {
    super::speak(text).await
}
