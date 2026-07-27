// Core domain types for the Obeya switch monitoring platform

export interface Building {
  id: string;
  name: string;
}

export interface Floor {
  id: string;
  buildingId: string;
  name: string;
  order: number;
}

export interface Zone {
  id: string;
  floorId: string;
  name: string;
  order: number;
}

export interface Switch {
  id: string;
  zoneId: string;
  name: string;
  type: string;
  currentStatus: "ON" | "OFF";
  lastOperatedTime: string;
  operationCount: number;
  totalONDuration: number;
  connectivityStatus: "online" | "offline";
}

export interface SwitchActivity {
  id: string;
  switchId: string;
  eventType: "ON" | "OFF";
  timestamp: string;
  duration?: number;
}

export interface OperationCount {
  switchId: string;
  onEvents: number;
  offEvents: number;
  totalOperations: number;
  totalONDuration: number;
  lastUpdated: string;
}

export interface FrequentSwitchingAlert {
  switchId: string;
  threshold: number;
  actualCount: number;
  timeWindow: "hour" | "day" | "week";
  severity: "low" | "medium" | "high";
}

export interface OperationalTrend {
  switchId: string;
  period: "day" | "week" | "month";
  startDate: string;
  endDate: string;
  averageONDuration: number;
  operationCount: number;
  trend: "increasing" | "decreasing" | "stable";
}

export interface ExpectedRuntime {
  id: string;
  switchId?: string;
  switchTypePattern?: string;
  zoneId?: string;
  expectedDailyRuntimeMs: number;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeviationRecord {
  id: string;
  switchId: string;
  period: string;
  expectedDuration: number;
  actualDuration: number;
  deviationType: "over-utilized" | "under-utilized";
  severity: "low" | "medium" | "high";
  repeatedCount: number;
  lastRecordedDate: string;
}

export interface WeeklyDeviationReport {
  id: string;
  weekStart: string;
  weekEnd: string;
  generatedAt: string;
  overUtilizedSwitches: DeviationRecord[];
  underUtilizedSwitches: DeviationRecord[];
  repeatDeviations: DeviationRecord[];
  severityBasedDeviations: {
    high: DeviationRecord[];
    medium: DeviationRecord[];
    low: DeviationRecord[];
  };
  summary: {
    totalDeviations: number;
    totalSwitchesAffected: number;
    criticalAlerts: number;
  };
}

export interface SyncEvent {
  id: string;
  timestamp: string;
  status: "success" | "failed";
  switchesUpdated: number;
}

export interface DashboardFilter {
  buildingId?: string;
  floorId?: string;
  zoneId?: string;
  dateRange?: { start: Date; end: Date };
  switchType?: string[];
  deviationStatus?: "all" | "deviations_only";
  onlineOffline?: "all" | "online_only" | "offline_only";
}
