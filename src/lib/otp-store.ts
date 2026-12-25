interface OtpRecord {
  otp: string;
  expiresAt: number;
  verified: boolean;
  attempts: number;
}

const globalForOtp = globalThis as unknown as { gatherOtpStore?: Map<string, OtpRecord> };

export const otpStore = globalForOtp.gatherOtpStore ?? new Map<string, OtpRecord>();
if (process.env.NODE_ENV !== 'production') {
  globalForOtp.gatherOtpStore = otpStore;
}
