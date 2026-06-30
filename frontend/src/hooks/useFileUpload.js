import { useState, useCallback } from 'react';
import { mockClient } from '../api/mockClient';

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const uploadFile = useCallback(async (file) => {
    if (!file) return;
    setUploading(true);
    setProgress(10);
    setResult(null);
    setError(null);

    // Simulate progress updates
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 20;
      });
    }, 200);

    try {
      const response = await mockClient.uploadDocument(file.name, file.size);
      clearInterval(interval);
      setProgress(100);
      setResult(response);
      return response;
    } catch (err) {
      clearInterval(interval);
      setError(err.message || 'Failed to upload document');
      return null;
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 1000);
    }
  }, []);

  return {
    uploadFile,
    uploading,
    progress,
    result,
    error,
    clearResult: () => setResult(null)
  };
}
