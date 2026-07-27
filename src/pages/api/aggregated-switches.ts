import type { NextApiRequest, NextApiResponse } from 'next';
import { mockBuildings } from '@/data/mockData';
import { AggregatedData } from '@/types';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<AggregatedData>
) {
  if (req.method !== 'GET') {
    res.status(405).end();
    return;
  }

  res.status(200).json({
    buildings: mockBuildings,
    syncHistory: [],
  });
}
