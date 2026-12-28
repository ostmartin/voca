mod gemini;
mod local;

use crate::AppError;
use serde::{Deserialize, Serialize};
use std::env;

#[derive(Clone, Copy, Deserialize, PartialEq, Serialize, specta::Type)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Speaker {
    Learner,
    Colleague,
}

#[derive(Deserialize, Serialize, specta::Type)]
pub struct Turn {
    pub(crate) speaker: Speaker,
    pub(crate) text: String,
}

#[derive(Clone, Default, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase", default)]
pub struct Usage {
    prompt_token_count: u32,
    candidates_token_count: u32,
    thoughts_token_count: u32,
    cached_content_token_count: u32,
}

#[derive(Default, Serialize, specta::Type)]
pub struct Reply {
    pub(crate) text: String,
    pub(crate) usage: Option<Usage>,
}

#[derive(Clone, Deserialize, Serialize, specta::Type)]
struct Finding {
    original: String,
    replacement: String,
    explanation: String,
}

#[derive(Clone, Deserialize, Serialize, specta::Type)]
pub(crate) struct Alternative {
    pub(crate) original: String,
    pub(crate) replacement: String,
}

#[derive(Clone, Deserialize, Serialize, specta::Type)]
pub struct Feedback {
    corrections: Vec<Finding>,
    alternatives: Vec<Alternative>,
    recommendation: String,
}

#[derive(Serialize, specta::Type)]
pub struct Review {
    pub(crate) feedback: Feedback,
    pub(crate) usage: Option<Usage>,
}

pub(crate) enum Provider {
    Gemini { model: String },
    Local,
}

impl Provider {
    pub(crate) fn from_env() -> Self {
        if env::var("VOCA_AI_PROVIDER").as_deref() == Ok("local") {
            Self::Local
        } else {
            Self::Gemini {
                model: gemini::model_name(),
            }
        }
    }

    pub(crate) fn model(&self) -> Option<&str> {
        match self {
            Self::Gemini { model } => Some(model),
            Self::Local => None,
        }
    }

    pub(crate) async fn colleague_reply(
        &self,
        topic: String,
        turns: Vec<Turn>,
        emit: impl Fn(&str),
    ) -> Result<Reply, AppError> {
        match self {
            Self::Gemini { model } => gemini::colleague_reply(model, topic, turns, emit).await,
            Self::Local => Ok(local::colleague_reply(&topic, &turns, emit)),
        }
    }

    pub(crate) async fn tutor_feedback(
        &self,
        topic: String,
        turns: Vec<Turn>,
    ) -> Result<Review, AppError> {
        match self {
            Self::Gemini { model } => gemini::tutor_feedback(model, topic, turns).await,
            Self::Local => Ok(local::tutor_feedback()),
        }
    }
}
