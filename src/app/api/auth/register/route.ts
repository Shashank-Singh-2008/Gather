import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { UserRole } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and password are required.' },
        { status: 400 }
      );
    }

    const user = db.registerUser({
      name: name.trim(),
      email: email.trim(),
      role: (role as UserRole) || 'PARTICIPANT',
    });

    return NextResponse.json({
      success: true,
      data: {
        user,
        message: 'Account created successfully',
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Registration failed' }, { status: 500 });
  }
}
