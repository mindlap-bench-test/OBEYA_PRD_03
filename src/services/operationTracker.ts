import {
  SwitchActivity,
  OperationCount,
  FrequentSwitchingAlert,
  OperationalTrend,
} from "@/types";

export class OperationTracker {
  trackOperationCounts(activities: SwitchActivity[]): Map<string, OperationCount> {
    const counts = new Map<string, OperationCount>();

    for (const activity of activities) {
      const existing = counts.get(activity.switchId) || {
        switchId: activity.switchId,
        onEvents: 0,
        offEvents: 0,
        totalOperations: 0,
        totalONDuration: 0,
        lastUpdated: new Date().toISOString(),
      };

      if (activity.eventType === "ON") {
        existing.onEvents++;
      } else {
        existing.offEvents++;
      }

      existing.totalOperations = existing.onEvents + existing.offEvents;

      if (activity.duration) {
        existing.totalONDuration += activity.duration;
      }

      existing.lastUpdated = new Date().toISOString();
      counts.set(activity.switchId, existing);
    }

    return counts;
  }

  detectFrequentSwitching(
    activities: SwitchActivity[],
    threshold: number,
    timeWindowMs: number,
    currentTime: Date = new Date()
  ): FrequentSwitchingAlert[] {
    const alerts: FrequentSwitchingAlert[] = [];
    const windowStart = new Date(currentTime.getTime() - timeWindowMs);

    const switchActivity = new Map<string, SwitchActivity[]>();

    for (const activity of activities) {
      const activityTime = new Date(activity.timestamp);
      if (activityTime >= windowStart && activityTime <= currentTime) {
        if (!switchActivity.has(activity.switchId)) {
          switchActivity.set(activity.switchId, []);
        }
        switchActivity.get(activity.switchId)!.push(activity);
      }
    }

    for (const [switchId, switchActivities] of switchActivity.entries()) {
      if (switchActivities.length > threshold) {
        const timeWindowHours = timeWindowMs / (1000 * 60 * 60);
        const severity = switchActivities.length > threshold * 2 ? "high" : "medium";

        alerts.push({
          switchId,
          threshold,
          actualCount: switchActivities.length,
          timeWindow: (timeWindowHours <= 1 ? "hour" : timeWindowHours <= 24 ? "day" : "week") as
            | "hour"
            | "day"
            | "week",
          severity,
        });
      }
    }

    return alerts;
  }

  analyzeOperationalTrend(
    activities: SwitchActivity[],
    switchId: string,
    period: "day" | "week" | "month",
    currentTime: Date = new Date()
  ): OperationalTrend {
    const periodMs = this.getPeriodMs(period);
    const startDate = new Date(currentTime.getTime() - periodMs);
    const endDate = currentTime;

    const periodActivities = activities.filter((a) => {
      const time = new Date(a.timestamp);
      return a.switchId === switchId && time >= startDate && time <= endDate;
    });

    let totalOnDuration = 0;
    let operationCount = 0;

    for (const activity of periodActivities) {
      if (activity.duration) {
        totalOnDuration += activity.duration;
      }
      operationCount++;
    }

    const averageONDuration = operationCount > 0 ? totalOnDuration / operationCount : 0;

    // Compare with previous period to determine trend
    const previousPeriodStart = new Date(startDate.getTime() - periodMs);
    const previousPeriodActivities = activities.filter((a) => {
      const time = new Date(a.timestamp);
      return a.switchId === switchId && time >= previousPeriodStart && time < startDate;
    });

    let previousTotalDuration = 0;
    for (const activity of previousPeriodActivities) {
      if (activity.duration) {
        previousTotalDuration += activity.duration;
      }
    }

    const previousAverage = previousPeriodActivities.length > 0 ? previousTotalDuration / previousPeriodActivities.length : 0;
    let trend: "increasing" | "decreasing" | "stable" = "stable";

    if (averageONDuration > previousAverage * 1.1) {
      trend = "increasing";
    } else if (averageONDuration < previousAverage * 0.9) {
      trend = "decreasing";
    }

    return {
      switchId,
      period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      averageONDuration,
      operationCount,
      trend,
    };
  }

  private getPeriodMs(period: "day" | "week" | "month"): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    switch (period) {
      case "day":
        return msPerDay;
      case "week":
        return msPerDay * 7;
      case "month":
        return msPerDay * 30;
    }
  }
}
