use crate::AppError;
use crate::ai::{self, Feedback, Speaker, Usage};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};
use uuid::Uuid;

#[derive(Clone, Copy, Deserialize, PartialEq, Serialize, specta::Type)]
#[serde(rename_all = "lowercase")]
pub enum TurnInput {
    Text,
    Voice,
}

#[derive(Clone, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SessionTurn {
    #[serde(default)]
    pub(super) id: String,
    pub(super) speaker: Speaker,
    pub(super) text: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) input: Option<TurnInput>,
}

#[derive(Clone, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    pub(crate) id: String,
    pub(super) topic: String,
    model: Option<String>,
    pub(crate) started_at: i64,
    ended_at: Option<u64>,
    pub(super) turns: Vec<SessionTurn>,
    pub(crate) feedback: Option<Feedback>,
    reply_latencies: Vec<u64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    measured_reply: Option<String>,
    usage: Vec<Usage>,
    calls_without_usage: u32,
}

#[derive(Deserialize, Serialize, specta::Type)]
pub struct Sessions {
    pub(crate) active: Option<Session>,
    pub(crate) history: Vec<Session>,
}

#[derive(serde::Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum SessionPhase {
    Ready,
    RetryReply,
    RetryReview,
    Complete,
}

#[derive(serde::Serialize, specta::Type)]
pub struct SessionView {
    session: Session,
    phase: SessionPhase,
}

impl From<Session> for SessionView {
    fn from(session: Session) -> Self {
        let phase = if session.feedback.is_some() {
            SessionPhase::Complete
        } else if session.ended_at.is_some() {
            SessionPhase::RetryReview
        } else if session
            .turns
            .last()
            .is_some_and(|turn| turn.speaker == Speaker::Colleague)
        {
            SessionPhase::Ready
        } else {
            SessionPhase::RetryReply
        };
        Self { session, phase }
    }
}

impl Session {
    pub(super) fn start(topic: String, model: Option<String>) -> Result<Self, AppError> {
        let topic = topic.trim();
        if topic.is_empty() {
            return Err(AppError::new(
                "session_input",
                "Enter a topic to start practicing.",
            ));
        }
        Ok(Self {
            id: Uuid::new_v4().to_string(),
            topic: topic.to_owned(),
            model,
            started_at: now_ms() as i64,
            ended_at: None,
            turns: Vec::new(),
            feedback: None,
            reply_latencies: Vec::new(),
            measured_reply: None,
            usage: Vec::new(),
            calls_without_usage: 0,
        })
    }

    pub(super) fn prepare_reply(
        &mut self,
        previous_turn_id: Option<&str>,
        submission: Option<(String, TurnInput)>,
    ) -> Result<(), AppError> {
        let last = self.turns.last();
        let ready = last.is_some_and(|turn| turn.speaker == Speaker::Colleague);
        if self.ended_at.is_some()
            || self.feedback.is_some()
            || previous_turn_id != last.map(|turn| turn.id.as_str())
            || submission.is_some() != ready
        {
            return Err(AppError::new(
                "session_state",
                "This session has changed. Try again.",
            ));
        }
        if let Some((text, input)) = submission {
            let text = text.trim();
            if text.is_empty() || (input == TurnInput::Text && text.encode_utf16().count() > 2500) {
                return Err(AppError::new(
                    "session_input",
                    "Enter a reply of 1 to 2500 characters.",
                ));
            }
            self.turns.push(SessionTurn {
                id: Uuid::new_v4().to_string(),
                speaker: Speaker::Learner,
                text: text.to_owned(),
                input: Some(input),
            });
        }
        Ok(())
    }

    pub(super) fn begin_review(&mut self) -> Result<bool, AppError> {
        if !self
            .turns
            .iter()
            .any(|turn| turn.speaker == Speaker::Learner)
        {
            return Err(AppError::new(
                "session_state",
                "Add a reply before requesting feedback.",
            ));
        }
        if self.ended_at.is_some() {
            return Ok(false);
        }
        self.ended_at = Some(now_ms());
        Ok(true)
    }

    pub(super) fn record_latency(&mut self, reply_id: String, elapsed: u64) -> bool {
        let mut turns = self.turns.iter().rev();
        if self.measured_reply.as_ref() == Some(&reply_id)
            || !turns
                .next()
                .is_some_and(|turn| turn.id == reply_id && turn.speaker == Speaker::Colleague)
            || !turns
                .next()
                .is_some_and(|turn| turn.input == Some(TurnInput::Voice))
        {
            return false;
        }
        self.measured_reply = Some(reply_id);
        self.reply_latencies.push(elapsed);
        true
    }

    pub(super) fn transcript(&self) -> Vec<ai::Turn> {
        self.turns
            .iter()
            .map(|turn| ai::Turn {
                speaker: turn.speaker,
                text: turn.text.clone(),
            })
            .collect()
    }

    pub(super) fn complete_reply(&mut self, text: String) {
        self.turns.push(SessionTurn {
            id: Uuid::new_v4().to_string(),
            speaker: Speaker::Colleague,
            text: text.trim().to_owned(),
            input: None,
        });
    }

    pub(super) fn record_usage(&mut self, model: Option<&str>, usage: Option<Usage>) {
        let Some(model) = model else { return };
        self.model = Some(model.to_owned());
        if let Some(usage) = usage {
            self.usage.push(usage);
        } else {
            self.calls_without_usage += 1;
        }
    }
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}
