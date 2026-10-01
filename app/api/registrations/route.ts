import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticketId = searchParams.get('ticketId');

  if (ticketId) {
    const reg = db.getRegistrationByTicketId(ticketId);
    if (!reg) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: reg });
  }

  const registrations = db.getRegistrations();
  return NextResponse.json({ success: true, count: registrations.length, data: registrations });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { eventId, ticketTierId, userName, userEmail, price } = body;

    if (!eventId || !ticketTierId) {
      return NextResponse.json({ success: false, error: 'eventId and ticketTierId are required.' }, { status: 400 });
    }

    const registration = db.createRegistration({
      eventId,
      ticketTierId,
      userName: userName || db.getCurrentUser().name,
      userEmail: userEmail || db.getCurrentUser().email,
      price: price || 0
    });

    return NextResponse.json({ success: true, data: registration });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to process registration' }, { status: 500 });
  }
}
