import { DeviationDetector } from "../deviationDetector";
import { OperationCount, ExpectedRuntime } from "@/types";

describe("DeviationDetector", () => {
  let detector: DeviationDetector;

  beforeEach(() => {
    detector = new DeviationDetector();
  });

  describe("detectDeviations", () => {
    it("should detect over-utilized switches", () => {
      const operationCounts = new Map<string, OperationCount>([
        [
          "sw1",
          {
            switchId: "sw1",
            onEvents: 50,
            offEvents: 50,
            totalOperations: 100,
            totalONDuration: 14400000, // 4 hours
            lastUpdated: new Date().toISOString(),
          },
        ],
      ]);

      const expectedRuntimes: ExpectedRuntime[] = [
        {
          id: "runtime1",
          switchId: "sw1",
          expectedDailyRuntimeMs: 3600000, // 1 hour
          timezone: "UTC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const deviations = detector.detectDeviations(operationCounts, expectedRuntimes, "day");

      expect(deviations.length).toBe(1);
      expect(deviations[0].switchId).toBe("sw1");
      expect(deviations[0].deviationType).toBe("over-utilized");
      expect(deviations[0].severity).toBe("high");
    });

    it("should detect under-utilized switches", () => {
      const operationCounts = new Map<string, OperationCount>([
        [
          "sw1",
          {
            switchId: "sw1",
            onEvents: 10,
            offEvents: 10,
            totalOperations: 20,
            totalONDuration: 600000, // 10 minutes
            lastUpdated: new Date().toISOString(),
          },
        ],
      ]);

      const expectedRuntimes: ExpectedRuntime[] = [
        {
          id: "runtime1",
          switchId: "sw1",
          expectedDailyRuntimeMs: 3600000, // 1 hour
          timezone: "UTC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const deviations = detector.detectDeviations(operationCounts, expectedRuntimes, "day");

      expect(deviations.length).toBe(1);
      expect(deviations[0].switchId).toBe("sw1");
      expect(deviations[0].deviationType).toBe("under-utilized");
      expect(deviations[0].severity).toBe("high");
    });

    it("should ignore switches within acceptable range", () => {
      const operationCounts = new Map<string, OperationCount>([
        [
          "sw1",
          {
            switchId: "sw1",
            onEvents: 30,
            offEvents: 30,
            totalOperations: 60,
            totalONDuration: 3600000, // Exactly 1 hour (expected)
            lastUpdated: new Date().toISOString(),
          },
        ],
      ]);

      const expectedRuntimes: ExpectedRuntime[] = [
        {
          id: "runtime1",
          switchId: "sw1",
          expectedDailyRuntimeMs: 3600000, // 1 hour
          timezone: "UTC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const deviations = detector.detectDeviations(operationCounts, expectedRuntimes, "day");

      expect(deviations.length).toBe(0);
    });
  });

  describe("generateWeeklyReport", () => {
    it("should generate report with all dimensions", () => {
      const now = new Date();
      const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());

      const deviations = [
        {
          id: "dev1",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 7200000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date().toISOString(),
        },
        {
          id: "dev2",
          switchId: "sw2",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 600000,
          deviationType: "under-utilized" as const,
          severity: "low" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date().toISOString(),
        },
        {
          id: "dev3",
          switchId: "sw3",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 9000000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 3,
          lastRecordedDate: new Date().toISOString(),
        },
      ];

      const report = detector.generateWeeklyReport(deviations, weekStart);

      expect(report.overUtilizedSwitches.length).toBe(2);
      expect(report.underUtilizedSwitches.length).toBe(1);
      expect(report.repeatDeviations.length).toBe(1);
      expect(report.severityBasedDeviations.high.length).toBe(2);
      expect(report.summary.totalDeviations).toBe(3);
      expect(report.summary.totalSwitchesAffected).toBe(3);
      expect(report.summary.criticalAlerts).toBe(2);
    });
  });

  describe("trackRepeatDeviations", () => {
    it("should count repeated deviations for same switch", () => {
      const currentDeviations = [
        {
          id: "dev1",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 7200000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date().toISOString(),
        },
      ];

      const historicalDeviations = [
        {
          id: "dev_old1",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 7200000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "dev_old2",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 7200000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];

      const tracked = detector.trackRepeatDeviations(currentDeviations, historicalDeviations);

      expect(tracked.length).toBe(1);
      expect(tracked[0].repeatedCount).toBe(3); // Current + 2 historical
    });

    it("should handle different deviation types separately", () => {
      const currentDeviations = [
        {
          id: "dev1",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 7200000,
          deviationType: "over-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date().toISOString(),
        },
      ];

      const historicalDeviations = [
        {
          id: "dev_old1",
          switchId: "sw1",
          period: "day",
          expectedDuration: 3600000,
          actualDuration: 600000,
          deviationType: "under-utilized" as const,
          severity: "high" as const,
          repeatedCount: 1,
          lastRecordedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];

      const tracked = detector.trackRepeatDeviations(currentDeviations, historicalDeviations);

      expect(tracked.length).toBe(1);
      expect(tracked[0].repeatedCount).toBe(1); // Only same type counted
    });
  });
});
