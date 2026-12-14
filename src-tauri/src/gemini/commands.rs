#[tauri::command]
#[specta::specta]
pub fn gemini_model() -> String {
    super::model_name()
}
