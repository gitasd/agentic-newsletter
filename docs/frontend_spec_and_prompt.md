# Frontend Development Prompt & Mock Architecture Spec

This document contains a ready-to-use system prompt for building the React/Vite frontend. It mandates a **fully mocked architecture** so that the frontend can be developed, tested, and visually finalized before any backend or LangGraph logic is written.

Copy the block below and hand it to the next agent:

---

```markdown
# Instructions: Scaffold and Build Mock React Frontend

You are tasked with setting up and building the frontend for the **NXP AI Newsletter Pipeline** in the `frontend/` directory. 

We are adopting a **Frontend-First** strategy. The backend, database, and LangGraph structures do not exist yet. Therefore, you must write the React components and hooks to **fully mock all network API calls and real-time Server-Sent Events (SSE)** with realistic delays and simulated states.

## 1. Project Initialization
- Initialize a **Vite + React + TypeScript** (or JavaScript) application in the `/frontend` directory.
- Use **Vanilla CSS** with rich design systems (define variables for colors, spacing, borders, glassmorphism in `index.css`). Do NOT use Tailwind CSS unless explicitly requested.
- Establish clean routing and layout structures.

## 2. Design System & Aesthetics (Premium Dark Mode)
The interface must feel state-of-the-art and visually premium (aim to "wow" the user):
- **Theme**: Dark glassmorphic dashboard.
  - Background: Deep slate gradients (e.g. HSL tailored values).
  - Accents: Neon teal/cyan for highlights and progression metrics.
  - Success states: Emerald green.
  - Alerts/Validation errors: Amber / Coral red.
  - Panels: Translucent overlays with blur effects (`backdrop-filter: blur(12px)`) and thin, light-gray borders.
- **Typography**: Clean sans-serif fonts (e.g., Google Fonts like Inter or Outfit) loaded dynamically.
- **Animations**: Soft hover transitions, interactive scale changes, and smooth pulse animations on loader stages.

## 3. Mock Data & Flow Simulation Requirements
You must create mock service utilities inside `frontend/src/api/mock/` (or within custom hooks) that simulate real-time operations using timers (`setTimeout`, `setInterval`):

1. **Runs History & Details**:
   - Mock a database of past runs containing fields like `run_id`, `status` (completed, pending_hitl, running, failed), `timestamp`, `executive_summary` highlights, and generated markdown files.
   - Support queries to fetch all runs and view detail/chats of a specific selected run thread.

2. **Real-time Pipeline Timeline (SSE Simulator)**:
   - When a user starts a run, simulate a SSE stream (`useProcessingStream`) that pushes progress updates over a timeline.
   - Stages to simulate:
     - `kg_context_retrieval_started` → `kg_context_retrieved` (displaying mock retrieved Cypher facts).
     - `discovery_started` → `discovery_finished` (displaying list of discovered URLs).
     - **Interrupt HITL Checkpoint A**: Enters `pending_hitl_sources` state. The timeline pauses.
     - (After source approval) `research_started` (shows 4 parallel agents active in customer, competitor, landscape, tech).
     - `collector_finished` → `dedup_retriever_started` → `dedup_finished`.
     - `summarizer_finished` → `validator_started`.
     - **Interrupt HITL Checkpoint B**: Enters `pending_hitl_validation` state showing quality report.
     - (After validation approval) `exec_summary_finished` → `formatter_finished`.
     - **Interrupt HITL Checkpoint C**: Enters `pending_hitl_approval` showing draft markdown.
     - (After final sign-off) `completed` (newsletter published).

3. **Human-in-the-Loop (HITL) Interactive Editors**:
   - **HITL A (Source Editor)**: Render an editable list of source URLs. Users can delete, add, or edit links before pressing a "Submit Approved Sources" button.
   - **HITL B (Validation Panel)**: Render a mock table showcasing the 9-check protocol reports. Show 1-2 warnings or failed rules. The user must be able to flag items for deletion, rewrite raw items in a text input, and click "Submit Approved Items".
   - **HITL C (Final Sign-off)**: Render a beautiful Markdown preview of the compiled newsletter. Provide an edit box for manual override overrides and a "Final Delivery Sign-off" button.

4. **Strategic Knowledge Graph Visualizer**:
   - Build a placeholder component (`GraphVisualizer`) that visualizes mock Neo4j nodes and connections (using simple SVG nodes, canvas, or a library like Vis.js / React Flow). Clicking nodes highlights relationships (e.g., Competitor -> Market Tech).

5. **Search Match Visualizer**:
   - Build a component (`SearchVisualizer`) that displays mock Qdrant semantic search match results, including text fragments and simulated similarity scores (e.g. `0.89`, `0.76`) to show how deduplication matches are calculated.

## 4. Frontend Directory Structure

Organize the code inside `frontend/src/` as follows:
```
src/
├── components/
│   ├── Layout/                  (Main header, sidebar, theme controls)
│   ├── HITLEditor/              (Interactive HITL editors A, B, and C)
│   ├── ProgressTimeline/        (Renders the vertical timeline with status icons)
│   ├── GraphVisualizer/         (Strategic Knowledge Graph mock visualizer)
│   ├── SearchVisualizer/        (Qdrant mock similarity score matcher)
│   └── Dashboard/               (Global runs list dashboard)
├── hooks/
│   ├── useRuns.ts               (Manages runs list state and selection)
│   ├── useFileUpload.ts         (Mocks document uploads for dynamic ingestion)
│   ├── useProcessingStream.ts   (Simulates SSE stream events and status checks)
│   └── useChat.ts               (Manages mock chat/run threads)
├── api/
│   └── mockClient.ts            (Simulated API layer returning deferred responses)
├── styles/
│   └── variables.css            (Central css color codes, glassmorphism settings)
├── App.tsx                      (Core view selector and orchestrator)
├── index.css                    (Global font imports and base layout)
└── main.tsx
```

## 5. Next Steps for Execution
1. Generate the folder structure.
2. Create `variables.css` and configure CSS variables (premium dark blue, teal, orange, red gradients).
3. Implement `mockClient.ts` to simulate API routes (`/run/start`, `/run/resume`, `/history`).
4. Build the custom hooks (`useProcessingStream.ts` with timer emitters).
5. Build the React UI pages and components: Dashboard list, Timeline tracking, the 3 HITL custom overlays, the KG SVG map, and the Qdrant score card list.
6. Run validation checks to ensure everything builds correctly.
```
