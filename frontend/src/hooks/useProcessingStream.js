import { useState, useEffect, useRef } from 'react';

export const STAGES = {
  IDLE: 'idle',
  RUNNING: 'running',
  WAITING_SOURCES: 'pending_hitl_sources',
  WAITING_VALIDATION: 'pending_hitl_validation',
  WAITING_APPROVAL: 'pending_hitl_approval',
  COMPLETED: 'completed'
};

const INITIAL_STEPS = [
  { id: 'kg_retriever', type: 'agent', name: 'Neo4j Graph Context Ingest', status: 'pending', duration: 0, detail: 'Executing graph node discovery queries.' },
  { id: 'kg_query_tool', type: 'tool', name: 'Neo4j Cypher Query', status: 'pending', parentId: 'kg_retriever', detail: 'MATCH (c:Company {name: "NXP"})-[:LEADS_MARKET]->(m:Market)...' },
  
  { id: 'discovery', type: 'agent', name: 'Web Source Discovery', status: 'pending', duration: 0, detail: 'Gathering candidates for Q2 Strategic intelligence.' },
  { id: 'tavily_search_tool', type: 'tool', name: 'Tavily Search API', status: 'pending', parentId: 'discovery', detail: 'tavily.search("NXP competitor edge AI chip release 2026")' },
  
  { id: 'hitl_sources', type: 'human', name: 'HITL Checkpoint A: Source URL Review', status: 'pending', detail: 'Awaiting user verification of discovered source URLs.' },
  
  { id: 'research_coordinator', type: 'agent', name: 'Multi-Agent Research Cluster', status: 'pending', duration: 0, detail: 'Orchestrating 4 parallel analysis streams.' },
  { id: 'competitor_agent', type: 'agent', name: 'Competitor Intel Agent', status: 'pending', parentId: 'research_coordinator', detail: 'Analyzing Competitor X edge accelerator metrics.' },
  { id: 'customer_agent', type: 'agent', name: 'Customer Intel Agent', status: 'pending', parentId: 'research_coordinator', detail: 'Evaluating customer feedback on cold-start model latency.' },
  { id: 'landscape_agent', type: 'agent', name: 'Ecosystem Landscape Agent', status: 'pending', parentId: 'research_coordinator', detail: 'Scanning local vector SQLite databases.' },
  { id: 'market_tech_agent', type: 'agent', name: 'Market/Tech Agent', status: 'pending', parentId: 'research_coordinator', detail: 'Assessing total addressable market projections.' },

  { id: 'dedup_retriever', type: 'agent', name: 'Cross-Run Deduplication', status: 'pending', duration: 0, detail: 'Matching research output against history databases.' },
  { id: 'qdrant_query_tool', type: 'tool', name: 'Qdrant Vector Similarity Search', status: 'pending', parentId: 'dedup_retriever', detail: 'qdrant.search_similarity(limit=5, score_threshold=0.45)' },

  { id: 'validator', type: 'agent', name: '9-Check Compliance Protocol', status: 'pending', duration: 0, detail: 'Auditing formatting, tone, and source citations.' },
  
  { id: 'hitl_validation', type: 'human', name: 'HITL Checkpoint B: Quality Protocol Review', status: 'pending', detail: 'User validation required. Review flags and override items.' },
  
  { id: 'formatter', type: 'agent', name: 'Newsletter Formatter', status: 'pending', duration: 0, detail: 'Compiling structured draft markdown sections.' },
  
  { id: 'hitl_approval', type: 'human', name: 'HITL Checkpoint C: Final Sign-off', status: 'pending', detail: 'Final markdown sign-off and distribution trigger.' }
];

export function useProcessingStream(runId, onStatusChange) {
  const [steps, setSteps] = useState(INITIAL_STEPS);
  const [currentStage, setCurrentStage] = useState(STAGES.IDLE);
  const intervalRef = useRef(null);
  const activeStepIdxRef = useRef(0);

  const startStream = () => {
    clearInterval(intervalRef.current);
    activeStepIdxRef.current = 0;
    setCurrentStage(STAGES.RUNNING);
    
    // Reset steps
    setSteps(INITIAL_STEPS.map(s => ({ ...s, status: 'pending', duration: 0 })));
  };

  const resumeStream = (checkpointId, nextIndex, updatedSteps = null) => {
    setCurrentStage(STAGES.RUNNING);
    activeStepIdxRef.current = nextIndex;
    
    setSteps(prev => {
      let stepList = updatedSteps || prev;
      return stepList.map((s, idx) => {
        if (s.id === checkpointId) {
          return { ...s, status: 'done', duration: 1.2 };
        }
        if (idx === nextIndex) {
          return { ...s, status: 'running' };
        }
        return s;
      });
    });
  };

  useEffect(() => {
    if (currentStage !== STAGES.RUNNING) return;

    const runLoop = () => {
      const idx = activeStepIdxRef.current;
      if (idx >= steps.length) {
        setCurrentStage(STAGES.COMPLETED);
        if (onStatusChange) onStatusChange(STAGES.COMPLETED);
        clearInterval(intervalRef.current);
        return;
      }

      const activeStep = steps[idx];

      setSteps(prev => prev.map((s, i) => {
        if (i === idx) {
          // If it is a human checkpoint, set to waiting_on_human
          if (s.type === 'human') {
            return { ...s, status: 'waiting_on_human' };
          }
          return { ...s, status: 'running' };
        }
        return s;
      }));

      // If waiting on human, pause execution loop
      if (activeStep.type === 'human') {
        clearInterval(intervalRef.current);
        let nextStage = STAGES.WAITING_SOURCES;
        if (activeStep.id === 'hitl_validation') nextStage = STAGES.WAITING_VALIDATION;
        if (activeStep.id === 'hitl_approval') nextStage = STAGES.WAITING_APPROVAL;
        
        setCurrentStage(nextStage);
        if (onStatusChange) onStatusChange(nextStage);
        return;
      }

      // Fast forward simulate step completion after delay
      const simulateTime = activeStep.type === 'tool' ? 1000 : 2000;
      clearInterval(intervalRef.current);
      
      intervalRef.current = setTimeout(() => {
        setSteps(prev => prev.map((s, i) => {
          if (i === idx) {
            return { ...s, status: 'done', duration: simulateTime / 1000 };
          }
          return s;
        }));
        
        activeStepIdxRef.current += 1;
        runLoop();
      }, simulateTime);
    };

    runLoop();

    return () => clearInterval(intervalRef.current);
  }, [currentStage, steps.length]);

  return {
    steps,
    currentStage,
    startStream,
    resumeStream,
    setSteps,
    setCurrentStage
  };
}
