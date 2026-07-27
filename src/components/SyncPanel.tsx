import { useState } from 'react';
import { SyncEvent } from '@/types';

interface SyncPanelProps {
  syncHistory: SyncEvent[];
  onSyncNow: () => void;
  syncing?: boolean;
}

export const SyncPanel: React.FC<SyncPanelProps> = ({
  syncHistory,
  onSyncNow,
  syncing = false,
}) => {
  const lastSync = syncHistory[0];

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  const formatTimeAgo = (isoString: string) => {
    const now = new Date();
    const syncTime = new Date(isoString);
    const diffMs = now.getTime() - syncTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Sync Status</h2>
          {lastSync && (
            <p className="text-sm text-gray-600 mt-1">
              Last sync: {formatTime(lastSync.timestamp)} ({formatTimeAgo(lastSync.timestamp)})
              {lastSync.status === 'success' && (
                <span className="ml-2 text-green-600">✓ Success</span>
              )}
              {lastSync.status === 'failed' && (
                <span className="ml-2 text-red-600">✗ Failed</span>
              )}
            </p>
          )}
        </div>
        <button
          onClick={onSyncNow}
          disabled={syncing}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Sync History</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {syncHistory.map((event) => (
            <div
              key={event.id}
              className={`p-3 rounded border text-sm ${
                event.status === 'success'
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    {event.status === 'success' ? '✓ Success' : '✗ Failed'}
                  </p>
                  <p className="text-gray-600 text-xs mt-1">
                    {formatTime(event.timestamp)}
                  </p>
                </div>
                {event.status === 'success' && (
                  <p className="text-gray-700 font-medium">
                    {event.switchesUpdated} switches updated
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
