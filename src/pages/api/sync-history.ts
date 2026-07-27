import type { NextApiRequest, NextApiResponse } from 'next';
import { mockSyncHistory } from '@/data/mockData';
import { SyncEvent } from '@/types';

interface SyncHistoryResponse {
  events: SyncEvent[];
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<SyncHistoryResponse>
) {
  if (req.method !== 'GET') {
    res.status(405).end();
    return;
  }

  res.status(200).json({
    events: mockSyncHistory,
  });
}
