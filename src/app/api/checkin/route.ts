import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { tokenOrId } = await request.json();
    if (!tokenOrId) {
      return NextResponse.json({ success: false, error: 'Ticket token or ID is required.' }, { status: 400 });
    }

    const result = db.checkInTicket(tokenOrId.trim());
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Check-in validation failed' }, { status: 500 });
  }
}
