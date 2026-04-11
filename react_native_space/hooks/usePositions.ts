import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Position, CreatePositionDto, UpdatePositionDto } from '../types';
import { useFocusEffect } from 'expo-router';

export const usePositions = (status?: 'active' | 'closed') => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPositions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.get('/api/positions', {
        params: status ? { status } : undefined,
      });
      setPositions(response.data?.items ?? []);
    } catch (err: any) {
      console.error('Failed to load positions:', err);
      setError(err?.response?.data?.message ?? 'Failed to load positions');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPositions();
    }, [status])
  );

  const createPosition = async (data: CreatePositionDto): Promise<Position> => {
    try {
      const response = await api.post('/api/positions', data);
      const newPosition = response.data ?? null;
      if (newPosition) {
        setPositions((prev) => [newPosition, ...(prev ?? [])]);
      }
      return newPosition;
    } catch (err) {
      console.error('Failed to create position:', err);
      throw err;
    }
  };

  const updatePosition = async (positionId: string, data: UpdatePositionDto): Promise<Position> => {
    try {
      const response = await api.patch(`/api/positions/${positionId}`, data);
      const updatedPosition = response.data ?? null;
      if (updatedPosition) {
        setPositions((prev) =>
          prev?.map((p) => (p?.id === positionId ? updatedPosition : p)) ?? []
        );
      }
      return updatedPosition;
    } catch (err) {
      console.error('Failed to update position:', err);
      throw err;
    }
  };

  const deletePosition = async (positionId: string) => {
    try {
      await api.delete(`/api/positions/${positionId}`);
      setPositions((prev) => prev?.filter((p) => p?.id !== positionId) ?? []);
    } catch (err) {
      console.error('Failed to delete position:', err);
      throw err;
    }
  };

  return {
    positions,
    isLoading,
    error,
    refreshPositions: loadPositions,
    createPosition,
    updatePosition,
    deletePosition,
  };
};
