use crate::database::Database;
use serde_json::{Value, json};
use std::path::Path;

fn session(id: &str, turns: Value) -> Value {
    json!({
        "id": id, "topic": "Explain a decision", "mode": "demo", "model": null,
        "startedAt": 1, "endedAt": null, "turns": turns, "feedback": null,
        "replyLatencies": [120], "callsWithoutUsage": 2,
        "usage": [{
            "promptTokenCount": 1, "candidatesTokenCount": 2,
            "thoughtsTokenCount": 3, "cachedContentTokenCount": 4
        }]
    })
}

#[test]
fn imports_legacy_sessions_once_and_preserves_history_and_turn_ids() {
    tauri::async_runtime::block_on(async {
        let database = Database::open(Path::new(":memory:")).unwrap();
        let store = database.sessions();
        let mut completed = session(
            "completed",
            json!([
                {"speaker": "learner", "text": "The same sentence."},
                {"speaker": "learner", "text": "The same sentence."},
                {"id": "existing", "speaker": "colleague", "text": "Why?"}
            ]),
        );
        completed["endedAt"] = json!(2);
        completed["feedback"] = json!({
            "corrections": [], "alternatives": [], "recommendation": "Explain your trade-off."
        });
        let legacy = json!({"active": completed, "history": [completed]}).to_string();
        assert!(
            matches!(store.load(Some("{".into())).await, Err(error) if error.code == "session_import")
        );

        let imported = store.load(Some(legacy.clone())).await.unwrap();
        completed["turns"][0]["id"] = json!("legacy-0");
        completed["turns"][1]["id"] = json!("legacy-1");
        assert_eq!(
            serde_json::to_value(imported).unwrap(),
            json!({
                "active": completed, "history": [completed]
            })
        );
        store.save_active(None).await.unwrap();
        assert_eq!(
            serde_json::to_value(store.load(Some(legacy)).await.unwrap()).unwrap(),
            json!({
                "active": null, "history": [completed]
            })
        );
    });
}

#[test]
fn saves_and_reopens_an_ordered_transcript_feedback_and_metrics() {
    tauri::async_runtime::block_on(async {
        let path =
            std::env::temp_dir().join(format!("voca-storage-{}.sqlite3", std::process::id()));
        let mut expected = session(
            "active",
            json!([
                {"id": "opening", "speaker": "colleague", "text": "What did you decide?"},
                {"id": "learner", "speaker": "learner", "text": "I chose the simpler approach.", "input": "text"}
            ]),
        );
        {
            let store = Database::open(&path).unwrap().sessions();
            store
                .save_active(Some(serde_json::from_value(expected.clone()).unwrap()))
                .await
                .unwrap();
        }
        let store = Database::open(&path).unwrap().sessions();
        let loaded = store.load(None).await.unwrap();
        assert_eq!(
            serde_json::to_value(loaded).unwrap(),
            json!({ "active": expected, "history": [] })
        );
        expected["endedAt"] = json!(2);
        expected["feedback"] = json!({
            "corrections": [], "alternatives": [], "recommendation": "Explain your trade-off."
        });
        store
            .save_active(Some(serde_json::from_value(expected.clone()).unwrap()))
            .await
            .unwrap();
        drop(store);
        let stored = Database::open(&path)
            .unwrap()
            .sessions()
            .load(None)
            .await
            .unwrap();
        assert_eq!(
            serde_json::to_value(stored).unwrap(),
            json!({ "active": expected, "history": [expected] })
        );
        std::fs::remove_file(path).unwrap();
    });
}
