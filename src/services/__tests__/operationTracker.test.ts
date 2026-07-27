import { OperationTracker } from "../operationTracker";
import { SwitchActivity } from "@/types";

describe("OperationTracker", () => {
  let tracker: OperationTracker;

  beforeEach(() => {
    tracker = new OperationTracker();
  });

  describe("trackOperationCounts", () => {
    it("should count ON and OFF events correctly", () => {
      const activities: SwitchActivity[] = [
        {
          id: "1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date().toISOString(),
          duration: 3600000,
        },
        {
          id: "2",
          switchId: "sw1",
          eventType: "OFF",
          timestamp: new Date().toISOString(),
          duration: 0,
        },
        {
          id: "3",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date().toISOString(),
          duration: 1800000,
        },
      ];

      const counts = tracker.trackOperationCounts(activities);
      const sw1Count = counts.get("sw1");

      if (!sw1Count) throw new Error("Count not found");

      expect(sw1Count.onEvents).toBe(2);
      expect(sw1Count.offEvents).toBe(1);
      expect(sw1Count.totalOperations).toBe(3);
      expect(sw1Count.totalONDuration).toBe(5400000);
    });

    it("should handle multiple switches", () => {
      const activities: SwitchActivity[] = [
        {
          id: "1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date().toISOString(),
          duration: 1000,
        },
        {
          id: "2",
          switchId: "sw2",
          eventType: "ON",
          timestamp: new Date().toISOString(),
          duration: 2000,
        },
      ];

      const counts = tracker.trackOperationCounts(activities);

      expect(counts.size).toBe(2);
      expect(counts.get("sw1")?.totalONDuration).toBe(1000);
      expect(counts.get("sw2")?.totalONDuration).toBe(2000);
    });

    it("should handle empty activities", () => {
      const counts = tracker.trackOperationCounts([]);
      expect(counts.size).toBe(0);
    });
  });

  describe("detectFrequentSwitching", () => {
    it("should detect frequent switching within time window", () => {
      const now = new Date();
      const activities: SwitchActivity[] = Array.from({ length: 15 }, (_, i) => ({
        id: String(i),
        switchId: "sw1",
        eventType: i % 2 === 0 ? "ON" : "OFF",
        timestamp: new Date(now.getTime() - (15 - i) * 60000).toISOString(),
      }));

      const alerts = tracker.detectFrequentSwitching(activities, 10, 60 * 60 * 1000, now);

      expect(alerts.length).toBe(1);
      expect(alerts[0].switchId).toBe("sw1");
      expect(alerts[0].actualCount).toBe(15);
      expect(alerts[0].severity).toBe("high");
    });

    it("should not alert for activity below threshold", () => {
      const now = new Date();
      const activities: SwitchActivity[] = Array.from({ length: 5 }, (_, i) => ({
        id: String(i),
        switchId: "sw1",
        eventType: i % 2 === 0 ? "ON" : "OFF",
        timestamp: new Date(now.getTime() - (5 - i) * 60000).toISOString(),
      }));

      const alerts = tracker.detectFrequentSwitching(activities, 10, 60 * 60 * 1000, now);

      expect(alerts.length).toBe(0);
    });

    it("should ignore activities outside time window", () => {
      const now = new Date();
      const activities: SwitchActivity[] = [
        {
          id: "1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        },
      ];

      const alerts = tracker.detectFrequentSwitching(activities, 10, 60 * 60 * 1000, now);

      expect(alerts.length).toBe(0);
    });
  });

  describe("analyzeOperationalTrend", () => {
    it("should calculate average ON duration", () => {
      const now = new Date();
      const activities: SwitchActivity[] = [
        {
          id: "1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - 60 * 1000).toISOString(),
          duration: 1000,
        },
        {
          id: "2",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - 30 * 1000).toISOString(),
          duration: 3000,
        },
      ];

      const trend = tracker.analyzeOperationalTrend(activities, "sw1", "day", now);

      expect(trend.averageONDuration).toBe(2000);
      expect(trend.operationCount).toBe(2);
    });

    it("should detect increasing trend", () => {
      const now = new Date();
      const dayMs = 24 * 60 * 60 * 1000;

      // Current period activities (higher duration)
      const currentActivities: SwitchActivity[] = [
        {
          id: "1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - 60 * 1000).toISOString(),
          duration: 5000,
        },
      ];

      // Mock previous period by starting with lower values
      const allActivities: SwitchActivity[] = [
        ...currentActivities,
        {
          id: "2",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - dayMs - 60 * 1000).toISOString(),
          duration: 1000,
        },
      ];

      const trend = tracker.analyzeOperationalTrend(allActivities, "sw1", "day", now);

      expect(trend.trend).toBe("increasing");
    });
  });
});
