import { Switch } from '@/types';

interface SwitchRowProps {
  switch: Switch;
  depth: number;
}

export const SwitchRow: React.FC<SwitchRowProps> = ({ switch: sw, depth }) => {
  const statusBgColor = sw.currentStatus === 'ON' ? 'bg-green-100' : 'bg-gray-100';
  const connectivityTextColor =
    sw.connectivityStatus === 'online' ? 'text-green-600' : 'text-red-600';

  const statusBadge = sw.currentStatus === 'ON' ? 'bg-green-500' : 'bg-gray-500';

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return 'Never';
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  return (
    <div className={`flex border-b py-3 px-4 ${statusBgColor}`}>
      <div style={{ marginLeft: `${depth * 24}px` }} className="flex-1 min-w-0">
        <p className="font-medium text-gray-900">{sw.name}</p>
        <p className="text-sm text-gray-500">{sw.type}</p>
      </div>
      <div className="flex items-center gap-8 ml-4">
        <div className="flex items-center gap-2 min-w-max">
          <span
            className={`w-3 h-3 rounded-full ${statusBadge}`}
          />
          <span className="text-sm font-medium text-gray-900">
            {sw.currentStatus}
          </span>
        </div>
        <div className="text-sm text-gray-700 min-w-max">
          {formatTime(sw.lastOperatedTime)}
        </div>
        <div className="text-sm text-gray-700 min-w-max">
          {sw.operationCount}
        </div>
        <div className="text-sm text-gray-700 min-w-max">
          {formatDuration(sw.totalONDuration)}
        </div>
        <div className={`text-sm font-medium min-w-max ${connectivityTextColor}`}>
          {sw.connectivityStatus.toUpperCase()}
        </div>
      </div>
    </div>
  );
};
