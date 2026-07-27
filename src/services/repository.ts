import {
  OperationCount,
  ExpectedRuntime,
  DeviationRecord,
  WeeklyDeviationReport,
  SwitchActivity,
} from "@/types";

// In-memory repository for operation tracking data
// In production, this would connect to a database
export class OperationRepository {
  private operationCounts: Map<string, OperationCount> = new Map();
  private expectedRuntimes: ExpectedRuntime[] = [];
  private deviationRecords: DeviationRecord[] = [];
  private weeklyReports: WeeklyDeviationReport[] = [];
  private switchActivities: SwitchActivity[] = [];

  // Operation Count methods
  saveOperationCount(count: OperationCount): void {
    this.operationCounts.set(count.switchId, count);
  }

  getOperationCount(switchId: string): OperationCount | undefined {
    return this.operationCounts.get(switchId);
  }

  getAllOperationCounts(): OperationCount[] {
    return Array.from(this.operationCounts.values());
  }

  // Expected Runtime methods
  saveExpectedRuntime(runtime: ExpectedRuntime): void {
    const index = this.expectedRuntimes.findIndex((r) => r.id === runtime.id);
    if (index >= 0) {
      this.expectedRuntimes[index] = runtime;
    } else {
      this.expectedRuntimes.push(runtime);
    }
  }

  getExpectedRuntime(id: string): ExpectedRuntime | undefined {
    return this.expectedRuntimes.find((r) => r.id === id);
  }

  getExpectedRuntimeBySwitchId(switchId: string): ExpectedRuntime | undefined {
    return this.expectedRuntimes.find((r) => r.switchId === switchId);
  }

  getAllExpectedRuntimes(): ExpectedRuntime[] {
    return this.expectedRuntimes;
  }

  deleteExpectedRuntime(id: string): boolean {
    const index = this.expectedRuntimes.findIndex((r) => r.id === id);
    if (index >= 0) {
      this.expectedRuntimes.splice(index, 1);
      return true;
    }
    return false;
  }

  // Deviation Record methods
  saveDeviationRecord(record: DeviationRecord): void {
    const index = this.deviationRecords.findIndex((r) => r.id === record.id);
    if (index >= 0) {
      this.deviationRecords[index] = record;
    } else {
      this.deviationRecords.push(record);
    }
  }

  getDeviationRecord(id: string): DeviationRecord | undefined {
    return this.deviationRecords.find((r) => r.id === id);
  }

  getDeviationsBySwitch(switchId: string): DeviationRecord[] {
    return this.deviationRecords.filter((r) => r.switchId === switchId);
  }

  getDeviationsByType(type: "over-utilized" | "under-utilized"): DeviationRecord[] {
    return this.deviationRecords.filter((r) => r.deviationType === type);
  }

  getDeviationsByPeriod(period: string): DeviationRecord[] {
    return this.deviationRecords.filter((r) => r.period === period);
  }

  getAllDeviations(): DeviationRecord[] {
    return this.deviationRecords;
  }

  // Weekly Report methods
  saveWeeklyReport(report: WeeklyDeviationReport): void {
    const index = this.weeklyReports.findIndex((r) => r.id === report.id);
    if (index >= 0) {
      this.weeklyReports[index] = report;
    } else {
      this.weeklyReports.push(report);
    }
  }

  getWeeklyReport(id: string): WeeklyDeviationReport | undefined {
    return this.weeklyReports.find((r) => r.id === id);
  }

  getWeeklyReportByDate(weekStart: Date): WeeklyDeviationReport | undefined {
    const weekStartStr = weekStart.toISOString().split("T")[0];
    return this.weeklyReports.find((r) => r.weekStart.split("T")[0] === weekStartStr);
  }

  getAllWeeklyReports(): WeeklyDeviationReport[] {
    return this.weeklyReports.sort(
      (a, b) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime()
    );
  }

  getWeeklyReportsInRange(startDate: Date, endDate: Date): WeeklyDeviationReport[] {
    return this.weeklyReports.filter((r) => {
      const reportStart = new Date(r.weekStart);
      return reportStart >= startDate && reportStart <= endDate;
    });
  }

  // Switch Activity methods
  saveSwitchActivity(activity: SwitchActivity): void {
    this.switchActivities.push(activity);
  }

  getSwitchActivities(switchId: string): SwitchActivity[] {
    return this.switchActivities.filter((a) => a.switchId === switchId);
  }

  getSwitchActivitiesByTimeRange(
    switchId: string,
    startDate: Date,
    endDate: Date
  ): SwitchActivity[] {
    return this.switchActivities.filter((a) => {
      if (a.switchId !== switchId) return false;
      const time = new Date(a.timestamp);
      return time >= startDate && time <= endDate;
    });
  }

  getAllActivities(): SwitchActivity[] {
    return this.switchActivities;
  }

  clearActivities(): void {
    this.switchActivities = [];
  }
}

// Singleton instance for the application
export const operationRepository = new OperationRepository();
