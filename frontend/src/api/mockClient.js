// Mock Database for Newsletter Pipeline Runs
let mockRuns = [
  {
    id: "run_1",
    status: "completed",
    pinned: true,
    timestamp: "2026-06-30T10:30:00Z",
    name: "Strategic Competitor Analysis - Q2 2026",
    executive_summary: [
      "Competitor X launched a new Edge AI processor targeting automotive MCU markets.",
      "Market shift detected towards decentralized, on-device vector intelligence nodes.",
      "Customer feedback indicates a 40% preference increase for open-source model optimization."
    ],
    sources: [
      "https://techcrunch.com/2026/06/competitor-edge-ai",
      "https://semiengineering.com/automotive-mcus-intelligence",
      "https://market-insights.com/edge-ai-growth"
    ],
    validated_sources: [
      "https://techcrunch.com/2026/06/competitor-edge-ai",
      "https://semiengineering.com/automotive-mcus-intelligence",
      "https://market-insights.com/edge-ai-growth"
    ],
    validation_results: [
      { id: "v1", rule: "No pricing details present", status: "passed", detail: "Verified: no numbers matching currency symbols for pricing found." },
      { id: "v2", rule: "Source attribution matching", status: "passed", detail: "Verified: all 3 citations link correctly to approved sources." },
      { id: "v3", rule: "No competitive bias in tone", status: "passed", detail: "Verified: neutral objective tone maintained." }
    ],
    final_markdown: `# NXP AI Strategic Intelligence Report
## Executive Summary
- Competitor X launched a new Edge AI processor targeting automotive MCU markets.
- Market shift detected towards decentralized, on-device vector intelligence nodes.
- Customer feedback indicates a 40% preference increase for open-source model optimization.

## Detailed Insights
### Competitor Intel
Edge AI competitor solutions are moving directly into low-latency microcontrollers, introducing hardware-based neural accelerators.

### Market & Technology
Decentralized intelligence is seeing standard adoption in automated factories, driving custom silicon workloads.
`
  },
  {
    id: "run_2",
    status: "pending_hitl_sources",
    timestamp: "2026-06-30T17:15:00Z",
    name: "Automotive Edge RAG Ingest & Research",
    sources: [
      "https://eetimes.com/nxp-radar-processors",
      "https://sciencedirect.com/automotive-neural-networks",
      "https://blog.nvidia.com/automotive-next-gen",
      "https://reuters.com/automotive-chip-shortage-trends"
    ],
    validated_sources: [],
    validation_results: [],
    final_markdown: ""
  },
  {
    id: "run_3",
    status: "pending_hitl_validation",
    timestamp: "2026-06-30T17:40:00Z",
    name: "AI Ecosystem and Developer Outreach Run",
    sources: [
      "https://github.com/langchain-ai/langgraph",
      "https://huggingface.co/blog/smollm"
    ],
    validated_sources: [
      "https://github.com/langchain-ai/langgraph",
      "https://huggingface.co/blog/smollm"
    ],
    validation_results: [
      { id: "v1", rule: "Source attribution matching", status: "passed", detail: "Verified: all links refer to approved sources." },
      { id: "v2", rule: "Compliance check: Internal context check", status: "warning", detail: "Warning: Mentions community package version details without verified release tags." },
      { id: "v3", rule: "Deduplication similarity score threshold", status: "passed", detail: "Verified: No overlaps above 0.45 index threshold." },
      { id: "v4", rule: "Tone neutrality assessment", status: "failed", detail: "Fail: High subjective sentiment detected in 'revolutionary capabilities'." }
    ],
    final_news: [
      { id: "item_1", title: "LangGraph Developer Ecosystem Gains Momentum", content: "LangGraph's release of local graph state checkpointing enables modular subagent creation, although developer forums show early setup friction in complex cycles.", status: "flagged_edit" },
      { id: "item_2", title: "SmolLM releases lightweight 135M model", content: "SmolLM has released a revolutionary, incredibly powerful 135M parameter model that outperforms all competitors by a massive margin.", status: "failed_tone" }
    ],
    final_markdown: ""
  }
];

// Helper to delay simulation
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockClient = {
  getRuns: async () => {
    await delay(600);
    return [...mockRuns];
  },

  getRunDetails: async (runId) => {
    await delay(300);
    const run = mockRuns.find(r => r.id === runId);
    if (!run) throw new Error("Run not found");
    return { ...run };
  },

  startRun: async (runName = "Strategic Research Run") => {
    await delay(800);
    const newRun = {
      id: `run_${Date.now()}`,
      name: runName,
      status: "running",
      timestamp: new Date().toISOString(),
      sources: [],
      validated_sources: [],
      validation_results: [],
      final_markdown: ""
    };
    mockRuns = [newRun, ...mockRuns];
    return newRun;
  },

  updateRunStatus: async (runId, status, fields = {}) => {
    await delay(400);
    mockRuns = mockRuns.map(run => {
      if (run.id === runId) {
        return { ...run, status, ...fields };
      }
      return run;
    });
    return mockRuns.find(run => run.id === runId);
  },

  uploadDocument: async (fileName, fileSize) => {
    await delay(1200);
    return {
      success: true,
      message: `File '${fileName}' (${(fileSize / 1024).toFixed(1)} KB) successfully uploaded and parsed into vector & graph indices.`
    };
  }
};
