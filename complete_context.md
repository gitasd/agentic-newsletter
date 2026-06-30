# Project Context: NXP AI Newsletter Pipeline (Hybrid RAG + Knowledge Graph + Multi-Agent)

### Overview
A structured mono-repo project featuring a React frontend and a FastAPI backend. The application implements a Python-based port of the NXP AI Newsletter pipeline (transitioned from a no-code canvas platform). The pipeline utilizes a LangGraph multi-agent workflow to collect, research, validate, summarize, and format strategic newsletters. 

The system leverages a hybrid RAG approach:
1. **Knowledge Graph (Neo4j)**: Stores structured strategic context. The baseline context is ingested from `nxp-knowledge-graph-rev-long.md`.
2. **Vector Database (Qdrant)**: Houses embedded strategic contexts and previous newsletter summaries for semantic search and deduplication.

During generation, the pipeline runs a multi-agent workflow including parallel research nodes fanned out via LangGraph's `Send` API. The process features three distinct Human-in-the-Loop (HITL) checkpoints persisted via a LangGraph SQLite checkpointer, and cross-run deduplication memory to ensure fresh, non-repetitive news items.

---

### Repo Structure

```
agentic-newsletter/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                      (FastAPI entrypoint and routes configuration)
│   │   ├── config.py                    (env variables and settings via pydantic-settings)
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── upload.py            (handles dynamic uploading of extra doc/KG sources)
│   │   │   │   ├── chat.py              (interaction and history query endpoint)
│   │   │   │   ├── run.py               (triggers newsletter runs and handles HITL actions)
│   │   │   │   └── stream.py            (SSE stream for real-time timeline/logs)
│   │   │   └── dependencies.py
│   │   │
│   │   ├── ingestion/
│   │   │   ├── chunking/
│   │   │   │   ├── semantic_chunker.py  (embedding-based semantic chunker)
│   │   │   │   └── base.py
│   │   │   ├── vector/
│   │   │   │   ├── embedder.py
│   │   │   │   └── vector_store.py      (Qdrant wrapper with Chroma fallback)
│   │   │   ├── knowledge_graph/
│   │   │   │   ├── entity_extractor.py  (LLM-based entity/relation extraction)
│   │   │   │   ├── graph_builder.py
│   │   │   │   └── graph_store.py       (Neo4j wrapper)
│   │   │   └── pipeline.py              (orchestrates parallel KG + vector ingestion)
│   │   │
│   │   ├── agents/
│   │   │   ├── graph/
│   │   │   │   ├── state.py             (LangGraph state schema — TypedDict/Pydantic)
│   │   │   │   ├── nodes/
│   │   │   │   │   ├── kg_context_retriever.py (queries Neo4j for strategic graph context)
│   │   │   │   │   ├── discovery.py         (Tavily search & extract web source finder)
│   │   │   │   │   ├── customer_intel.py    (Research agent: Customers)
│   │   │   │   │   ├── competitor_intel.py  (Research agent: Competitors)
│   │   │   │   │   ├── ai_landscape.py      (Research agent: AI & Ecosystem)
│   │   │   │   │   ├── market_tech.py       (Research agent: Market & Technology)
│   │   │   │   │   ├── collector.py         (Fanning-in aggregation of parallel agent outputs)
│   │   │   │   │   ├── dedup_retriever.py   (Queries Qdrant & cross-run memory table)
│   │   │   │   │   ├── summarizer.py        (Synthesizes research articles into draft bulletins)
│   │   │   │   │   ├── validator.py         (Applies the 9-check quality protocol)
│   │   │   │   │   ├── exec_summary.py      (Drafts executive summary bullets)
│   │   │   │   │   └── formatter.py         (Final newsletter markdown assembly)
│   │   │   │   ├── edges.py             (conditional routing logic and Send API fan-out)
│   │   │   │   └── graph_definition.py  (builds and compiles the LangGraph)
│   │   │   ├── checkpointing/
│   │   │   │   └── sqlite_checkpointer.py  (LangGraph SqliteSaver setup)
│   │   │   └── tools/
│   │   │       └── retrieval_tools.py   (Tavily MCP adapter tool wiring)
│   │   │
│   │   ├── models/
│   │   │   ├── orm/                     (SQLAlchemy models)
│   │   │   │   ├── run_history.py       (tracks all newsletter generation runs)
│   │   │   │   ├── cross_run_memory.py  (custom SQLite table for cross-run deduplication)
│   │   │   │   └── processing_event.py  (logs timeline stages for SSE stream)
│   │   │   └── schemas/                 (Pydantic request/response schemas)
│   │   │       ├── run.py
│   │   │       └── timeline.py
│   │   │
│   │   ├── db/
│   │   │   ├── session.py               (SQLAlchemy connection session)
│   │   │   └── base.py
│   │   │
│   │   ├── services/
│   │   │   ├── memory_service.py        (handles cross-run deduplication logic)
│   │   │   ├── timeline_service.py      (pushes runtime events to SSE client)
│   │   │   └── llm_service.py           (loads Groq / Gemini client based on config)
│   │   │
│   │   └── core/
│   │       ├── logging.py
│   │       └── exceptions.py
│   │
│   ├── scripts/
│   │   ├── ingest_kg.py                 (parses & ingests nxp-knowledge-graph-rev-long.md into Neo4j)
│   │   └── ingest_vectors.py            (embeds and indexes strategic contexts into Qdrant)
│   │
│   ├── tests/
│   │   ├── test_ingestion.py
│   │   └── test_newsletter_graph.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HITLEditor/              (interactive sources review, flags, final approval)
│   │   │   ├── ProgressTimeline/        (renders the vertical progress timeline via SSE)
│   │   │   ├── GraphVisualizer/         (visualizes strategic Neo4j KG facts)
│   │   │   └── SearchVisualizer/        (renders Qdrant matches and similarity scores)
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── nxp-knowledge-graph-rev-long.md  (strategic context document)
│   └── nxp-newsletter-pipeline.md       (reference architecture document)
├── docker-compose.yml                   (orchestrates backend, frontend, Neo4j, Qdrant)
└── README.md
```

