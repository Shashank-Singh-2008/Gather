import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH() {
  db.markNotificationsAsRead();
  return NextResponse.json({ success: true, data: { message: 'All notifications marked as read' } });
}
