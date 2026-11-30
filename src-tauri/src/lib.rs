mod commands;
mod gemini;
mod voice;

#[derive(serde::Serialize)]
pub struct AppError {
    code: &'static str,
    message: String,
}

impl AppError {
    fn new(code: &'static str, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
        }
    }
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::gemini_model,
            commands::colleague_reply,
            commands::tutor_feedback,
            commands::start_recording,
            commands::stop_recording,
            commands::speak,
        ])
        .run(tauri::generate_context!())
        .expect("failed to run Voca");
}
