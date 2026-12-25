import { NextResponse } from 'next/server';
import { otpStore } from '@/lib/otp-store';

export async function POST(request: Request) {
  try {
    const { email, otp, newPassword } = await request.json();
    const normalized = email?.toLowerCase().trim();
    if (!normalized || !otp || !newPassword) {
      return NextResponse.json({ success: false, message: 'Email, OTP, and new password are required.' }, { status: 400 });
    }
    if (String(newPassword).length < 8) {
      return NextResponse.json({ success: false, message: 'New password must be at least 8 characters.' }, { status: 400 });
    }

    const record = otpStore.get(normalized);
    if (!record || Date.now() > record.expiresAt) {
      if (normalized) otpStore.delete(normalized);
      return NextResponse.json({ success: false, message: 'Reset session expired. Please start over.' }, { status: 400 });
    }
    if (!record.verified && record.otp !== String(otp).trim()) {
      return NextResponse.json({ success: false, message: 'Invalid verification code.' }, { status: 400 });
    }

    otpStore.delete(normalized);
    return NextResponse.json({ success: true, data: { message: 'Password reset successfully.' } });
  } catch {
    return NextResponse.json({ success: false, message: 'Password reset failed.' }, { status: 500 });
  }
}
