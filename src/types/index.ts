export type SwitchStatus = 'ON' | 'OFF';
export type ConnectivityStatus = 'online' | 'offline';
export type SwitchType = 'outlet' | 'light' | 'motor' | 'unknown';
export type DeviationStatus = 'all' | 'deviations_only';
export type OnlineOfflineFilter = 'all' | 'online_only' | 'offline_only';
export type SyncStatus = 'success' | 'failed' | 'pending';

export interface Switch {
  id: string;
  name: string;
  type: SwitchType;
  currentStatus: SwitchStatus;
  lastOperatedTime: string | null;
  operationCount: number;
  totalONDuration: number;
  connectivityStatus: ConnectivityStatus;
  zoneId: string;
  deviationStatus?: boolean;
}

export interface Zone {
  id: string;
  name: string;
  order: number;
  floorId: string;
  switches: Switch[];
}

export interface Floor {
  id: string;
  name: string;
  order: number;
  buildingId: string;
  zones: Zone[];
}

export interface Building {
  id: string;
  name: string;
  floors: Floor[];
}

export interface SyncEvent {
  id: string;
  timestamp: string;
  status: SyncStatus;
  switchesUpdated: number;
}

export interface DashboardFilter {
  buildingId?: string;
  floorId?: string;
  zoneId?: string;
  dateRange?: { start: Date; end: Date };
  switchType?: SwitchType[];
  deviationStatus?: DeviationStatus;
  onlineOffline?: OnlineOfflineFilter;
}

export interface AggregatedData {
  buildings: Building[];
  syncHistory: SyncEvent[];
}
