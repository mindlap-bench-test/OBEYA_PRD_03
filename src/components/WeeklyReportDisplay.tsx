import React from "react";
import { WeeklyDeviationReport } from "@/types";

interface WeeklyReportDisplayProps {
  report: WeeklyDeviationReport | null;
  loading?: boolean;
}

export const WeeklyReportDisplay: React.FC<WeeklyReportDisplayProps> = ({
  report,
  loading = false,
}) => {
  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return <div className="p-4 text-gray-500">Generating report...</div>;
  }

  if (!report) {
    return <div className="p-4 text-gray-500">No report available</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900">Weekly Deviation Report</h2>
        <p className="text-sm text-gray-600 mt-2">
          Week of {new Date(report.weekStart).toLocaleDateString()} to{" "}
          {new Date(report.weekEnd).toLocaleDateString()}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Generated: {new Date(report.generatedAt).toLocaleString()}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-600">Total Deviations</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            {report.summary.totalDeviations}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-600">Affected Switches</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">
            {report.summary.totalSwitchesAffected}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-600">Critical Alerts</div>
          <div className="text-3xl font-bold text-red-600 mt-2">
            {report.summary.criticalAlerts}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-600">Report Status</div>
          <div className="text-lg font-bold text-green-600 mt-2">Complete</div>
        </div>
      </div>

      {/* Over-Utilized Switches */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 bg-red-50 border-b border-red-200">
          <h3 className="text-lg font-semibold text-red-900">
            Over-Utilized Switches ({report.overUtilizedSwitches.length})
          </h3>
        </div>
        {report.overUtilizedSwitches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Switch ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Expected
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Actual
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Excess
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Severity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {report.overUtilizedSwitches.map((item) => {
                  const excess = item.actualDuration - item.expectedDuration;
                  const percentDiff = Math.round((excess / item.expectedDuration) * 100);

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item.switchId}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDuration(item.expectedDuration)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDuration(item.actualDuration)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-red-600">
                        +{formatDuration(excess)} (+{percentDiff}%)
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          item.severity === "high"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {item.severity.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-4 text-gray-500">No over-utilized switches</div>
        )}
      </div>

      {/* Under-Utilized Switches */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900">
            Under-Utilized Switches ({report.underUtilizedSwitches.length})
          </h3>
        </div>
        {report.underUtilizedSwitches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Switch ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Expected
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Actual
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Shortfall
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                    Severity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {report.underUtilizedSwitches.map((item) => {
                  const shortfall = item.expectedDuration - item.actualDuration;
                  const percentDiff = Math.round((shortfall / item.expectedDuration) * 100);

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {item.switchId}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDuration(item.expectedDuration)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatDuration(item.actualDuration)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-blue-600">
                        -{formatDuration(shortfall)} (-{percentDiff}%)
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                          {item.severity.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-4 text-gray-500">No under-utilized switches</div>
        )}
      </div>

      {/* Repeat Deviations */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 bg-yellow-50 border-b border-yellow-200">
          <h3 className="text-lg font-semibold text-yellow-900">
            Repeat Deviations (appearing {">"}2 times) - {report.repeatDeviations.length}
          </h3>
        </div>
        {report.repeatDeviations.length > 0 ? (
          <div className="px-6 py-4">
            <ul className="space-y-2">
              {report.repeatDeviations.map((item) => (
                <li key={item.id} className="flex justify-between text-sm text-gray-700">
                  <span>
                    {item.switchId} ({item.deviationType})
                  </span>
                  <span className="font-semibold">{item.repeatedCount} times</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="px-6 py-4 text-gray-500">No repeat deviations detected</div>
        )}
      </div>
    </div>
  );
};
