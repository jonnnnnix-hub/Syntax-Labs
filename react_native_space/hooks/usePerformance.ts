import { useState, useCallback } from 'react';
import api from '../services/api';
import { PerformanceData } from '../types';
import { useFocusEffect } from 'expo-router';

type Period = '1w' | '1m' | '3m' | 'all';

export const usePerformance = (initialPeriod: Period = '1m') => {
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>(initialPeriod);

  const loadPerformance = async (selectedPeriod?: Period) => {
    try {
      setIsLoading(true);
      setError(null);
      const queryPeriod = selectedPeriod ?? period;
      const response = await api.get('/api/performance', {
        params: { period: queryPeriod },
      });
      setPerformance(response.data ?? null);
    } catch (err: any) {
      console.error('Failed to load performance:', err);
      setError(err?.response?.data?.message ?? 'Failed to load performance');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPerformance();
    }, [period])
  );

  const changePeriod = (newPeriod: Period) => {
    setPeriod(newPeriod);
    loadPerformance(newPeriod);
  };

  return {
    performance,
    isLoading,
    error,
    period,
    changePeriod,
    refreshPerformance: () => loadPerformance(),
  };
};
