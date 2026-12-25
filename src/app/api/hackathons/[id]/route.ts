import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const hackathon = db.getHackathonById(id);
  if (!hackathon) {
    return NextResponse.json({ success: false, error: 'Hackathon not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: hackathon });
}
