import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly resend: Resend | null;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = config.get<string>('RESEND_API_KEY');
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.from = config.get<string>('MAIL_FROM') ?? 'SaaS Boilerplate <no-reply@example.com>';
  }

  async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    if (!this.resend) {
      this.logger.warn(
        `[MailerService] RESEND_API_KEY not set — password reset email not sent to ${to}. Reset URL: ${resetUrl}`,
      );
      return;
    }

    await this.resend.emails.send({
      from: this.from,
      to,
      subject: 'Reset your SaaS Boilerplate password',
      html: buildResetEmailHtml(resetUrl),
    });
  }
}

function buildResetEmailHtml(resetUrl: string): string {
  return `
<!DOCTYPE html>
<html>
  <body style="font-family: sans-serif; color: #1a1a1a; max-width: 480px; margin: 0 auto; padding: 32px 16px;">
    <h2 style="margin-bottom: 8px;">Reset your password</h2>
    <p style="color: #555; margin-bottom: 24px;">
      Click the button below to set a new password. This link expires in 60 minutes.
    </p>
    <a href="${resetUrl}"
       style="display: inline-block; padding: 12px 24px; background: #c2745c; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 600;">
      Reset password
    </a>
    <p style="color: #888; font-size: 13px; margin-top: 24px;">
      If you did not request this, you can safely ignore this email.
    </p>
  </body>
</html>
`.trim();
}
