use rusqlite::{Connection, TransactionBehavior};
use std::io;

// Append new migrations here. The position determines SQLite's user_version, starting at 1.
const MIGRATIONS: &[&str] = &[include_str!("migrations/0001_sessions.sql")];

pub(super) fn run(connection: &mut Connection) -> io::Result<()> {
    apply(connection, MIGRATIONS)
}

fn apply(connection: &mut Connection, migrations: &[&str]) -> io::Result<()> {
    let transaction = connection
        .transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(io::Error::other)?;
    let version: i64 = transaction
        .pragma_query_value(None, "user_version", |row| row.get(0))
        .map_err(io::Error::other)?;
    let latest = migrations.len() as i64;
    if !(0..=latest).contains(&version) {
        return Err(io::Error::new(
            io::ErrorKind::Unsupported,
            format!(
                "SQLite schema version {version} is unsupported. This app supports versions through {latest}."
            ),
        ));
    }
    if version < latest {
        for sql in &migrations[version as usize..] {
            transaction.execute_batch(sql).map_err(io::Error::other)?;
        }
        transaction
            .pragma_update(None, "user_version", latest)
            .map_err(io::Error::other)?;
    }
    transaction.commit().map_err(io::Error::other)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn version(connection: &Connection) -> i64 {
        connection
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .unwrap()
    }

    #[test]
    fn adopts_unversioned_session_tables_without_changing_their_records() {
        let mut connection = Connection::open_in_memory().unwrap();
        connection.execute_batch(MIGRATIONS[0]).unwrap();
        connection
            .execute_batch(
                "INSERT INTO sessions VALUES ('previous', 21, 1, '{\"topic\":\"Existing session\"}');
                 UPDATE session_state SET active_id = 'previous', legacy_imported = 1;",
            )
            .unwrap();

        run(&mut connection).unwrap();
        run(&mut connection).unwrap();

        assert_eq!(version(&connection), MIGRATIONS.len() as i64);
        let record: (String, String, bool) = connection
            .query_row(
                "SELECT data, active_id, legacy_imported FROM session_state
                 JOIN sessions ON sessions.id = active_id",
                [],
                |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
            )
            .unwrap();
        assert_eq!(
            record,
            (
                "{\"topic\":\"Existing session\"}".into(),
                "previous".into(),
                true
            )
        );
    }

    #[test]
    fn rolls_back_failed_upgrades_and_retries_from_the_last_version() {
        let mut connection = Connection::open_in_memory().unwrap();
        let first = "CREATE TABLE sample (id INTEGER PRIMARY KEY); INSERT INTO sample VALUES (1);";
        let second = "ALTER TABLE sample ADD COLUMN value TEXT NOT NULL DEFAULT 'preserved';";
        let third = "UPDATE sample SET value = 'upgraded';";
        apply(&mut connection, &[first]).unwrap();

        assert!(apply(&mut connection, &[first, second, "invalid migration"]).is_err());
        assert_eq!(version(&connection), 1);
        apply(&mut connection, &[first, second, third]).unwrap();
        assert_eq!(version(&connection), 3);
        let value: String = connection
            .query_row("SELECT value FROM sample WHERE id = 1", [], |row| {
                row.get(0)
            })
            .unwrap();
        assert_eq!(value, "upgraded");
        assert_eq!(
            apply(&mut connection, &[first]).unwrap_err().kind(),
            io::ErrorKind::Unsupported
        );
        assert_eq!(version(&connection), 3);
    }
}
