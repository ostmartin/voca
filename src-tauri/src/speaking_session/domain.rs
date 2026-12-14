use crate::AppError;
use crate::gemini::{self, Alternative, Feedback, Speaker, Usage};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};
use uuid::Uuid;

#[derive(Clone, Copy, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "lowercase")]
pub enum SessionMode {
    Gemini,
    Demo,
}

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
    pub(super) mode: SessionMode,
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
    pub(super) fn start(topic: String, mode: SessionMode) -> Result<Self, AppError> {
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
            mode,
            model: matches!(mode, SessionMode::Gemini).then(gemini::model_name),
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

    pub(crate) fn restore_turn_ids(&mut self) {
        for (position, turn) in self.turns.iter_mut().enumerate() {
            if turn.id.is_empty() {
                turn.id = format!("legacy-{position}");
            }
        }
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

    pub(super) fn transcript(&self) -> Vec<gemini::Turn> {
        self.turns
            .iter()
            .map(|turn| gemini::Turn {
                speaker: turn.speaker,
                text: turn.text.clone(),
            })
            .collect()
    }

    pub(super) fn complete_reply(&mut self, text: String, usage: Option<Usage>) {
        self.turns.push(SessionTurn {
            id: Uuid::new_v4().to_string(),
            speaker: Speaker::Colleague,
            text: text.trim().to_owned(),
            input: None,
        });
        self.record_usage(usage);
    }

    pub(super) fn record_usage(&mut self, usage: Option<Usage>) {
        if let Some(usage) = usage {
            self.usage.push(usage);
        } else if matches!(self.mode, SessionMode::Gemini) {
            self.calls_without_usage += 1;
        }
    }

    pub(super) fn demo_reply(&self) -> String {
        let mut learners = self
            .turns
            .iter()
            .filter(|turn| turn.speaker == Speaker::Learner);
        let Some(first) = learners.next() else {
            return format!(
                "Let's talk about {}. Can you walk me through a specific example from your work?",
                self.topic
            );
        };
        let (last, index) = learners
            .enumerate()
            .last()
            .map_or((first, 0), |(index, turn)| (turn, index + 1));
        let excerpt = last
            .text
            .split_whitespace()
            .take(8)
            .collect::<Vec<_>>()
            .join(" ");
        let questions = [
            "What trade-off did you have to make?",
            "How did you communicate that to your team?",
            "What would you do differently next time?",
        ];
        format!(
            "You mentioned “{}”. {}",
            excerpt.trim_end_matches(['.', '!', '?']),
            questions[index % questions.len()]
        )
    }

    pub(super) fn demo_feedback(&self) -> Feedback {
        let alternatives = [
            ("make a decision", "decide on an approach"),
            ("talk with my team", "discuss it with my team"),
            ("fix the problem", "resolve the issue"),
        ]
        .into_iter()
        .filter(|(original, _)| {
            self.turns
                .iter()
                .any(|turn| turn.speaker == Speaker::Learner && turn.text.contains(original))
        })
        .map(|(original, replacement)| Alternative {
            original: original.to_owned(),
            replacement: replacement.to_owned(),
        })
        .collect();
        Feedback::demo(alternatives, "In your next session, explain one decision in three steps: the context, the trade-off, and the outcome.".to_owned())
    }
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}
