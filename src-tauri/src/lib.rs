mod commands;
mod gemini;
mod ipc;
mod voice;

#[derive(serde::Serialize, specta::Type)]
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
        .invoke_handler(ipc::command_builder().invoke_handler())
        .run(tauri::generate_context!())
        .expect("failed to run Voca");
}
