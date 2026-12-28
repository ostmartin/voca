mod ai;
mod database;
mod ipc;
mod speaking_session;
mod voice;

use tauri::Manager;

#[derive(Debug, serde::Serialize, specta::Type)]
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
        .setup(|app| {
            let directory = app.path().app_data_dir()?;
            std::fs::create_dir_all(&directory)?;
            let database = database::Database::open(&directory.join("voca.sqlite3"))?;
            let sessions = speaking_session::SessionService::new(
                database.sessions(),
                ai::Provider::from_env(),
            );
            app.manage(sessions);
            Ok(())
        })
        .invoke_handler(ipc::command_builder().invoke_handler())
        .run(tauri::generate_context!())
        .expect("failed to run Voca");
}
