import type { NextApiRequest, NextApiResponse } from 'next';

interface SyncNowResponse {
  syncId: string;
  status: 'started' | 'already_running';
}

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<SyncNowResponse>
) {
  if (req.method !== 'POST') {
    res.status(405).end();
    return;
  }

  const syncId = `sync-${Date.now()}`;

  res.status(200).json({
    syncId,
    status: 'started',
  });
}
