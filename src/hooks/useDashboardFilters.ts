import { useState, useCallback } from 'react';
import { DashboardFilter, SwitchType, DeviationStatus, OnlineOfflineFilter } from '@/types';

export const useDashboardFilters = () => {
  const [filters, setFiltersState] = useState<DashboardFilter>({});

  const setFilter = useCallback((field: keyof DashboardFilter, value: unknown) => {
    setFiltersState((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
  }, []);

  const setBuildingId = useCallback((buildingId: string | undefined) => {
    setFilter('buildingId', buildingId);
  }, [setFilter]);

  const setFloorId = useCallback((floorId: string | undefined) => {
    setFilter('floorId', floorId);
  }, [setFilter]);

  const setZoneId = useCallback((zoneId: string | undefined) => {
    setFilter('zoneId', zoneId);
  }, [setFilter]);

  const setDateRange = useCallback(
    (dateRange: { start: Date; end: Date } | undefined) => {
      setFilter('dateRange', dateRange);
    },
    [setFilter]
  );

  const setSwitchTypes = useCallback(
    (switchTypes: SwitchType[] | undefined) => {
      setFilter('switchType', switchTypes);
    },
    [setFilter]
  );

  const setDeviationStatus = useCallback(
    (deviationStatus: DeviationStatus | undefined) => {
      setFilter('deviationStatus', deviationStatus);
    },
    [setFilter]
  );

  const setOnlineOfflineFilter = useCallback(
    (onlineOffline: OnlineOfflineFilter | undefined) => {
      setFilter('onlineOffline', onlineOffline);
    },
    [setFilter]
  );

  return {
    filters,
    setFilter,
    clearFilters,
    setBuildingId,
    setFloorId,
    setZoneId,
    setDateRange,
    setSwitchTypes,
    setDeviationStatus,
    setOnlineOfflineFilter,
  };
};
