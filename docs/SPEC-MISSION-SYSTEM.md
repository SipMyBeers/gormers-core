# Mission System v1.0 — TCS Specification

## The user gives TCS. The colony delivers.

- **T** — Task: what you want done
- **C** — Conditions: constraints (budget, tools, timeline)
- **S** — Standards: quality bar (reference, benchmark, "like X")

The user does TWO things:
1. Give TCS (10 seconds)
2. Approve at checkpoints (look at output, yes or try again)

Everything else is the colony's problem.

## Capability Registry

Current capabilities grow over time. Never encode permanent limits.

### Current
- HTTP API calls (REST/GraphQL)
- Python/shell on Ghengis
- Ollama inference (text + vision: gemma4)
- Ollama embeddings (nomic-embed-text)
- Web crawling (Crawl4AI)
- Image processing (PIL/Pillow)
- Image generation (Stable Diffusion via API)
- File read/write, Git operations
- Telegram messaging, RSS/JSON feeds
- YouTube transcripts, PDF extraction
- Code generation and execution

### Queued
- Browser automation (Playwright)
- Voice synthesis (Piper TTS) + transcription (whisper.cpp)
- Calendar, email, social media posting
- Payment processing (Stripe)

### Permanent Human Approval
- Production deployment
- App Store submission
- Financial transactions
- Public publishing
- Account creation on third-party services
- Deletion of data or records

## Mission Flow

1. **Input**: User gives TCS (natural language, 10 seconds)
2. **Planning**: Atlas checks capabilities, breaks into phases, assigns Gorms, estimates time
3. **Approval**: User reviews plan, taps APPROVE
4. **Execution**: Phases run autonomously, next auto-starts when previous completes
5. **Checkpoints**: User verifies output — APPROVE / FLAG / VOICE NOTE / PAUSE
6. **Delivery**: Mission complete, deliverable ready

## Checkpoint Options

- **APPROVE ALL** → next phase starts
- **FLAG ISSUES** → tap which items need revision, colony fixes only those
- **VOICE NOTE** → 60s audio, whisper.cpp transcribes, Atlas interprets
- **NEED MORE TIME** → 24h pause with reminder

## Sub-Missions

Complex tasks decompose into parallel sub-missions with dependencies.
User sees only parent progress. Checkpoints bubble up.

## Learning System

Every completed phase becomes a template. After 20 missions, estimates
are based on real execution data, not defaults.

```
Phase templates stored as GormRecords (record_type: 'mission_template')
Weighted average of actual_hours from similar past phases
Most recent phases weighted highest
```

## Data Model

```
Mission: id, task, conditions, standards, status, phases, team, timeline, checkpoints, deliverable
Phase: id, name, type, assigned, status, depends_on, estimated/actual hours, has_checkpoint, tools
Checkpoint: phase_id, status, flagged_items, voice_note_transcript, revision_count
Timeline: estimated/actual total, human_time estimated/actual
```

Missions stored as GormRecords with `record_type: 'mission'`.
Sub-missions linked via `parent_mission_id` in metadata.

## Message Classifier

`mission: X` triggers mission planning. Atlas extracts TCS via Gemma,
plans phases, presents for approval.
