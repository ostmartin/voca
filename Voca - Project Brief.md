# Voca — Product Brief

Voca is a macOS-first desktop application for learning and improving English for communication in professional environments. It integrates deeply with native macOS capabilities and follows a local-first approach with minimal infrastructure.

## Problem

As a frontend engineer with professional experience, I need to improve my spoken English and expand my vocabulary to increase my job opportunities, develop my professional skills, become a more competitive candidate, and communicate effectively in international teams.

## Solution

Short, topic-based voice conversations with an AI conversation partner, followed by structured feedback.

The AI acts primarily as a colleague during the conversation and as a tutor when analyzing the user's responses.

## Core User Flow

1. The user enters or selects a conversation topic.
2. The AI opens an approximately 10-minute voice conversation with a question relevant to the topic.
3. The user responds in spoken English. Native macOS speech-to-text transcribes the response, and the app accumulates the conversation context locally. The AI uses that context to respond naturally, ask adaptive follow-up questions, and develop the topic. Native macOS text-to-speech plays the AI's replies. The conversation proceeds without real-time corrections.
4. After the conversation ends, the AI analyzes the locally accumulated session context and gives actionable feedback grounded in the transcript, focusing on word choice, sentence structures, and verb tenses.
5. Session results are saved locally for future review.

**Feedback format:**

- Up to three significant grammatical or lexical errors with explanations.
- Two or three alternative, more natural expressions.
- A recommendation for the next practice session.

## Voice Interaction Approach

Turn-based communication uses a cost-efficient speech-to-text (STT), large language model (LLM), and text-to-speech (TTS) pipeline.

**User audio → STT → LLM → TTS → AI audio**

Native macOS tools handle STT and TTS. The Google Gemini API free tier is the primary LLM provider. Apple Foundation Models serves as the on-device fallback where available. The app streams LLM output to TTS so playback can begin before the full reply is generated.

The user and the AI take turns speaking. The app accumulates the conversation context and transcript locally throughout the session. Language analysis and feedback generation are performed after the session ends. No real-time corrections are provided during the conversation.

The desktop framework and backend stack remain undecided. Electron is excluded.

## Proof of Concept (PoC)

**Goal:** Validate the technical feasibility of AI-powered voice conversations and evaluate the quality of AI responses and feedback.

**Functionality:**

- Conversation topic input.
- Two-way voice interaction.
- Conversation context retention within a session.
- Post-session feedback generation.

**Success criteria:**

- At least 5 test sessions conducted on different professional topics, lasting 8–12 minutes each.
- At least 4 out of 5 sessions completed without critical technical failures.
- The latency between the end of the user's response and the beginning of the AI's audio response does not exceed 5 seconds in at least 90% of conversation turns.
- Speech recognition achieves a Word Error Rate (WER) of 5% or lower on a manually verified test sample. STT preserves the original meaning and does not automatically correct significant language errors.
- The AI maintains conversation context, asks relevant questions, and takes previous responses into account.
- Feedback contains at least 1–2 accurate, actionable recommendations supported by the transcript in at least 4 out of 5 sessions.
- The average cost per session is measured, including all AI service requests.

## Minimum Viable Product (MVP)

**Goal:** Create a practical tool for regular professional English-speaking practice.

**Functionality:**

- All PoC functionality.
- User-friendly voice session interface.
- Session start, pause, and end controls.
- Conversation transcript and structured feedback review.
- Session history storage and review.
- Handling of common voice interaction errors.

**Success criteria:**

- At least 10 complete practice sessions conducted.
- At least 90% of sessions successfully completed with feedback generated.
- Response latency and transcription quality meet or exceed the PoC criteria.
- The user accounts for at least 60% of the total speaking time in a typical session.
- At least 80% of sessions provide 1–2 actionable recommendations, based on the user's subjective assessment.
- Feedback is generated within 15 seconds after the conversation ends in at least 90% of sessions.
- Transcripts and feedback from all successfully completed sessions are saved and available for review.
- Microphone, network, and external API errors are handled without losing previously saved session context.
- The user completes at least 3 practice sessions per week for two consecutive weeks.

## Future Development

### P1 — Core Experience Improvements

- Conversation topic suggestions.
- **Speaking Assistant** — on-demand contextual assistance with vocabulary, expressions, sentence starters, response structure, expressing thoughts, and rephrasing questions.
- Personal vocabulary of words and expressions.
- Review and practice of errors from previous sessions.
- Adaptive conversation difficulty.

### P2 — Specialized Practice

- Small talk simulations.
- Workplace scenario simulations.
- Job interview simulations tailored to specific job openings.
- **Adaptive conversation practice** — generating topics, questions, and learning objectives based on previous sessions, recurring language errors, vocabulary, and the user's difficulties.

### P3 — Extended Learning Experience

- Learning progress tracking.
- Daily quizzes.
- Grammar and vocabulary reference materials.
- Personalized practice plans.
- Asynchronous transcript analysis during the session to accumulate findings and reduce final feedback generation time without interrupting the conversation.

## Product Principles

- **Speaking first** — prioritize spoken language practice.
- **Conversation over examination** — natural dialogue rather than formal testing.
- **Feedback over scoring** — actionable recommendations rather than abstract scores.
- **Professional context** — focus on real-world professional communication.
- **Short and regular** — short, consistent practice sessions.