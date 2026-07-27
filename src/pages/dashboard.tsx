import { DashboardLayout } from '@/components/DashboardLayout';
import { useAggregatedData } from '@/hooks/useAggregatedData';
import { useDashboardFilters } from '@/hooks/useDashboardFilters';

export default function DashboardPage() {
  const { buildings, syncHistory, loading, error } = useAggregatedData();
  const {
    filters,
    clearFilters,
    setBuildingId,
    setFloorId,
    setZoneId,
    setSwitchTypes,
    setDeviationStatus,
    setOnlineOfflineFilter,
  } = useDashboardFilters();

  const handleSyncNow = async () => {
    try {
      await fetch('/api/sync-now', { method: 'POST' });
    } catch (err) {
      console.error('Sync failed:', err);
    }
  };

  return (
    <DashboardLayout
      buildings={buildings}
      syncHistory={syncHistory}
      filters={filters}
      onBuildingChange={setBuildingId}
      onFloorChange={setFloorId}
      onZoneChange={setZoneId}
      onSwitchTypeChange={setSwitchTypes}
      onDeviationStatusChange={setDeviationStatus}
      onOnlineOfflineChange={setOnlineOfflineFilter}
      onClearFilters={clearFilters}
      onSyncNow={handleSyncNow}
      loading={loading}
      error={error}
    />
  );
}
