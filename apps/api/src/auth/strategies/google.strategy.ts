import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { z } from 'zod';

import type { GoogleProfile } from '../auth.service';

const GoogleEmailSchema = z.object({
  value: z.string().email(),
  verified: z.union([z.boolean(), z.literal('true'), z.literal('false')]).optional(),
});

const GoogleProfileSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  emails: z.array(GoogleEmailSchema).min(1),
});

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(config: ConfigService) {
    super({
      clientID: config.get<string>('GOOGLE_CLIENT_ID') ?? 'GOOGLE_CLIENT_ID_NOT_SET',
      clientSecret: config.get<string>('GOOGLE_CLIENT_SECRET') ?? 'GOOGLE_CLIENT_SECRET_NOT_SET',
      callbackURL:
        config.get<string>('GOOGLE_CALLBACK_URL') ??
        'http://localhost:3000/api/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  validate(
    _accessToken: string,
    _refreshToken: string,
    // passport-google-oauth20 types this as Profile but we narrow it ourselves.
    profile: Record<string, unknown>,
  ): GoogleProfile {
    const parsed = GoogleProfileSchema.safeParse(profile);
    if (!parsed.success) {
      throw new UnauthorizedException('Invalid Google profile data');
    }

    const firstEmail = parsed.data.emails[0];
    if (!firstEmail) throw new UnauthorizedException('No email in Google profile');

    return {
      googleId: parsed.data.id,
      email: firstEmail.value,
      fullName: parsed.data.displayName,
    };
  }
}
