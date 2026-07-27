import {
  SwitchActivity,
  ExpectedRuntime,
  DeviationRecord,
  WeeklyDeviationReport,
  OperationCount,
} from "@/types";

export class DeviationDetector {
  detectDeviations(
    operationCounts: Map<string, OperationCount>,
    expectedRuntimes: ExpectedRuntime[],
    period: string = "day"
  ): DeviationRecord[] {
    const deviations: DeviationRecord[] = [];

    for (const [switchId, counts] of operationCounts.entries()) {
      const expectedRuntime = this.findApplicableExpectedRuntime(switchId, expectedRuntimes);

      if (!expectedRuntime) {
        continue;
      }

      const expectedDuration = expectedRuntime.expectedDailyRuntimeMs;
      const actualDuration = counts.totalONDuration;

      const deviationType =
        actualDuration > expectedDuration * 1.1 ? "over-utilized" :
        actualDuration < expectedDuration * 0.9 ? "under-utilized" :
        undefined;

      if (!deviationType) {
        continue;
      }

      const severity = this.calculateSeverity(
        expectedDuration,
        actualDuration,
        deviationType
      );

      deviations.push({
        id: `${switchId}-${period}-${Date.now()}`,
        switchId,
        period,
        expectedDuration,
        actualDuration,
        deviationType,
        severity,
        repeatedCount: 1,
        lastRecordedDate: new Date().toISOString(),
      });
    }

    return deviations;
  }

  generateWeeklyReport(
    deviations: DeviationRecord[],
    weekStart: Date
  ): WeeklyDeviationReport {
    const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

    const overUtilizedSwitches = deviations.filter((d) => d.deviationType === "over-utilized");
    const underUtilizedSwitches = deviations.filter((d) => d.deviationType === "under-utilized");
    const repeatDeviations = deviations.filter((d) => d.repeatedCount > 2);

    const severityBasedDeviations = {
      high: deviations.filter((d) => d.severity === "high"),
      medium: deviations.filter((d) => d.severity === "medium"),
      low: deviations.filter((d) => d.severity === "low"),
    };

    const affectedSwitches = new Set(deviations.map((d) => d.switchId));

    return {
      id: `report-${weekStart.getTime()}`,
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      generatedAt: new Date().toISOString(),
      overUtilizedSwitches,
      underUtilizedSwitches,
      repeatDeviations,
      severityBasedDeviations,
      summary: {
        totalDeviations: deviations.length,
        totalSwitchesAffected: affectedSwitches.size,
        criticalAlerts: severityBasedDeviations.high.length,
      },
    };
  }

  private findApplicableExpectedRuntime(
    switchId: string,
    expectedRuntimes: ExpectedRuntime[]
  ): ExpectedRuntime | undefined {
    // First try to find a runtime configured for this specific switch
    let runtime = expectedRuntimes.find((r) => r.switchId === switchId);

    if (!runtime) {
      // If not found, return first match (in real implementation, would need more context)
      runtime = expectedRuntimes[0];
    }

    return runtime;
  }

  private calculateSeverity(
    expected: number,
    actual: number,
    deviationType: "over-utilized" | "under-utilized"
  ): "low" | "medium" | "high" {
    const percentDifference = Math.abs(actual - expected) / expected;

    if (percentDifference > 0.5) {
      return "high";
    } else if (percentDifference > 0.25) {
      return "medium";
    } else {
      return "low";
    }
  }

  trackRepeatDeviations(
    currentDeviations: DeviationRecord[],
    historicalDeviations: DeviationRecord[] = []
  ): DeviationRecord[] {
    const deviationsBySwitch = new Map<string, DeviationRecord[]>();

    // Group all deviations by switch
    for (const deviation of [...currentDeviations, ...historicalDeviations]) {
      if (!deviationsBySwitch.has(deviation.switchId)) {
        deviationsBySwitch.set(deviation.switchId, []);
      }
      deviationsBySwitch.get(deviation.switchId)!.push(deviation);
    }

    // Update repeat counts
    const result: DeviationRecord[] = [];
    for (const [_, deviations] of deviationsBySwitch.entries()) {
      // Get the most recent deviation for each switch
      const mostRecent = deviations.sort(
        (a, b) => new Date(b.lastRecordedDate).getTime() - new Date(a.lastRecordedDate).getTime()
      )[0];

      // Count how many times this switch has had the same type of deviation
      const repeatedCount = deviations.filter((d) => d.deviationType === mostRecent.deviationType).length;

      mostRecent.repeatedCount = repeatedCount;
      result.push(mostRecent);
    }

    return result;
  }
}
