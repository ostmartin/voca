use super::{
    SessionService,
    domain::{SessionMode, TurnInput},
    service::{ReplyAction, ReplyEvent},
};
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
        store.select(None).await.unwrap();
        assert_eq!(
            serde_json::to_value(store.load(Some(legacy)).await.unwrap()).unwrap(),
            json!({
                "active": null, "history": [completed]
            })
        );
    });
}

#[test]
fn updating_a_reply_rejects_an_outdated_session_snapshot() {
    tauri::async_runtime::block_on(async {
        let database = Database::open(Path::new(":memory:")).unwrap();
        let store = database.sessions();
        let mut first = store
            .create(serde_json::from_value(session("active", json!([]))).unwrap())
            .await
            .unwrap();
        let stale = store.active().await.unwrap().unwrap();
        first.session.complete_reply("First reply".into(), None);
        store.update_reply(first).await.unwrap();

        assert!(
            matches!(store.update_reply(stale).await, Err(error) if error.code == "session_state")
        );
        let saved = store.active().await.unwrap().unwrap();
        assert_eq!(saved.session.turns[0].text, "First reply");
    });
}

#[test]
fn restores_pending_reply_and_feedback_and_preserves_completed_history() {
    tauri::async_runtime::block_on(async {
        let path = std::env::temp_dir().join(format!("voca-test-{}.sqlite3", uuid::Uuid::new_v4()));
        let database = Database::open(&path).unwrap();
        let store = database.sessions();
        let service = SessionService::new(database.sessions());
        service
            .reply(
                ReplyAction::Start {
                    topic: "Explain a decision".into(),
                    mode: SessionMode::Demo,
                },
                |_| {},
            )
            .await
            .unwrap();
        let opening = store.active().await.unwrap().unwrap().session;
        let id = opening.id;
        let submit = || ReplyAction::Submit {
            session_id: id.clone(),
            previous_turn_id: opening.turns[0].id.clone(),
            text: " I chose to make a decision. ".into(),
            input: TurnInput::Text,
        };
        store.set_completion_interruption(true).await.unwrap();
        let accepted = std::cell::RefCell::new(None);
        let result = service
            .reply(submit(), |event| {
                if let ReplyEvent::Session(view) = event {
                    accepted.replace(Some(serde_json::to_value(view).unwrap()));
                }
            })
            .await;
        assert!(matches!(result, Err(error) if error.code == "session_storage"));
        assert_eq!(
            accepted.into_inner().unwrap()["session"]["turns"][1]["text"],
            "I chose to make a decision."
        );
        store.set_completion_interruption(false).await.unwrap();
        drop((store, service, database));

        let database = Database::open(&path).unwrap();
        let store = database.sessions();
        let service = SessionService::new(database.sessions());
        let loaded = serde_json::to_value(service.load(None).await.unwrap()).unwrap();
        assert_eq!(loaded["active"]["phase"], "retry-reply");
        let learner_id = loaded["active"]["session"]["turns"][1]["id"]
            .as_str()
            .unwrap()
            .to_owned();
        assert!(
            matches!(service.reply(submit(), |_| {}).await, Err(error) if error.code == "session_state")
        );
        service
            .reply(
                ReplyAction::Retry {
                    session_id: id.clone(),
                    previous_turn_id: Some(learner_id.clone()),
                },
                |_| {},
            )
            .await
            .unwrap();

        let answered = store.active().await.unwrap().unwrap().session;
        assert_eq!(answered.turns.len(), 3);
        assert_eq!(answered.turns[1].id, learner_id);
        service
            .reply(
                ReplyAction::Submit {
                    session_id: id.clone(),
                    previous_turn_id: answered.turns[2].id.clone(),
                    text: "I discussed it with my team.".into(),
                    input: TurnInput::Voice,
                },
                |_| {},
            )
            .await
            .unwrap();
        let spoken = store.active().await.unwrap().unwrap().session;
        let spoken_id = spoken.turns.last().unwrap().id.clone();
        service
            .record_latency(id.clone(), spoken_id.clone(), 125)
            .await
            .unwrap();
        service
            .record_latency(id.clone(), spoken_id, 125)
            .await
            .unwrap();

        store.set_completion_interruption(true).await.unwrap();
        let failed_review = service.finish(id.clone()).await;
        assert!(matches!(failed_review, Err(error) if error.code == "session_storage"));
        store.set_completion_interruption(false).await.unwrap();
        drop((store, service, database));

        let service = SessionService::new(Database::open(&path).unwrap().sessions());
        let loaded = serde_json::to_value(service.load(None).await.unwrap()).unwrap();
        assert_eq!(loaded["active"]["phase"], "retry-review");
        assert_eq!(loaded["active"]["session"]["replyLatencies"], json!([125]));
        assert_eq!(
            loaded["active"]["session"]["turns"]
                .as_array()
                .unwrap()
                .len(),
            5
        );
        let first = serde_json::to_value(service.finish(id.clone()).await.unwrap()).unwrap();
        let repeated = serde_json::to_value(service.finish(id.clone()).await.unwrap()).unwrap();
        assert_eq!(first, repeated);
        assert_eq!(first["state"]["phase"], "complete");
        assert_eq!(
            first["state"]["session"]["endedAt"],
            loaded["active"]["session"]["endedAt"]
        );
        assert_eq!(
            first["state"]["session"]["feedback"]["alternatives"][0]["original"],
            "make a decision"
        );

        service.select(None).await.unwrap();
        let restored = serde_json::to_value(service.select(Some(id)).await.unwrap()).unwrap();
        assert_eq!(restored, first["state"]);
        let loaded = serde_json::to_value(service.load(None).await.unwrap()).unwrap();
        assert_eq!(loaded["history"], json!([first["state"]["session"]]));
        drop(service);
        std::fs::remove_file(path).unwrap();
    });
}
