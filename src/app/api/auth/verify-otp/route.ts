import { NextResponse } from 'next/server';
import { otpStore } from '@/lib/otp-store';

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json();
    const normalized = email?.toLowerCase().trim();
    if (!normalized || !otp) {
      return NextResponse.json({ success: false, message: 'Email and OTP are required.' }, { status: 400 });
    }

    const record = otpStore.get(normalized);
    if (!record) {
      return NextResponse.json({ success: false, message: 'No reset request found or code expired.' }, { status: 400 });
    }
    if (Date.now() > record.expiresAt) {
      otpStore.delete(normalized);
      return NextResponse.json({ success: false, message: 'Verification code expired.' }, { status: 400 });
    }
    if (record.attempts >= 5) {
      otpStore.delete(normalized);
      return NextResponse.json({ success: false, message: 'Too many attempts. Request a new code.' }, { status: 400 });
    }
    if (record.otp !== String(otp).trim()) {
      record.attempts += 1;
      return NextResponse.json({ success: false, message: 'Invalid verification code.' }, { status: 400 });
    }

    record.verified = true;
    return NextResponse.json({ success: true, data: { message: 'Verification code confirmed.' } });
  } catch {
    return NextResponse.json({ success: false, message: 'OTP verification failed.' }, { status: 500 });
  }
}
