import React, { useState, useCallback } from "react";
import { OperationCountsDisplay } from "@/components/OperationCountsDisplay";
import { DeviationDisplay } from "@/components/DeviationDisplay";
import { WeeklyReportDisplay } from "@/components/WeeklyReportDisplay";
import {
  useOperationCounts,
  useDeviations,
  useWeeklyReports,
} from "@/hooks/useOperationTracking";
import { operationAPI } from "@/api/operationApi";
import { SwitchActivity, ExpectedRuntime } from "@/types";

type TabType = "operations" | "deviations" | "reports" | "config";

export default function OperationTrackingPage() {
  const [activeTab, setActiveTab] = useState<TabType>("operations");
  const [deviationType, setDeviationType] = useState<"all" | "over-utilized" | "under-utilized">(
    "all"
  );

  const { counts, loading: countsLoading, refetch: refetchCounts } = useOperationCounts();
  const { deviations, loading: deviationsLoading, refetch: refetchDeviations } = useDeviations();
  const {
    reports,
    loading: reportsLoading,
    generateReport,
  } = useWeeklyReports();

  const [switchId, setSwitchId] = useState("");
  const [expectedDuration, setExpectedDuration] = useState("3600000"); // 1 hour in ms
  const [onDuration, setOnDuration] = useState("3600000");

  // Demo: Add sample switch activity
  const handleAddActivity = useCallback(async () => {
    if (!switchId || !onDuration) {
      alert("Please fill in all fields");
      return;
    }

    const activity: SwitchActivity = {
      id: `act-${Date.now()}`,
      switchId,
      eventType: "ON",
      timestamp: new Date().toISOString(),
      duration: parseInt(onDuration),
    };

    try {
      await operationAPI.recordSwitchActivity(activity);
      setOnDuration("3600000");
      refetchCounts();
      refetchDeviations();
    } catch (error) {
      alert("Failed to record activity: " + error);
    }
  }, [switchId, onDuration, refetchCounts, refetchDeviations]);

  // Demo: Configure expected runtime
  const handleConfigureRuntime = useCallback(async () => {
    if (!switchId || !expectedDuration) {
      alert("Please fill in all fields");
      return;
    }

    const runtime: ExpectedRuntime = {
      id: `runtime-${switchId}-${Date.now()}`,
      switchId,
      expectedDailyRuntimeMs: parseInt(expectedDuration),
      timezone: "UTC",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await operationAPI.configureExpectedRuntime(runtime);
      alert("Expected runtime configured successfully");
      refetchDeviations();
    } catch (error) {
      alert("Failed to configure runtime: " + error);
    }
  }, [switchId, expectedDuration, refetchDeviations]);

  // Demo: Generate weekly report
  const handleGenerateReport = useCallback(async () => {
    const now = new Date();
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());

    try {
      await generateReport(weekStart);
      alert("Weekly report generated successfully");
    } catch (error) {
      alert("Failed to generate report: " + error);
    }
  }, [generateReport]);

  const formatMs = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Operation Tracking & Deviation Monitoring</h1>
          <p className="text-gray-600 mt-2">
            Track switch operations, detect deviations from expected runtime, and generate weekly reports
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {[
            { id: "operations" as const, label: "Operation Counts" },
            { id: "deviations" as const, label: "Deviations" },
            { id: "reports" as const, label: "Weekly Reports" },
            { id: "config" as const, label: "Configuration" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Operation Counts Tab */}
        {activeTab === "operations" && (
          <div className="space-y-6">
            <OperationCountsDisplay counts={counts} loading={countsLoading} />
          </div>
        )}

        {/* Deviations Tab */}
        {activeTab === "deviations" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex gap-2">
                {["all", "over-utilized", "under-utilized"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setDeviationType(type as any)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      deviationType === type
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                    }`}
                  >
                    {type === "all" ? "All" : type === "over-utilized" ? "Over-Utilized" : "Under-Utilized"}
                  </button>
                ))}
              </div>
            </div>

            <DeviationDisplay
              deviations={deviations}
              loading={deviationsLoading}
              type={deviationType}
            />
          </div>
        )}

        {/* Weekly Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="flex gap-4 mb-4">
              <button
                onClick={handleGenerateReport}
                disabled={reportsLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {reportsLoading ? "Generating..." : "Generate Weekly Report"}
              </button>
            </div>

            {reports.length > 0 ? (
              <WeeklyReportDisplay report={reports[0]} loading={reportsLoading} />
            ) : (
              <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                No reports available. Generate one to get started.
              </div>
            )}
          </div>
        )}

        {/* Configuration Tab */}
        {activeTab === "config" && (
          <div className="space-y-6">
            {/* Configure Expected Runtime */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Configure Expected Daily Runtime</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Switch ID
                  </label>
                  <input
                    type="text"
                    value={switchId}
                    onChange={(e) => setSwitchId(e.target.value)}
                    placeholder="e.g., sw1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Daily Runtime
                  </label>
                  <input
                    type="text"
                    value={formatMs(parseInt(expectedDuration))}
                    onChange={(e) => {
                      const parts = e.target.value.match(/(\d+)h\s*(\d+)m/);
                      if (parts) {
                        const hours = parseInt(parts[1]);
                        const minutes = parseInt(parts[2]);
                        const ms = hours * 60 * 60 * 1000 + minutes * 60 * 1000;
                        setExpectedDuration(String(ms));
                      }
                    }}
                    placeholder="e.g., 1h 30m"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleConfigureRuntime}
                    className="w-full px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
                  >
                    Configure
                  </button>
                </div>
              </div>
            </div>

            {/* Record Switch Activity */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Record Switch Activity</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Switch ID
                  </label>
                  <input
                    type="text"
                    value={switchId}
                    onChange={(e) => setSwitchId(e.target.value)}
                    placeholder="e.g., sw1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ON Duration (ms)
                  </label>
                  <input
                    type="text"
                    value={formatMs(parseInt(onDuration))}
                    onChange={(e) => {
                      const parts = e.target.value.match(/(\d+)h\s*(\d+)m/);
                      if (parts) {
                        const hours = parseInt(parts[1]);
                        const minutes = parseInt(parts[2]);
                        const ms = hours * 60 * 60 * 1000 + minutes * 60 * 1000;
                        setOnDuration(String(ms));
                      }
                    }}
                    placeholder="e.g., 1h 30m"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddActivity}
                    className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Record Activity
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
