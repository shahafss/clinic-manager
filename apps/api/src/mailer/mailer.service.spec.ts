import { Resend } from 'resend';

import { MailerService } from './mailer.service';

import type { ConfigService } from '@nestjs/config';

jest.mock('resend');

const ResendMock = Resend as unknown as jest.Mock;

function makeConfig(values: Record<string, string | undefined>): ConfigService {
  return { get: (key: string) => values[key] } as unknown as ConfigService;
}

describe('MailerService', () => {
  let sendMock: jest.Mock;

  beforeEach(() => {
    sendMock = jest.fn().mockResolvedValue({ data: { id: 'email_1' }, error: null });
    ResendMock.mockReset();
    ResendMock.mockImplementation(() => ({ emails: { send: sendMock } }));
  });

  it('sends a password-reset email through Resend when an API key is configured', async () => {
    const service = new MailerService(
      makeConfig({ RESEND_API_KEY: 're_test_key', MAIL_FROM: 'Clinic <no-reply@clinic.test>' }),
    );
    const resetUrl = 'http://localhost:3000/reset-password?token=abc123';

    await service.sendPasswordResetEmail('user@example.com', resetUrl);

    expect(sendMock).toHaveBeenCalledTimes(1);
    const payload = sendMock.mock.calls[0][0] as {
      from: string;
      to: string;
      subject: string;
      html: string;
    };
    expect(payload.from).toBe('Clinic <no-reply@clinic.test>');
    expect(payload.to).toBe('user@example.com');
    expect(payload.subject).toMatch(/reset/i);
    expect(payload.html).toContain(resetUrl);
  });

  it('no-ops (never calls the network) when RESEND_API_KEY is absent', async () => {
    const service = new MailerService(makeConfig({ RESEND_API_KEY: undefined }));

    await expect(
      service.sendPasswordResetEmail('user@example.com', 'http://x/reset-password?token=t'),
    ).resolves.toBeUndefined();
    expect(sendMock).not.toHaveBeenCalled();
  });
});
