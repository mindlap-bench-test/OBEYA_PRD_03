import React from "react";
import { OperationCount } from "@/types";

interface OperationCountsDisplayProps {
  counts: OperationCount[];
  loading?: boolean;
}

export const OperationCountsDisplay: React.FC<OperationCountsDisplayProps> = ({
  counts,
  loading = false,
}) => {
  if (loading) {
    return <div className="p-4 text-gray-500">Loading operation counts...</div>;
  }

  if (counts.length === 0) {
    return <div className="p-4 text-gray-500">No operation data available</div>;
  }

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Operation Counts per Switch</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Switch ID
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                ON Events
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                OFF Events
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Total Operations
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Total ON Duration
              </th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                Last Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {counts.map((count) => (
              <tr key={count.switchId} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{count.switchId}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{count.onEvents}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{count.offEvents}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{count.totalOperations}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatDuration(count.totalONDuration)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(count.lastUpdated).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
