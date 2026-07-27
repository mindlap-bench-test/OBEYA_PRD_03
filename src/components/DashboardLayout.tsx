import { useState } from 'react';
import { Building, SyncEvent } from '@/types';
import { SyncPanel } from './SyncPanel';
import { FilterBar } from './FilterBar';
import { HierarchyTree } from './HierarchyTree';
import { DashboardFilter } from '@/types';

interface DashboardLayoutProps {
  buildings: Building[];
  syncHistory: SyncEvent[];
  filters: DashboardFilter;
  onBuildingChange: (buildingId: string | undefined) => void;
  onFloorChange: (floorId: string | undefined) => void;
  onZoneChange: (zoneId: string | undefined) => void;
  onSwitchTypeChange: (types: any) => void;
  onDeviationStatusChange: (status: any) => void;
  onOnlineOfflineChange: (status: any) => void;
  onClearFilters: () => void;
  onSyncNow: () => void;
  loading?: boolean;
  error?: string | null;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  buildings,
  syncHistory,
  filters,
  onBuildingChange,
  onFloorChange,
  onZoneChange,
  onSwitchTypeChange,
  onDeviationStatusChange,
  onOnlineOfflineChange,
  onClearFilters,
  onSyncNow,
  loading = false,
  error,
}) => {
  const [syncing, setSyncing] = useState(false);

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      await fetch('/api/sync-now', { method: 'POST' }).catch(() => {
        return null;
      });
      setTimeout(() => setSyncing(false), 1000);
    } catch (err) {
      setSyncing(false);
    }
  };

  if (error && buildings.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            Error loading data: {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Obeya Smart Switch Monitoring
          </h1>
          <p className="text-gray-600 mt-1">
            Centralized dashboard for switch activity across all buildings
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-700 mb-6">
            Loading dashboard data...
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          <div className="lg:col-span-3">
            <FilterBar
              buildings={buildings}
              filters={filters}
              onBuildingChange={onBuildingChange}
              onFloorChange={onFloorChange}
              onZoneChange={onZoneChange}
              onSwitchTypeChange={onSwitchTypeChange}
              onDeviationStatusChange={onDeviationStatusChange}
              onOnlineOfflineChange={onOnlineOfflineChange}
              onClearFilters={onClearFilters}
            />
          </div>
          <div>
            <SyncPanel
              syncHistory={syncHistory}
              onSyncNow={handleSyncNow}
              syncing={syncing}
            />
          </div>
        </div>

        <div>
          <HierarchyTree buildings={buildings} filters={filters} />
        </div>
      </main>
    </div>
  );
};
