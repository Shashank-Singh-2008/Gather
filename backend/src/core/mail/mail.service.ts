import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private emailFrom = process.env.EMAIL_FROM || 'Gather <onboarding@resend.dev>';
  private resendApiKey = process.env.RESEND_API_KEY;

  private get hasValidResendKey(): boolean {
    const key = process.env.RESEND_API_KEY || this.resendApiKey;
    return !!(
      key &&
      key.startsWith('re_') &&
      key.length > 20 &&
      !key.includes('sample') &&
      !key.includes('...') &&
      !key.includes('your_')
    );
  }

  async sendEmail(to: string, subject: string, htmlContent: string): Promise<{ sent: boolean; reason?: string }> {
    this.logger.log(`📧 Sending transactional email to: ${to} | Subject: "${subject}"`);

    const key = process.env.RESEND_API_KEY || this.resendApiKey;

    if (this.hasValidResendKey && key) {
      try {
        const from = process.env.EMAIL_FROM || 'Gather <onboarding@resend.dev>';
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            from,
            to: [to],
            subject,
            html: htmlContent,
          }),
        });

        if (!response.ok) {
          const err = await response.text();
          this.logger.warn(`Resend email rejected: ${err}. Falling back to dev console.`);
          return { sent: false, reason: `Resend error: ${err}` };
        }

        this.logger.log(`✅ Transactional email successfully delivered to ${to} via Resend.`);
        return { sent: true };
      } catch (err: any) {
        this.logger.error(`Resend dispatch network error: ${err.message}`);
        return { sent: false, reason: err.message };
      }
    }

    // Local Dev / Offline fallback
    this.logger.log(`[Dev/Local Delivery] Target: ${to} | Subject: "${subject}" (No live Resend API key configured in .env)`);
    return { sent: false, reason: 'No live RESEND_API_KEY configured in .env' };
  }

  async sendRegistrationConfirmation(to: string, userName: string, eventTitle: string, ticketId: string, qrCodeToken: string) {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2>Registration Confirmed for ${eventTitle}!</h2>
        <p>Hi ${userName},</p>
        <p>Your ticket for <strong>${eventTitle}</strong> is confirmed.</p>
        <div style="padding: 16px; background-color: #f4f4f5; border-radius: 8px; margin: 20px 0;">
          <p><strong>Ticket ID:</strong> ${ticketId}</p>
          <p><strong>Token:</strong> ${qrCodeToken}</p>
        </div>
        <p>Present your verified QR pass upon arrival for express check-in.</p>
        <p>Best regards,<br/>The Gather Team</p>
      </div>
    `;
    return this.sendEmail(to, `Registration Confirmed: ${eventTitle}`, html);
  }

  async sendPasswordResetOtp(to: string, otp: string, userName?: string) {
    const greeting = userName ? `Hi ${userName},` : 'Hello,';
    const html = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px;">
        <div style="margin-bottom: 24px;">
          <span style="font-size: 20px; font-weight: 800; letter-spacing: -0.03em; color: #151515;">GATHER<span style="color: #CCFF00;">.</span></span>
        </div>
        <h2 style="font-size: 22px; font-weight: 800; color: #151515; margin-bottom: 8px;">Reset Your Password</h2>
        <p style="color: #52525b; font-size: 15px; line-height: 1.5; margin-bottom: 24px;">
          ${greeting}<br/>
          We received a request to reset your Gather account password. Use the verification code below to complete the reset:
        </p>
        <div style="background-color: #f4f4f5; border: 2px dashed #151515; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <span style="font-family: monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #151515;">${otp}</span>
          <p style="font-size: 13px; color: #71717a; margin-top: 8px; margin-bottom: 0;">This code is valid for 15 minutes.</p>
        </div>
        <p style="color: #71717a; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
          If you did not request this password reset, please ignore this email. Your password will remain unchanged.
        </p>
      </div>
    `;
    this.logger.log(`🔑 [PASSWORD RESET OTP] Target: ${to} | OTP Code: >>> ${otp} <<< (Valid for 15 minutes)`);
    return this.sendEmail(to, 'Gather — Password Reset Verification Code', html);
  }
}

