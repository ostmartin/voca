# Architecture

## 1. Architectural Approach

Voca is a local-first modular monolith with domain-first organization
and hybrid responsibility distribution.

| Area | Responsibility |
| --- | --- |
| Frontend | UI, navigation, interaction workflows, voice orchestration. |
| Backend | Business rules, business operations, AI integration, persistence, concurrency. |
| Native | Platform-specific capabilities and resource management when required. |

Frontend and Backend communicate through typed Tauri IPC with
Specta-generated TypeScript bindings.

## 2. Module Organization

| Category | Modules |
| --- | --- |
| Product | Speaking Practice, Language Feedback, Session History. |
| Supporting | Voice Interaction, AI Interaction, Operational Analytics, Settings, Data Management. |
| Technical | Persistence, IPC, shared UI, technical utilities. |

Product responsibilities are defined in [Domain Decomposition](./PRODUCT.md#domain-decomposition).

### Dependencies

- Each module exposes its own public API.
- Private cross-module imports and circular dependencies are prohibited.
- Frontend features are independent and composed at higher levels.
- Backend modules may have justified direct dependencies.
- Shared data is accessed through persistence contracts rather than
  other functional modules.
- Architectural boundaries are enforced through automated tooling
  where supported.

## 3. State and Persistence

| State | Owner |
| --- | --- |
| Persistent learning data | Backend / SQLite |
| Backend data representation | Frontend |
| Interaction and workflow state | Frontend |
| Local UI state | React |
| Audio resource state | Voice Interaction |

Repositories encapsulate queries, mappings, and storage operations.
Business rules remain in functional modules.

### Data Ownership

| Module | Owned data |
| --- | --- |
| Speaking Practice | Sessions, transcripts, drafts. |
| Language Feedback | Feedback. |
| Operational Analytics | Operational measurements. |
| Settings | Application configuration. |

Session History provides read-only access to learning data.
Data Management coordinates data lifecycle operations.

### Reliability

- Persist learner input before dependent external requests.
- Preserve drafts, transcriptions, and saved responses across
  navigation, failures, and restarts.
- Persist only complete AI responses.
- Apply related data changes atomically.
- Keep long-running external operations outside database transactions.
- Reject outdated and cancelled operation results.
- Isolate automated test data from the application's SQLite database.
- Suspend voice interaction and cancel incomplete conversation
  generation when leaving practice.
- Restore persistent state rather than interrupted operations.

The approved persistence model starts with a new schema. PoC storage
formats and data require no compatibility, import, or migration.
After stabilization, preserve learning data through versioned migrations.

## 4. Integrations

### AI Interaction

AI Interaction provides provider-independent generation, streaming,
structured output, configuration, and request lifecycle management.

Provider adapters encapsulate provider-specific protocols and formats.
Product modules own AI instructions, context, and domain validation.

| AI Role | Owner |
| --- | --- |
| Conversation Partner | Speaking Practice |
| Language Tutor | Language Feedback |
| Language Assistant | Language Assistance (future) |

- Send only necessary textual context.
- Keep credentials local and exclude private data from diagnostics.
- Record actual provider, model, and available usage metadata.
- Keep operational measurements independent of practice workflows.
- Select one active AI provider at application startup.

### Voice Interaction

Voice Interaction owns audio capture, speech recognition, speech
synthesis, and voice operation lifecycles.

Speaking Practice operates on text independently of voice technologies.
Audio processing remains local.

### Operation Lifecycle

Integrations support cancellation where required, resource cleanup,
stable error codes, diagnostic context, and controlled substitution
for testing.

## 5. Project Structure

    voca/
    ├── docs/
    ├── src/
    ├── src-tauri/
    ├── public/
    ├── e2e/
    ├── AGENTS.md
    ├── CODE_CONVENTIONS.md
    └── README.md

### Frontend

    src/
    ├── app/
    ├── screens/
    ├── features/
    │   ├── speaking-practice/
    │   ├── language-feedback/
    │   ├── session-history/
    │   ├── operational-analytics/
    │   └── settings/
    ├── modules/
    │   └── voice-interaction/
    ├── shared/
    │   ├── ui/
    │   ├── icons/
    │   └── helpers/
    ├── ipc/
    └── main.tsx

| Path | Responsibility |
| --- | --- |
| `app/` | Initialization, routing, providers, composition. |
| `screens/` | Route-level feature composition. |
| `features/` | User-facing capabilities. |
| `modules/` | Supporting functional capabilities. |
| `shared/` | Technical primitives without product business logic. |
| `ipc/` | Generated Backend bindings. |

Import direction:

    app -> screens -> features -> modules -> shared

Layers may access lower layers. IPC remains a separate integration
boundary.

### Backend

    src-tauri/
    ├── src/
    │   ├── speaking_practice/
    │   ├── language_feedback/
    │   ├── session_history/
    │   ├── operational_analytics/
    │   ├── settings/
    │   ├── data_management/
    │   ├── ai/
    │   ├── voice/
    │   ├── persistence/
    │   ├── ipc.rs
    │   ├── lib.rs
    │   └── main.rs
    └── native/

| Path | Responsibility |
| --- | --- |
| Functional modules | IPC commands, business operations, domain models and rules. |
| `ai/` | AI integration and provider adapters. |
| `voice/` | Rust voice integration, if required. |
| `persistence/` | Database access, migrations, models, repositories. |
| `ipc.rs` | IPC registration and binding generation. |
| `lib.rs` | Application initialization and dependency composition. |
| `native/` | Platform-specific implementation, if required. |

Internal module structure depends on complexity. Use module-specific
entry points, colocated tests, and no mandatory directory templates
or layer-wide aggregate exports.

## 6. Testing

Risk-based testing prioritizes critical business rules, workflows,
integration contracts, failures, interruptions, and recovery.

| Level | Tools / Scope |
| --- | --- |
| Unit | Bun Test, Rust tests. |
| Integration | Persistence, module and integration contracts. |
| E2E | Playwright with typed Tauri IPC substitutes and isolated test data. |

Run Playwright through the normal application routes. Use IPC fixtures
that return deterministic responses and stream events. Give each test
isolated fixture data and keep live provider calls outside the suite.
Add the E2E suite to `bun run verify` when it is available.

Business rules are tested at their authoritative owner.
No mandatory global coverage threshold.

### Local Development

Use `bun run dev:local` to launch the desktop application with a
substitute AI provider selected at startup. Both `bun run dev` and
`bun run dev:local` use the same SQLite database, UI, typed Tauri IPC,
and backend services. Provider substitution is a startup setting
outside the session model and session setup UI.

## 7. Open Decisions

- Audio capture, STT, and TTS technologies.
- Frontend state management tools.
- Automated desktop and native integration testing.
- AI behavior evaluation criteria and datasets.
- AI context limits, costs, and latency targets.
- AI provider privacy and retention requirements.
- Historical pricing and operational accounting precision.
- Logging tools and configuration.
