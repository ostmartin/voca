# Practice session

> This document describes the current PoC implementation.
> [Speaking Practice](../../PRODUCT.md#speaking-practice) and
> [spec.feature](./spec.feature) define the expected product behavior.
> Implementation paths refer to src/features/session/.

1. The learner enters a topic and starts a Gemini or Local demo session. In the desktop Local demo, Voca builds an opening question and follow-up replies from templates and gives feedback based on phrase matches. All of this runs locally. The browser demo uses the same kind of sample replies and feedback in a text-only session.
2. In either desktop mode, the learner can type a reply or record one. Recording requires permission and stops automatically after 55 seconds. Apple's on-device speech recognition model transcribes the audio in US English. Voca saves the transcript locally before requesting the next reply.
3. In Gemini mode, Gemini streams the reply. In Local demo, Voca produces the reply locally. The desktop app shows the reply in the transcript and reads it aloud with the macOS US English system voice. Recording becomes available again after playback.
4. After at least one learner turn, the learner can end the session to get feedback. In Gemini mode, the backend requests structured tutor feedback and checks that quoted lines occur in learner turns. In Local demo, Voca gives a preset recommendation and suggests alternatives for phrases it finds in the transcript. Voca saves the transcript and feedback locally, along with provider token usage and voice reply latency when available.
5. The learner can start a new session or reopen a completed one in Speaking session. The Dashboard shows up to two sessions with saved feedback, ordered by start time with the newest first. Opening a feedback dialog leaves the active practice session intact. Refreshing the app restores the locally saved active session or returns to setup if no session is selected.

## Frontend data flow

- `App` mounts `SessionProvider` above the router so it stays mounted while the learner switches between the Dashboard and Speaking session. `PracticeScreen` renders the setup, session header, turn controls, transcript, feedback, measurements, and saved-session list through `SessionPanel`. The Dashboard reads the same saved feedback through `RecentFeedback`.
- `helpers/use-session.ts` coordinates session transitions, replies, playback, and feedback. In the browser, it calls the demo helpers directly. On desktop, it calls Rust through the session services, and Rust selects Local demo or Gemini. The recording hook owns the microphone timer and stops capture when the provider unmounts, including when permission is granted after unmount. Dedicated voice services invoke the native recording and playback commands.
- The desktop app stores the active session and history in SQLite. On startup, it imports legacy sessions from local storage once when available and assigns stable turn IDs where missing. The browser demo keeps its active session and history in local storage and assigns missing turn IDs when it reads older records.
- On reload, the desktop app uses the session phase returned by Rust. The browser demo derives the phase from its saved session in `helpers/resume-phase.ts`. Both can restore a pending reply or review.
- Gemini requests carry the topic and each turn’s speaker and text.

## Failure paths

- Permission errors, an unavailable on-device recognizer, and an empty transcription return control to the learner for a retry or typed reply.
- An interrupted reply leaves the learner turn in the transcript. A retry uses the same context. If playback fails after a reply is received, the complete reply remains readable.
- A feedback failure retains the ended session and exposes a retry.
- If a browser save fails, the app shows an alert and keeps the current session in memory. If a desktop session action throws, the app shows an error and attempts to reload the saved state from SQLite.
