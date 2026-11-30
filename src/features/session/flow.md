# Practice session

1. The learner enters a topic and starts a Gemini or local demo session. The desktop app requests an opening question. The browser demo uses text input and local sample responses.
2. In a voice turn, the learner starts recording, grants access if prompted, then stops recording. The turn ends automatically after 55 seconds. Apple Speech converts the audio to English text on-device. Voca appends the transcript locally before sending the topic and conversation context to Gemini.
3. Gemini streams text back to the app. Voca queues completed sentences for native English speech synthesis and displays the reply in the transcript. The recording control stays unavailable until playback ends. A typed reply is also available.
4. After at least one learner turn, the learner ends the session. Gemini returns structured tutor feedback. The backend checks that quoted lines occur in learner turns. Voca saves the feedback, transcript, provider token usage and measured voice turn latencies locally.
5. The learner can start a new session or reopen a completed one. Refreshing the app restores the latest local session.

## Frontend data flow

- `PracticeScreen` renders the public `SessionPanel` from `index.tsx`. The panel composes the setup, session header, turn controls, transcript, feedback, measurements, and saved-session list.
- `helpers/use-session.ts` coordinates session transitions, replies, playback, and feedback. The recording hook owns the microphone timer and stops capture when the panel unmounts, including when permission completes after unmount. The session services dispatch conversations to the desktop backend or the local demo. Dedicated voice services invoke the native recording and playback commands.
- The session store persists the active session and history in local storage. Older records receive stable turn IDs when read. Model requests still carry only the topic and each turn’s speaker and text.
- On reload, `helpers/resume-phase.ts` derives the available action from the saved session, including retrying an interrupted reply or a pending review.

## Failure paths

- Permission errors, an unavailable on-device recognizer, and an empty transcription return control to the learner for a retry or typed reply.
- An interrupted reply leaves the learner turn in the transcript. A retry uses the same context. If playback fails after a reply is received, the complete reply remains readable.
- A feedback failure retains the ended session and exposes a retry. A storage failure shows an alert while the current session remains available in memory.
