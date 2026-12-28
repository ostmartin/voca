use super::{Feedback, Reply, Review, Turn};

pub(super) fn colleague_reply(topic: &str, turns: &[Turn], emit: impl Fn(&str)) -> Reply {
    let text = if turns.is_empty() {
        format!("Let's talk about {topic}. Can you give a specific example?")
    } else {
        "What trade-off did you have to make?".to_owned()
    };
    emit(&text);
    Reply { text, usage: None }
}

pub(super) fn tutor_feedback() -> Review {
    Review {
        feedback: Feedback {
            corrections: Vec::new(),
            alternatives: Vec::new(),
            recommendation: "In your next session, explain one decision in three steps: the context, the trade-off, and the outcome.".into(),
        },
        usage: None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn returns_and_emits_a_deterministic_opening_without_usage() {
        let deltas = RefCell::new(Vec::new());
        let reply = colleague_reply("deployment", &[], |delta| {
            deltas.borrow_mut().push(delta.to_owned());
        });
        assert_eq!(reply.text, colleague_reply("deployment", &[], |_| {}).text);
        assert!(reply.text.contains("deployment"));
        assert_eq!(deltas.into_inner(), [reply.text]);
        assert!(reply.usage.is_none());
        assert!(tutor_feedback().usage.is_none());
    }
}
