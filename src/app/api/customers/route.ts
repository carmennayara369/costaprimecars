import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const db = getDatabase();
    return NextResponse.json({ success: true, customers: db.customers });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
