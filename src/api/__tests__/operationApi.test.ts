import { OperationAPI } from "../operationApi";
import { SwitchActivity, ExpectedRuntime } from "@/types";
import { operationRepository } from "@/services/repository";

describe("OperationAPI Integration Tests", () => {
  let api: OperationAPI;

  beforeEach(() => {
    api = new OperationAPI();
    // Clear repository before each test
    operationRepository.clearActivities();
  });

  describe("end-to-end flow", () => {
    it("should track activities and detect deviations", async () => {
      // 1. Configure expected runtime for a switch
      const runtime: ExpectedRuntime = {
        id: "runtime1",
        switchId: "sw1",
        expectedDailyRuntimeMs: 3600000, // 1 hour
        timezone: "UTC",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.configureExpectedRuntime(runtime);

      // Verify configuration
      const configured = await api.getExpectedRuntime("runtime1");
      expect(configured).toBeDefined();
      expect(configured?.expectedDailyRuntimeMs).toBe(3600000);

      // 2. Record switch activities that exceed expected runtime
      const now = new Date();
      const activities: SwitchActivity[] = [
        {
          id: "act1",
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - 5 * 60000).toISOString(),
          duration: 7200000, // 2 hours (exceeds 1 hour expected)
        },
        {
          id: "act2",
          switchId: "sw1",
          eventType: "OFF",
          timestamp: new Date(now.getTime() - 4 * 60000).toISOString(),
          duration: 0,
        },
      ];

      for (const activity of activities) {
        await api.recordSwitchActivity(activity);
      }

      // 3. Get operation counts
      const counts = await api.getAllOperationCounts();
      expect(counts.length).toBeGreaterThan(0);
      const sw1Count = counts.find((c) => c.switchId === "sw1");
      expect(sw1Count).toBeDefined();
      expect(sw1Count?.onEvents).toBe(1);
      expect(sw1Count?.totalONDuration).toBe(7200000);

      // 4. Detect deviations
      const deviations = await api.detectDeviations("day");
      expect(deviations.length).toBeGreaterThan(0);

      const sw1Deviation = deviations.find((d) => d.switchId === "sw1");
      expect(sw1Deviation).toBeDefined();
      expect(sw1Deviation?.deviationType).toBe("over-utilized");

      // 5. Verify deviations can be queried
      const deviationsBySwitch = await api.getDeviationsBySwitch("sw1");
      expect(deviationsBySwitch.length).toBeGreaterThan(0);

      const overUtilized = await api.getDeviationsByType("over-utilized");
      expect(overUtilized.length).toBeGreaterThan(0);
    });

    it("should generate weekly reports with multiple deviation types", async () => {
      // Setup: Configure expected runtimes
      const runtimes: ExpectedRuntime[] = [
        {
          id: "runtime1",
          switchId: "sw1",
          expectedDailyRuntimeMs: 3600000, // 1 hour
          timezone: "UTC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "runtime2",
          switchId: "sw2",
          expectedDailyRuntimeMs: 7200000, // 2 hours
          timezone: "UTC",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      for (const runtime of runtimes) {
        await api.configureExpectedRuntime(runtime);
      }

      // Record activities with different patterns
      const now = new Date();

      // sw1: Over-utilized (4 hours vs 1 hour expected)
      await api.recordSwitchActivity({
        id: "act1",
        switchId: "sw1",
        eventType: "ON",
        timestamp: new Date(now.getTime() - 5 * 60000).toISOString(),
        duration: 14400000,
      });

      // sw2: Under-utilized (30 minutes vs 2 hours expected)
      await api.recordSwitchActivity({
        id: "act2",
        switchId: "sw2",
        eventType: "ON",
        timestamp: new Date(now.getTime() - 4 * 60000).toISOString(),
        duration: 1800000,
      });

      // Detect deviations
      await api.detectDeviations("day");

      // Generate weekly report
      const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
      const report = await api.generateWeeklyReport(weekStart);

      expect(report).toBeDefined();
      expect(report.summary.totalDeviations).toBe(2);
      expect(report.summary.totalSwitchesAffected).toBe(2);
      expect(report.overUtilizedSwitches.length).toBeGreaterThan(0);
      expect(report.underUtilizedSwitches.length).toBeGreaterThan(0);

      // Verify report can be retrieved
      const retrievedReport = await api.getWeeklyReportByDate(weekStart);
      expect(retrievedReport).toBeDefined();
      expect(retrievedReport?.summary.totalDeviations).toBe(report.summary.totalDeviations);
    });

    it("should detect frequent switching", async () => {
      const now = new Date();

      // Record 15 ON/OFF events in 1 hour (exceeds typical threshold)
      for (let i = 0; i < 15; i++) {
        await api.recordSwitchActivity({
          id: `act${i}`,
          switchId: "sw1",
          eventType: i % 2 === 0 ? "ON" : "OFF",
          timestamp: new Date(now.getTime() - (15 - i) * 4 * 60000).toISOString(),
          duration: i % 2 === 0 ? 10000 : 0,
        });
      }

      // Detect frequent switching with threshold of 10
      const alerts = await api.detectFrequentSwitching("sw1", 10, 60 * 60 * 1000);

      expect(alerts.length).toBeGreaterThan(0);
      expect(alerts[0].switchId).toBe("sw1");
      expect(alerts[0].actualCount).toBe(15);
      expect(alerts[0].severity).toBe("high");
    });

    it("should analyze operational trends", async () => {
      const now = new Date();
      const dayMs = 24 * 60 * 60 * 1000;

      // Record activities for current week
      for (let i = 0; i < 7; i++) {
        await api.recordSwitchActivity({
          id: `act${i}`,
          switchId: "sw1",
          eventType: "ON",
          timestamp: new Date(now.getTime() - i * dayMs).toISOString(),
          duration: 3600000 * (i + 1), // Increasing duration
        });
      }

      // Analyze trend
      const trend = await api.analyzeOperationalTrend("sw1", "week");

      expect(trend).toBeDefined();
      expect(trend.switchId).toBe("sw1");
      expect(trend.period).toBe("week");
      expect(trend.operationCount).toBeGreaterThan(0);
    });

    it("should update expected runtime configuration", async () => {
      const runtime: ExpectedRuntime = {
        id: "runtime1",
        switchId: "sw1",
        expectedDailyRuntimeMs: 3600000,
        timezone: "UTC",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.configureExpectedRuntime(runtime);

      // Update the runtime
      await api.updateExpectedRuntime("runtime1", {
        expectedDailyRuntimeMs: 7200000, // Change to 2 hours
      });

      const updated = await api.getExpectedRuntime("runtime1");
      expect(updated?.expectedDailyRuntimeMs).toBe(7200000);
    });

    it("should delete expected runtime", async () => {
      const runtime: ExpectedRuntime = {
        id: "runtime1",
        switchId: "sw1",
        expectedDailyRuntimeMs: 3600000,
        timezone: "UTC",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.configureExpectedRuntime(runtime);
      expect(await api.getExpectedRuntime("runtime1")).toBeDefined();

      await api.deleteExpectedRuntime("runtime1");
      expect(await api.getExpectedRuntime("runtime1")).toBeNull();
    });
  });
});
