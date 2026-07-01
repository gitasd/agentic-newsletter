# Backend Architecture & System Design Document

This document provides a comprehensive explanation of the FastAPI backend and LangGraph multi-agent pipeline for the NXP AI Newsletter Pipeline.

---

## 1. System Context & Data Flow

The backend manages two primary asynchronous flows: **Document Ingestion** and **Newsletter Generation Runs**. 

### A. Document Ingestion Flow
This flow processes uploaded documents, extracts their semantic representation for vector search, and identifies structural facts to build the Neo4j Knowledge Graph.

```mermaid
graph TD
    A[Client UI / API Upload] -->|Multi-file POST| B[FastAPI Endpoint: upload.py]
    B -->|Create DB Record: status=processing| C[Document DB Table]
    B -->|Trigger Async task| D[Ingestion Pipeline: pipeline.py]
    D -->|Read & Split| E[Semantic Chunker]
    
    E -->|Text Chunks| F[Vector Embedder]
    F -->|Insert with metadata: document_id| G[(Qdrant Vector DB)]
    
    E -->|Text Chunks| H[LLM Entity Extractor]
    H -->|Nodes & Edges with property: document_id| I[(Neo4j Knowledge Graph)]
    
    D -->|Success / Failure| J[Update DB Record: status=completed]
```

### B. Newsletter Pipeline Flow (LangGraph with HITL)
This flow queries the ingested resources based on user-selected documents, runs Web Discovery, invokes research agents in parallel, dedupes findings, runs validation, and generates a formatted newsletter.

```mermaid
graph TD
    Start([Start Run: POST /run]) --> kg_context[KG Context Retriever]
    kg_context --> discovery[Discovery Agent: Tavily Search]
    discovery --> hitl_a{HITL Checkpoint A: Sources}
    
    hitl_a -->|Approved| agents[Parallel Research Agents: Competitor, Customer, AI, Market]
    agents --> collector[Collector Node: Fanning-in]
    collector --> dedup[Deduplication & Cross-Run Memory]
    dedup --> summarizer[Summarizer Agent]
    summarizer --> validator[9-Check Validator Agent]
    
    validator --> hitl_b{HITL Checkpoint B: Validation Warnings}
    hitl_b -->|Approved| exec_summary[Executive Summary Builder]
    exec_summary --> formatter[Formatter: Final Markdown]
    formatter --> hitl_c{HITL Checkpoint C: Final Sign-off}
    hitl_c -->|Approved| End([Newsletter Published])
```

---

## 2. Document-Level Isolation (KG & Vector Control)

To ensure the newsletter pipeline only consumes context from the KGs and vector embeddings of selected files, we utilize metadata filtering.

### A. Qdrant Vector Control
When text chunks are embedded, they are stored in Qdrant with payload metadata containing the `document_id`.

**Payload Structure:**
```json
{
  "chunk_content": "Competitor X launched automotive Edge AI chips...",
  "document_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "metadata": {
    "source_file": "strategic_report_q2.pdf",
    "page": 3
  }
}
```

**Query Execution in LangGraph (`dedup_retriever.py`):**
When querying Qdrant, we supply a `Filter` object ensuring the search is constrained solely to selected `document_ids`.
```python
from qdrant_client.http import models as qmodels

# Only search within selected document IDs
qdrant_client.query_points(
    collection_name="strategic_contexts",
    query=query_vector,
    query_filter=qmodels.Filter(
        must=[
            qmodels.FieldCondition(
                key="document_id",
                match=qmodels.MatchAny(any=attached_document_ids)
            )
        ]
    ),
    limit=5
)
```

### B. Neo4j Knowledge Graph Control
During extraction, nodes and relationships are written to Neo4j. Every node and relationship is tagged with a `document_id` property.

**Cypher Query in LangGraph (`kg_context_retriever.py`):**
To fetch strategic context specific to the attached documents:
```cypher
MATCH (n1)-[r]->(n2)
WHERE n1.document_id IN $document_ids AND r.document_id IN $document_ids
RETURN n1, r, n2
LIMIT 100
```
This isolates retrieved knowledge relationships exclusively to the active selection.

---

## 3. Directory Layout & Module Responsibilities

The backend is organized cleanly under the `backend/` directory:

```
backend/
├── app/
│   ├── main.py                      # FastAPI App bootstrap
│   ├── config.py                    # Environment settings (Pydantic Settings v2)
│   │
│   ├── api/                         # HTTP Router layer
│   │   ├── routes/
│   │   │   ├── upload.py            # Multi-file dynamic ingestion
│   │   │   ├── run.py               # Run control (Start, Resume, Interrupt, Checkpoint)
│   │   │   ├── chat.py              # User interactive session chats
│   │   │   └── stream.py            # SSE stream for status and logs updates
│   │   └── dependencies.py          # DB session & client dependencies
│   │
│   ├── db/                          # Database connection and setup
│   │   ├── session.py
│   │   └── base.py
│   │
│   ├── models/                      # Pydantic Schemas & SQLAlchemy ORM
│   │   ├── orm/
│   │   │   ├── document.py          # Document status tracker
│   │   │   ├── run_history.py       # LangGraph runs tracker
│   │   │   └── cross_run_memory.py  # Deduplication reference table
│   │   └── schemas/
│   │       ├── run.py
│   │       └── document.py
│   │
│   ├── ingestion/                   # Data parsing and indexing
│   │   ├── chunking/
│   │   │   ├── semantic_chunker.py
│   │   │   └── base.py
│   │   ├── vector/
│   │   │   └── vector_store.py
│   │   ├── knowledge_graph/
│   │   │   ├── entity_extractor.py
│   │   │   └── graph_store.py
│   │   └── pipeline.py              # Dynamic Ingestion Orchestration
│   │
│   └── agents/                      # LangGraph multi-agent logic
│       ├── graph/
│       │   ├── state.py             # TypeDict State definition
│       │   ├── edges.py             # Routing rules
│       │   ├── graph_definition.py  # StateGraph compilation
│       │   └── nodes/               # Graph steps (retrievers, agents, formatters)
│       └── tools/
│           └── retrieval_tools.py   # Tavily Search MCP wiring
│
├── requirements.txt
└── app.db                           # Local SQLite Database
```

---

## 4. Key Endpoints

### 1. Ingestion Endpoint
- `POST /api/documents/upload`: Accepts `files: List[UploadFile]`. Returns list of document records and IDs. Begins asynchronous chunking, vector embedding, and Neo4j KG extraction.
- `GET /api/documents`: Returns list of all uploaded documents and their current statuses (`processing`, `completed`, `failed`).

### 2. Runs Management
- `POST /api/runs`: Starts a new run. Takes `name: str` and `attached_document_ids: List[str]`. Compiles and runs the LangGraph flow, pausing at checkpoint interrupts.
- `GET /api/runs`: Fetch global history of all run threads.
- `GET /api/runs/{run_id}`: Fetch detailed state, timeline history, and current checkpoint inputs for a specific run.
- `POST /api/runs/{run_id}/resume`: Feeds Human-in-the-Loop overrides (e.g. approved sources, validated items, or markdown changes) back into the LangGraph engine to resume processing.
