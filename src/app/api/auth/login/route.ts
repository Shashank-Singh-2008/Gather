import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { UserRole } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { email, role, name } = await request.json();

    const targetRole: UserRole = role || (
      email?.includes('organizer') || email?.includes('events') ? 'ORGANIZER' :
      email?.includes('judge') || email?.includes('maya') ? 'JUDGE' :
      email?.includes('admin') ? 'ADMIN' : 'PARTICIPANT'
    );

    const user = db.getCurrentUser();
    user.role = targetRole;
    if (email) user.email = email;
    if (name) user.name = name;

    return NextResponse.json({
      success: true,
      message: `Signed in as ${user.name} (${user.role})`,
      user
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 500 });
  }
}
