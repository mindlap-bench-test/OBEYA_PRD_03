import {
  OperationCount,
  ExpectedRuntime,
  DeviationRecord,
  WeeklyDeviationReport,
  SwitchActivity,
} from "@/types";
import { operationRepository } from "@/services/repository";
import { OperationTracker } from "@/services/operationTracker";
import { DeviationDetector } from "@/services/deviationDetector";

// API service for operation tracking and deviation monitoring
export class OperationAPI {
  private tracker = new OperationTracker();
  private detector = new DeviationDetector();

  // Operation Count endpoints
  async getOperationCount(switchId: string): Promise<OperationCount | null> {
    const count = operationRepository.getOperationCount(switchId);
    return count || null;
  }

  async getAllOperationCounts(): Promise<OperationCount[]> {
    return operationRepository.getAllOperationCounts();
  }

  async recordSwitchActivity(activity: SwitchActivity): Promise<void> {
    operationRepository.saveSwitchActivity(activity);

    // Update operation counts based on activities
    const allActivities = operationRepository.getAllActivities();
    const counts = this.tracker.trackOperationCounts(allActivities);

    for (const [_, count] of counts) {
      operationRepository.saveOperationCount(count);
    }
  }

  // Expected Runtime endpoints
  async configureExpectedRuntime(runtime: ExpectedRuntime): Promise<void> {
    operationRepository.saveExpectedRuntime(runtime);
  }

  async getExpectedRuntime(id: string): Promise<ExpectedRuntime | null> {
    const runtime = operationRepository.getExpectedRuntime(id);
    return runtime || null;
  }

  async getExpectedRuntimeBySwitchId(switchId: string): Promise<ExpectedRuntime | null> {
    const runtime = operationRepository.getExpectedRuntimeBySwitchId(switchId);
    return runtime || null;
  }

  async getAllExpectedRuntimes(): Promise<ExpectedRuntime[]> {
    return operationRepository.getAllExpectedRuntimes();
  }

  async updateExpectedRuntime(id: string, updates: Partial<ExpectedRuntime>): Promise<void> {
    const existing = operationRepository.getExpectedRuntime(id);
    if (!existing) {
      throw new Error(`Expected runtime with id ${id} not found`);
    }

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    operationRepository.saveExpectedRuntime(updated);
  }

  async deleteExpectedRuntime(id: string): Promise<void> {
    const deleted = operationRepository.deleteExpectedRuntime(id);
    if (!deleted) {
      throw new Error(`Expected runtime with id ${id} not found`);
    }
  }

  // Deviation Detection endpoints
  async detectDeviations(period: string = "day"): Promise<DeviationRecord[]> {
    const operationCounts = operationRepository.getAllOperationCounts();
    const expectedRuntimes = operationRepository.getAllExpectedRuntimes();

    const deviationMap = new Map<string, OperationCount>();
    for (const count of operationCounts) {
      deviationMap.set(count.switchId, count);
    }

    const deviations = this.detector.detectDeviations(deviationMap, expectedRuntimes, period);

    // Save deviations
    for (const deviation of deviations) {
      operationRepository.saveDeviationRecord(deviation);
    }

    return deviations;
  }

  async getDeviationsBySwitch(switchId: string): Promise<DeviationRecord[]> {
    return operationRepository.getDeviationsBySwitch(switchId);
  }

  async getDeviationsByType(type: "over-utilized" | "under-utilized"): Promise<DeviationRecord[]> {
    return operationRepository.getDeviationsByType(type);
  }

  async getAllDeviations(): Promise<DeviationRecord[]> {
    return operationRepository.getAllDeviations();
  }

  // Weekly Report endpoints
  async generateWeeklyReport(weekStart: Date): Promise<WeeklyDeviationReport> {
    // Get all deviations for this week
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Detect any new deviations
    await this.detectDeviations("day");

    // Get deviations in the week range
    const deviations = operationRepository
      .getAllDeviations()
      .filter((d) => {
        const recordDate = new Date(d.lastRecordedDate);
        return recordDate >= weekStart && recordDate < weekEnd;
      });

    // Get historical deviations for tracking repeats
    const historicalDeviations = operationRepository.getAllDeviations();
    const trackedDeviations = this.detector.trackRepeatDeviations(deviations, historicalDeviations);

    // Generate the report
    const report = this.detector.generateWeeklyReport(trackedDeviations, weekStart);

    // Save the report
    operationRepository.saveWeeklyReport(report);

    return report;
  }

  async getWeeklyReport(id: string): Promise<WeeklyDeviationReport | null> {
    const report = operationRepository.getWeeklyReport(id);
    return report || null;
  }

  async getWeeklyReportByDate(weekStart: Date): Promise<WeeklyDeviationReport | null> {
    const report = operationRepository.getWeeklyReportByDate(weekStart);
    return report || null;
  }

  async getAllWeeklyReports(): Promise<WeeklyDeviationReport[]> {
    return operationRepository.getAllWeeklyReports();
  }

  async getWeeklyReportsInRange(startDate: Date, endDate: Date): Promise<WeeklyDeviationReport[]> {
    return operationRepository.getWeeklyReportsInRange(startDate, endDate);
  }

  // Frequent Switching Detection
  async detectFrequentSwitching(
    switchId?: string,
    threshold: number = 10,
    timeWindowMs: number = 60 * 60 * 1000
  ) {
    const allActivities = operationRepository.getAllActivities();
    const activities = switchId
      ? allActivities.filter((a) => a.switchId === switchId)
      : allActivities;

    const alerts = this.tracker.detectFrequentSwitching(activities, threshold, timeWindowMs);
    return alerts;
  }

  // Operational Trend Analysis
  async analyzeOperationalTrend(switchId: string, period: "day" | "week" | "month" = "week") {
    const allActivities = operationRepository.getAllActivities();
    const trend = this.tracker.analyzeOperationalTrend(allActivities, switchId, period);
    return trend;
  }

  // Utility: Clear all data (for testing)
  async clearAllData(): Promise<void> {
    operationRepository.clearActivities();
  }
}

// Singleton instance
export const operationAPI = new OperationAPI();
