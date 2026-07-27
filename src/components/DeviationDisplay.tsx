import React from "react";
import { DeviationRecord } from "@/types";

interface DeviationDisplayProps {
  deviations: DeviationRecord[];
  loading?: boolean;
  type?: "all" | "over-utilized" | "under-utilized";
}

const severityColors: Record<string, string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-blue-100 text-blue-800",
};

const deviationTypeLabels: Record<string, string> = {
  "over-utilized": "Over-Utilized",
  "under-utilized": "Under-Utilized",
};

export const DeviationDisplay: React.FC<DeviationDisplayProps> = ({
  deviations,
  loading = false,
  type = "all",
}) => {
  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const filtered =
    type === "all" ? deviations : deviations.filter((d) => d.deviationType === type);

  if (loading) {
    return <div className="p-4 text-gray-500">Loading deviations...</div>;
  }

  if (filtered.length === 0) {
    return <div className="p-4 text-gray-500">No deviations detected</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          {type === "all" ? "All Deviations" : `${deviationTypeLabels[type]} Switches`}
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Switch ID
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Deviation Type
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Expected Duration
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Actual Duration
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Severity
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Repeated Count
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Last Recorded
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filtered.map((deviation) => {
              const percentDiff = Math.round(
                ((deviation.actualDuration - deviation.expectedDuration) /
                  deviation.expectedDuration) *
                  100
              );

              return (
                <tr key={deviation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {deviation.switchId}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {deviationTypeLabels[deviation.deviationType]}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatDuration(deviation.expectedDuration)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatDuration(deviation.actualDuration)}
                    <span className="ml-2 font-semibold text-gray-900">
                      ({percentDiff > 0 ? "+" : ""}{percentDiff}%)
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${severityColors[deviation.severity]}`}>
                      {deviation.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{deviation.repeatedCount}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(deviation.lastRecordedDate).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
