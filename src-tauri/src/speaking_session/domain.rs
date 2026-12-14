use crate::gemini::{Feedback, Speaker, Usage};
use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "lowercase")]
pub enum SessionMode {
    Gemini,
    Demo,
}

#[derive(Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "lowercase")]
pub enum TurnInput {
    Text,
    Voice,
}

#[derive(Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SessionTurn {
    #[serde(default)]
    pub(super) id: String,
    pub(super) speaker: Speaker,
    pub(super) text: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) input: Option<TurnInput>,
}

#[derive(Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub(crate) id: String,
    pub(super) topic: String,
    pub(super) mode: SessionMode,
    model: Option<String>,
    pub(crate) started_at: i64,
    ended_at: Option<u64>,
    pub(super) turns: Vec<SessionTurn>,
    pub(crate) feedback: Option<Feedback>,
    reply_latencies: Vec<u64>,
    usage: Vec<Usage>,
    calls_without_usage: u32,
}

#[derive(Deserialize, Serialize, specta::Type)]
pub struct Sessions {
    pub(crate) active: Option<Session>,
    pub(crate) history: Vec<Session>,
}

impl Session {
    pub(crate) fn restore_turn_ids(&mut self) {
        for (position, turn) in self.turns.iter_mut().enumerate() {
            if turn.id.is_empty() {
                turn.id = format!("legacy-{position}");
            }
        }
    }
}
