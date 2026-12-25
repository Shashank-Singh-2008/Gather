import { NextResponse } from 'next/server';
import { otpStore } from '@/lib/otp-store';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const normalized = email?.toLowerCase().trim();
    if (!normalized) {
      return NextResponse.json({ success: false, message: 'Email is required.' }, { status: 400 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(normalized, {
      otp,
      expiresAt: Date.now() + 15 * 60 * 1000,
      verified: false,
      attempts: 0,
    });

    return NextResponse.json({
      success: true,
      data: {
        message: 'A 6-digit verification code has been generated.',
        devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
        expiresInMinutes: 15,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to dispatch OTP.' }, { status: 500 });
  }
}
