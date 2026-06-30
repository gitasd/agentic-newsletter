import { useState, useEffect, useCallback } from 'react';
import { mockClient } from '../api/mockClient';

export function useRuns() {
  const [runs, setRuns] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRuns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await mockClient.getRuns();
      // Ensure all mock runs have a pinned attribute default to false if not set
      setRuns(data.map(run => ({ ...run, pinned: run.pinned || false })));
      if (data.length > 0 && !selectedRun) {
        setSelectedRun(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedRun]);

  const selectRun = useCallback(async (runId) => {
    setLoading(true);
    try {
      const run = await mockClient.getRunDetails(runId);
      setSelectedRun(run);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createRun = useCallback(async (name) => {
    setLoading(true);
    try {
      const newRun = await mockClient.startRun(name);
      const withPin = { ...newRun, pinned: false };
      setRuns(prev => [withPin, ...prev]);
      setSelectedRun(withPin);
      return withPin;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateRunState = useCallback(async (runId, status, fields) => {
    try {
      const updated = await mockClient.updateRunStatus(runId, status, fields);
      setRuns(prev => prev.map(r => r.id === runId ? { ...r, ...updated } : r));
      if (selectedRun && selectedRun.id === runId) {
        setSelectedRun(prev => ({ ...prev, ...updated }));
      }
      return updated;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [selectedRun]);

  const renameRun = useCallback((runId, newName) => {
    setRuns(prev => prev.map(r => r.id === runId ? { ...r, name: newName } : r));
    if (selectedRun && selectedRun.id === runId) {
      setSelectedRun(prev => ({ ...prev, name: newName }));
    }
  }, [selectedRun]);

  const pinRun = useCallback((runId) => {
    setRuns(prev => prev.map(r => r.id === runId ? { ...r, pinned: !r.pinned } : r));
    if (selectedRun && selectedRun.id === runId) {
      setSelectedRun(prev => ({ ...prev, pinned: !prev.pinned }));
    }
  }, [selectedRun]);

  const deleteRun = useCallback((runId) => {
    setRuns(prev => {
      const remaining = prev.filter(r => r.id !== runId);
      if (selectedRun && selectedRun.id === runId) {
        setSelectedRun(remaining.length > 0 ? remaining[0] : null);
      }
      return remaining;
    });
  }, [selectedRun]);

  useEffect(() => {
    fetchRuns();
  }, []);

  return {
    runs,
    selectedRun,
    loading,
    error,
    selectRun,
    createRun,
    updateRunState,
    renameRun,
    pinRun,
    deleteRun,
    refreshRuns: fetchRuns
  };
}
