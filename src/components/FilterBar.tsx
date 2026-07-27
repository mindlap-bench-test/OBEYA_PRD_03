import { Building, DashboardFilter, SwitchType } from '@/types';

interface FilterBarProps {
  buildings: Building[];
  filters: DashboardFilter;
  onBuildingChange: (buildingId: string | undefined) => void;
  onFloorChange: (floorId: string | undefined) => void;
  onZoneChange: (zoneId: string | undefined) => void;
  onSwitchTypeChange: (types: SwitchType[] | undefined) => void;
  onDeviationStatusChange: (status: 'all' | 'deviations_only' | undefined) => void;
  onOnlineOfflineChange: (status: 'all' | 'online_only' | 'offline_only' | undefined) => void;
  onClearFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  buildings,
  filters,
  onBuildingChange,
  onFloorChange,
  onZoneChange,
  onSwitchTypeChange,
  onDeviationStatusChange,
  onOnlineOfflineChange,
  onClearFilters,
}) => {
  const selectedBuilding = buildings.find((b) => b.id === filters.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(
    (f) => f.id === filters.floorId
  );
  const selectedZone = selectedFloor?.zones.find((z) => z.id === filters.zoneId);

  const allSwitchTypes = new Set<SwitchType>();
  buildings.forEach((b) => {
    b.floors.forEach((f) => {
      f.zones.forEach((z) => {
        z.switches.forEach((s) => {
          allSwitchTypes.add(s.type);
        });
      });
    });
  });

  const switchTypeOptions = Array.from(allSwitchTypes).sort();

  const handleSwitchTypeToggle = (type: SwitchType) => {
    const current = filters.switchType || [];
    const updated = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    onSwitchTypeChange(updated.length > 0 ? updated : undefined);
  };

  return (
    <div className="bg-white border rounded-lg p-4 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Filters</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Building
          </label>
          <select
            value={filters.buildingId || ''}
            onChange={(e) =>
              onBuildingChange(e.target.value ? e.target.value : undefined)
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Buildings</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Floor
          </label>
          <select
            value={filters.floorId || ''}
            onChange={(e) =>
              onFloorChange(e.target.value ? e.target.value : undefined)
            }
            disabled={!selectedBuilding}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
          >
            <option value="">All Floors</option>
            {selectedBuilding?.floors.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Zone
          </label>
          <select
            value={filters.zoneId || ''}
            onChange={(e) =>
              onZoneChange(e.target.value ? e.target.value : undefined)
            }
            disabled={!selectedFloor}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
          >
            <option value="">All Zones</option>
            {selectedFloor?.zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Switch Type
          </label>
          <div className="space-y-2">
            {switchTypeOptions.map((type) => (
              <label key={type} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(filters.switchType || []).includes(type)}
                  onChange={() => handleSwitchTypeToggle(type)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="ml-2 text-sm text-gray-700 capitalize">{type}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Deviation Status
          </label>
          <select
            value={filters.deviationStatus || 'all'}
            onChange={(e) =>
              onDeviationStatusChange(
                e.target.value as 'all' | 'deviations_only' | undefined
              )
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Switches</option>
            <option value="deviations_only">Deviations Only</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Connectivity Status
          </label>
          <select
            value={filters.onlineOffline || 'all'}
            onChange={(e) =>
              onOnlineOfflineChange(
                e.target.value as 'all' | 'online_only' | 'offline_only' | undefined
              )
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Switches</option>
            <option value="online_only">Online Only</option>
            <option value="offline_only">Offline Only</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={onClearFilters}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-medium"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
};
