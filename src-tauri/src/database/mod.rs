mod migrations;
mod sessions;

pub(crate) use sessions::{ActiveSession, SessionStore};

use rusqlite::Connection;
use std::{
    io,
    path::Path,
    sync::{Arc, Mutex},
    time::Duration,
};

#[derive(Clone)]
pub(crate) struct Database {
    connection: Arc<Mutex<Connection>>,
}

#[derive(Debug)]
struct DatabaseUnavailable;

impl Database {
    pub(crate) fn open(path: &Path) -> io::Result<Self> {
        let mut connection = Connection::open(path).map_err(io::Error::other)?;
        connection
            .busy_timeout(Duration::from_secs(5))
            .map_err(io::Error::other)?;
        connection
            .pragma_update(None, "foreign_keys", true)
            .map_err(io::Error::other)?;
        migrations::run(&mut connection)?;
        Ok(Self {
            connection: Arc::new(Mutex::new(connection)),
        })
    }

    pub(crate) fn sessions(&self) -> SessionStore {
        SessionStore(self.clone())
    }

    async fn run<T: Send + 'static>(
        &self,
        work: impl FnOnce(&mut Connection) -> T + Send + 'static,
    ) -> Result<T, DatabaseUnavailable> {
        let connection = Arc::clone(&self.connection);
        tauri::async_runtime::spawn_blocking(move || {
            let mut connection = connection.lock().map_err(|_| DatabaseUnavailable)?;
            Ok(work(&mut connection))
        })
        .await
        .map_err(|_| DatabaseUnavailable)?
    }
}
