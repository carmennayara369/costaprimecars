import { NextRequest } from 'next/server';
import { inspectionFailure, photoForClient } from '@/lib/inspection-store';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string; photoId: string }> }
) {
  try {
    const { token, photoId } = await params;
    return photoForClient(token, photoId);
  } catch (err) {
    return inspectionFailure(err);
  }
}
