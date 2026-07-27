import { useState, useEffect } from 'react';
import { Building, SyncEvent, AggregatedData } from '@/types';
import { mockBuildings, mockSyncHistory } from '@/data/mockData';

interface UseAggregatedDataResult {
  buildings: Building[];
  syncHistory: SyncEvent[];
  loading: boolean;
  error: string | null;
}

export const useAggregatedData = (): UseAggregatedDataResult => {
  const [data, setData] = useState<AggregatedData>({
    buildings: [],
    syncHistory: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/aggregated-switches', {
          method: 'GET',
        }).catch(() => {
          return null;
        });

        if (response && response.ok) {
          const jsonData = await response.json();
          setData(jsonData);
        } else {
          setData({
            buildings: mockBuildings,
            syncHistory: mockSyncHistory,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        setData({
          buildings: mockBuildings,
          syncHistory: mockSyncHistory,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return {
    buildings: data.buildings,
    syncHistory: data.syncHistory,
    loading,
    error,
  };
};
