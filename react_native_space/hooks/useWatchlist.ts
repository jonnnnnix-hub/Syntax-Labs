import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { WatchlistItem } from '../types';
import { useFocusEffect } from 'expo-router';

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWatchlist = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.get('/api/watchlist');
      setWatchlist(response.data?.items ?? []);
    } catch (err: any) {
      console.error('Failed to load watchlist:', err);
      setError(err?.response?.data?.message ?? 'Failed to load watchlist');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadWatchlist();
    }, [])
  );

  const removeFromWatchlist = async (watchlistItemId: string) => {
    try {
      await api.delete(`/api/watchlist/${watchlistItemId}`);
      setWatchlist((prev) => prev?.filter((item) => item?.id !== watchlistItemId) ?? []);
    } catch (err) {
      console.error('Failed to remove from watchlist:', err);
      throw err;
    }
  };

  return { watchlist, isLoading, error, refreshWatchlist: loadWatchlist, removeFromWatchlist };
};
