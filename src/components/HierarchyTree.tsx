import { useState, useMemo } from 'react';
import { Building, Floor, Zone, Switch, DashboardFilter } from '@/types';
import { SwitchRow } from './SwitchRow';

interface HierarchyTreeProps {
  buildings: Building[];
  filters: DashboardFilter;
}

const filterSwitch = (sw: Switch, filters: DashboardFilter): boolean => {
  if (filters.switchType && filters.switchType.length > 0) {
    if (!filters.switchType.includes(sw.type)) return false;
  }

  if (filters.deviationStatus === 'deviations_only') {
    if (!sw.deviationStatus) return false;
  }

  if (filters.onlineOffline === 'online_only') {
    if (sw.connectivityStatus !== 'online') return false;
  }

  if (filters.onlineOffline === 'offline_only') {
    if (sw.connectivityStatus !== 'offline') return false;
  }

  return true;
};

const filterZone = (zone: Zone, filters: DashboardFilter): boolean => {
  if (filters.zoneId && zone.id !== filters.zoneId) return false;

  const visibleSwitches = zone.switches.filter((sw) => filterSwitch(sw, filters));
  return visibleSwitches.length > 0;
};

const filterFloor = (floor: Floor, filters: DashboardFilter): boolean => {
  if (filters.floorId && floor.id !== filters.floorId) return false;

  const visibleZones = floor.zones.filter((zone) => filterZone(zone, filters));
  return visibleZones.length > 0;
};

const filterBuilding = (building: Building, filters: DashboardFilter): boolean => {
  if (filters.buildingId && building.id !== filters.buildingId) return false;

  const visibleFloors = building.floors.filter((floor) => filterFloor(floor, filters));
  return visibleFloors.length > 0;
};

interface ZoneRowProps {
  zone: Zone;
  filters: DashboardFilter;
  floorDepth: number;
}

const ZoneRow: React.FC<ZoneRowProps> = ({ zone, filters, floorDepth }) => {
  const [expanded, setExpanded] = useState(false);

  const visibleSwitches = zone.switches.filter((sw) => filterSwitch(sw, filters));

  if (visibleSwitches.length === 0) return null;

  return (
    <div>
      <div
        className="flex items-center border-b py-2 px-4 bg-blue-50 hover:bg-blue-100 cursor-pointer"
        style={{ marginLeft: `${floorDepth * 24}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-gray-500 mr-2">{expanded ? '▼' : '▶'}</span>
        <span className="font-medium text-gray-800">{zone.name}</span>
        <span className="text-gray-500 text-sm ml-2">
          ({visibleSwitches.length} switches)
        </span>
      </div>

      {expanded && (
        <div>
          {visibleSwitches.map((sw) => (
            <SwitchRow
              key={sw.id}
              switch={sw}
              depth={floorDepth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface FloorRowProps {
  floor: Floor;
  filters: DashboardFilter;
  buildingDepth: number;
}

const FloorRow: React.FC<FloorRowProps> = ({ floor, filters, buildingDepth }) => {
  const [expanded, setExpanded] = useState(false);

  const visibleZones = floor.zones.filter((zone) => filterZone(zone, filters));

  if (visibleZones.length === 0) return null;

  return (
    <div>
      <div
        className="flex items-center border-b py-2 px-4 bg-green-50 hover:bg-green-100 cursor-pointer"
        style={{ marginLeft: `${buildingDepth * 24}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-gray-500 mr-2">{expanded ? '▼' : '▶'}</span>
        <span className="font-medium text-gray-800">{floor.name}</span>
        <span className="text-gray-500 text-sm ml-2">
          ({visibleZones.length} zones)
        </span>
      </div>

      {expanded && (
        <div>
          {visibleZones.map((zone) => (
            <ZoneRow
              key={zone.id}
              zone={zone}
              filters={filters}
              floorDepth={buildingDepth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface BuildingRowProps {
  building: Building;
  filters: DashboardFilter;
}

const BuildingRow: React.FC<BuildingRowProps> = ({ building, filters }) => {
  const [expanded, setExpanded] = useState(true);

  const visibleFloors = building.floors.filter((floor) => filterFloor(floor, filters));

  if (visibleFloors.length === 0) return null;

  return (
    <div>
      <div
        className="flex items-center border-b py-3 px-4 bg-purple-50 hover:bg-purple-100 cursor-pointer font-semibold"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-gray-600 mr-2 text-lg">{expanded ? '▼' : '▶'}</span>
        <span className="text-gray-900 text-lg">{building.name}</span>
        <span className="text-gray-500 text-sm ml-2">
          ({visibleFloors.length} floors)
        </span>
      </div>

      {expanded && (
        <div>
          {visibleFloors.map((floor) => (
            <FloorRow
              key={floor.id}
              floor={floor}
              filters={filters}
              buildingDepth={1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const HierarchyTree: React.FC<HierarchyTreeProps> = ({
  buildings,
  filters,
}) => {
  const visibleBuildings = useMemo(
    () => buildings.filter((b) => filterBuilding(b, filters)),
    [buildings, filters]
  );

  if (visibleBuildings.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No switches match the current filters.
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg">
      <div className="border-b bg-gray-50 px-4 py-3">
        <div className="flex gap-8 text-sm font-semibold text-gray-700">
          <div className="flex-1">Name</div>
          <div className="min-w-max">Status</div>
          <div className="min-w-max">Last Operated</div>
          <div className="min-w-max">Operations</div>
          <div className="min-w-max">Total ON Duration</div>
          <div className="min-w-max">Connectivity</div>
        </div>
      </div>

      <div>
        {visibleBuildings.map((building) => (
          <BuildingRow key={building.id} building={building} filters={filters} />
        ))}
      </div>
    </div>
  );
};
