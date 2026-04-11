import { useState, useEffect } from 'react';
import api from '../services/api';
import { Pick } from '../types';
import { usePreferences } from '../contexts/PreferencesContext';

export const usePicks = () => {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { preferences } = usePreferences();

  const loadPicks = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const minSuccessRate = preferences?.successRateThreshold ?? 65;
      const response = await api.get('/api/picks', {
        params: { minSuccessRate },
      });
      setPicks(response.data?.items ?? []);
    } catch (err: any) {
      console.error('Failed to load picks:', err);
      setError(err?.response?.data?.message ?? 'Failed to load picks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPicks();
  }, [preferences?.successRateThreshold]);

  const actionOnPick = async (pickId: string, action: 'save' | 'skip') => {
    try {
      await api.post(`/api/picks/${pickId}/action`, { action });
      // Remove from picks list
      setPicks((prev) => prev?.filter((p) => p?.id !== pickId) ?? []);
    } catch (err) {
      console.error('Failed to action pick:', err);
      throw err;
    }
  };

  return { picks, isLoading, error, refreshPicks: loadPicks, actionOnPick };
};
