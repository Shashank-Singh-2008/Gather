import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { UserRole } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { role } = await request.json();
    if (!['PARTICIPANT', 'ORGANIZER', 'JUDGE', 'ADMIN'].includes(role)) {
      return NextResponse.json({ success: false, error: 'Invalid role' }, { status: 400 });
    }
    const updatedUser = db.setUserRole(role as UserRole);
    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update role' }, { status: 500 });
  }
}