---

### Key Architectural Decisions to Implement

**1. Ingestion Triggers (Manual vs UI)**
- **Manual Ingestion (Baseline Loading)**: Run once (or periodically when core strategies change) via scripts:
  - `ingest_kg.py` parses `nxp-knowledge-graph-rev-long.md` to build nodes/edges in Neo4j.
  - `ingest_vectors.py` indexes core strategy context documents in Qdrant.
- **UI Ingestion (Dynamic Supplemental Upload)**: Exposes `api/routes/upload.py` to allow the user to drop files into the `FilePicker`. These files are sent dynamically through the parallel pipeline (semantic chunker -> Qdrant & LLM entity relation extractor -> Neo4j).

**2. LangGraph State Contract**
The `state.py` file defines a clean data flow where each node writes specific items to prevent state cross-contamination:
- `thread_id` (str): Context run thread.
- `kg_context` (list[str]): Strategic contextual relationships fetched by `kg_context_retriever.py` (Read-only by research nodes).
- `sources` (list[str]): Target URLs discovered by `discovery.py` node.
- `validated_sources` (list[str]): Approved discovery list after **HITL Checkpoint A** overrides.
- `raw_researches` (list[dict]): Parallel output findings from research agents.
- `collected_news` (list[dict]): Aggregated news items fanned-in and merged by `collector.py`.
- `deduped_news` (list[dict]): Output of `dedup_retriever.py` after comparing candidate items to Qdrant embeddings and the cross-run database.
- `validation_results` (list[dict]): 9-check protocol reports produced by `validator.py` node.
- `final_news` (list[dict]): Manually adjusted and approved items after **HITL Checkpoint B**.
- `executive_summary` (list[str]): Top 3 highlights generated by `exec_summary.py`.
- `final_markdown` (str): Assembly result from `formatter.py`.

**3. Multi-Agent Newsletter Graph Flow**
```
kg_context_retriever (queries Neo4j)
  ↓
discovery (finds candidate URLs via Tavily search)
  ↓
[HITL Checkpoint A: User confirms/edits sources] (suspends using interrupt())
  ↓
4 Parallel Research Agents (Customer, Competitor, AI Landscape, Market & Tech) via Send API
  ↓
collector (fans-in / groups raw research outputs)
  ↓
dedup_retriever (Qdrant similarity + SQLite content hash comparisons)
  ↓
summarizer (synthesizes deduped sources into bulletins)
  ↓
validator (runs 9-check quality protocol)
  ↓
[HITL Checkpoint B: User reviews validation reports & flags items] (suspends using interrupt())
  ↓
exec_summary (produces top 3 bullet highlights)
  ↓
formatter (assembles markdown report)
  ↓
[HITL Checkpoint C: Final sign-off & output delivery] (suspends using interrupt())
```

**4. Tavily MCP Integration**
- The system requires a `TAVILY_API_KEY` configured in the backend's `.env` file, loaded into Pydantic Settings.
- The `retrieval_tools.py` initializes the stdio Tavily MCP client using `langchain-mcp-adapters` to dynamically call search and extract within the graph nodes.

**5. Validator Failure Routing**
- The validator does not crash or loop forever. If the 9-check validation flags failures, the graph logs those issues into `validation_results` and enters **HITL Checkpoint B**.
- The user is shown which checks failed (e.g. formatting, alignment to KG context, citation formatting) on the frontend. The user can manually rewrite, edit, or reject specific news items before proceeding.

**6. Cross-Run Memory Schema**
- Maintained inside `app.db` (SQLite) with the following SQL schema definition:
  ```sql
  CREATE TABLE cross_run_memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT,
      content_hash TEXT UNIQUE NOT NULL,
      summary TEXT,
      newsletter_run_id TEXT NOT NULL,
      published_date TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  ```

**7. Open-Access Multi-Thread Architecture (No User Auth)**
- The application does not require user authentication or user-specific isolated databases.
- It runs as an open-access system where any user can view, create, and manage multiple parallel newsletter generation and chat runs (threads).
- The system supports global history views of all runs/chats, alongside thread-specific detail views for both current and past sessions.

---

### Suggested Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| **Frontend** | React (Vite) + Vanilla CSS | Interactive graph viewer, timeline events (SSE), source/validation editor. |
| **Backend Framework** | FastAPI | Core REST API for triggering pipeline and resuming threads. |
| **Agent Orchestration** | LangGraph | StateGraph + Send API + native `interrupt()` support. |
| **Agent Thread Memory** | LangGraph SqliteSaver | Persists checkpoint states in `checkpoints.db`. |
| **Cross-run Memory** | SQLite | Custom SQL table (`cross_run_memory` schema) in `app.db` to prevent repetitive news. |
| **Vector Database** | Qdrant | Local Docker CE for development; Qdrant Cloud Free Tier for deployment. |
| **Knowledge Graph Store** | Neo4j | Local Docker CE for development; Neo4j AuraDB Free Tier for deployment. |
| **Search & Extract Tools**| Tavily MCP Server | Stdio transport. Requires `TAVILY_API_KEY` in `.env`. |
| **LLM Engine** | Groq (Dev) / Gemini (Prod) | Groq for development (free llama-3.3-70b-versatile); Gemini for production. |