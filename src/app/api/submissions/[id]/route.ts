import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sub = db.getSubmissionById(id);
  if (!sub) {
    return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: sub });
}
