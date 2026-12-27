# Product Definition

## Product Vision

Voca is a personal, AI-powered English speaking practice application
for software engineers with B1 English proficiency who want to develop
speaking confidence, expand their active vocabulary, and communicate
naturally in an international environment.

Voca follows a professional-first approach without restricting
conversation topics. It focuses on regular conversation practice
and actionable feedback rather than a comprehensive language course.

## Domain Decomposition

| Domain | Responsibility | Scope |
| --- | --- | --- |
| Speaking Practice | Conducting conversations and managing the session lifecycle. | MVP |
| Language Feedback | Analyzing completed sessions and providing language feedback. | MVP |
| Session History | Providing access to completed sessions and their results. | MVP (supporting) |
| Vocabulary Learning | Collecting, practicing, and reinforcing vocabulary. | Future |
| Learning Progress | Tracking learning activity and language skill development. | Future |
| Language Assistance | Providing on-demand language assistance during conversations. | Future |
| Personalized Learning | Adapting practice to accumulated results and individual needs. | Future |

Speaking Practice operates independently of Language Feedback and
Session History. Language Feedback does not control the session
lifecycle.

Supporting capabilities include voice interaction, AI interaction,
operational analytics, application settings, and data management.

## AI Behavior Roles

| Role | Responsibility | Scope |
| --- | --- | --- |
| Conversation Partner | Natural, context-aware conversations without unsolicited corrections. | MVP |
| Language Tutor | Analysis of completed sessions and feedback generation. | MVP |
| Language Assistant | On-demand translations, explanations, and help with phrasing during conversations. | Future |

Roles represent distinct behavior policies, not necessarily separate
AI models. AI communication and feedback must match the target
proficiency level.

## MVP Scope

The MVP focuses on speaking sessions and post-session feedback,
supported by basic session history.

### Speaking Practice

**User Flow**

1. Select a suggested or custom conversation topic.
2. Start a session and receive an opening question.
3. Respond in English using voice or text.
4. Review, edit, and confirm locally recognized speech before submission.
5. Receive a context-aware, streamed AI response with voice playback
   and continue the conversation. View the conversation transcript
   throughout the session.
6. Complete or cancel the session.

Speaking Practice includes [text sessions](./features/text-session/spec.feature),
[voice input](./features/voice-input/spec.feature), and
[session recovery](./features/session-recovery/spec.feature). Each
capability has its own specification and delivery scope.

**Business Rules**

- Only one unfinished session may exist at a time. It must be completed
  or canceled before starting another.
- Ten minutes is the suggested duration, not a hard limit. Sessions
  can be completed at any time, independently of feedback.
- Sessions without learner responses are considered canceled.
- Navigation and application closure suspend active interaction.
  Sessions can be resumed, and saved responses, text drafts, and
  obtained transcriptions must survive navigation and restarts.
- AI, network, transcription, and playback failures must not cause
  loss of learner responses. Interrupted sessions must be recoverable.
- Incomplete AI responses are excluded from saved conversation history
  and subsequent AI context.

**Out of Scope:** continuous voice interaction and background
conversation activity.

### Language Feedback

[Language Feedback](./features/language-feedback/spec.feature) handles
requests for feedback on completed sessions.

**Feedback Structure**

- Summary: concise assessment of strengths and weaknesses.
- Corrections: significant grammar and vocabulary errors with
  corrections and explanations.
- Natural Expressions: more natural alternatives to learner phrasing.
- Recommendations: actionable suggestions for further practice.

**Business Rules**

- Feedback is optional and generated for completed sessions.
- Findings must be grounded in actual learner responses, distinguish
  errors from stylistic alternatives, and prioritize meaningful
  findings over a fixed number of items.
- Failed feedback generation can be retried and must not prevent
  further practice. Successful feedback is not regenerated.
- Analysis is based exclusively on the textual conversation transcript.

**Out of Scope:** pronunciation, intonation, speaking pace, speech
fluency assessment, and numerical language proficiency scores.
Audio is not provided to the AI provider.

### Session History

[Session History](./features/session-history/spec.feature) provides
read-only access to completed sessions, their transcripts, and any
available feedback. It can offer a feedback action owned by Language
Feedback.

**Capabilities and Rules**

- View completed sessions chronologically, including their topics,
  dates, durations, full transcripts, and feedback.
- Identify sessions without feedback and request it later.
- All completed learning sessions remain accessible regardless
  of feedback availability.
- Completed sessions cannot be resumed and are read-only.
  Viewing them does not modify an unfinished session.
- Canceled and development demo sessions are excluded from
  learning history.

**Out of Scope:** advanced search, filtering, sorting, and
individual session deletion.

## Product Requirements and Constraints

### General

- Personal-use, macOS-only application without commercial requirements.
- Complexity must remain appropriate for a single developer assisted
  by AI agents, with minimal development and operational costs.
- Accounts, cloud synchronization, application server infrastructure,
  monetization, and multi-user support are outside the current scope.

### Data Management and Privacy

- Learning data is stored locally. Raw audio is processed locally
  and discarded after processing.
- External AI providers receive only necessary textual context.
  Provider privacy and retention policies must be considered.
- Full transcripts and feedback are retained without a predefined
  expiration period.
- Users can inspect local data volume and clear all learning data.
- Demo activity must not contaminate learning data.

**Out of Scope:** automatic cleanup, storage quotas, backup,
restoration, and individual session deletion.

### AI Integration and Offline Access

- AI providers must be replaceable. Users can configure credentials
  and select a supported model.
- MVP conversations and feedback are independent of previous
  learning history.
- Saved sessions, feedback, and settings are accessible offline.
- Live AI conversations and feedback generation require access
  to an external AI provider.

**Out of Scope:** runtime provider switching, multi-provider routing,
and offline AI inference.

### Operational Analytics

Collect and provide basic access to AI token usage, estimated AI costs,
and voice response latency.

Operational analytics must remain separate from the primary practice
experience, without blocking or materially degrading interactions.
They are not learning progress metrics.

Cost limits and latency targets remain open until sufficient
measurements are available.

## Future Development

| Direction | Potential Capabilities | Priority |
| --- | --- | --- |
| Speaking Practice | Continuous voice interaction, AI interruption, professional role-playing, topic recommendations. | High |
| Language Feedback | Deeper language analysis, actionable exercises, local speech assessment. | High |
| Vocabulary Learning | Vocabulary collection, practice, and reinforcement. | Medium |
| Learning Progress | Learning statistics and language skill development tracking. | Medium |
| Language Assistance | On-demand language support. | Low |
| Session History | Advanced search, filtering, and history management. | Low |
| Personalized Learning | Practice adaptation based on accumulated learning data. | Lowest |

Priorities define the general product direction, not a committed
roadmap. Detailed requirements for future capabilities are outside
the MVP definition.
