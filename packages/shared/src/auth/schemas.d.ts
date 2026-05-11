import { z } from 'zod';
export declare const SignupRequest: z.ZodObject<
  {
    clinicName: z.ZodString;
    fullName: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    timezone: z.ZodDefault<z.ZodString>;
    locale: z.ZodDefault<z.ZodString>;
  },
  'strip',
  z.ZodTypeAny,
  {
    clinicName: string;
    fullName: string;
    email: string;
    password: string;
    timezone: string;
    locale: string;
  },
  {
    clinicName: string;
    fullName: string;
    email: string;
    password: string;
    timezone?: string | undefined;
    locale?: string | undefined;
  }
>;
export type SignupRequest = z.infer<typeof SignupRequest>;
export declare const LoginRequest: z.ZodObject<
  {
    email: z.ZodString;
    password: z.ZodString;
  },
  'strip',
  z.ZodTypeAny,
  {
    email: string;
    password: string;
  },
  {
    email: string;
    password: string;
  }
>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export declare const AuthSuccess: z.ZodObject<
  {
    accessToken: z.ZodString;
    expiresInSeconds: z.ZodNumber;
    user: z.ZodObject<
      {
        id: z.ZodString;
        email: z.ZodString;
        fullName: z.ZodString;
        role: z.ZodEnum<['PRACTITIONER', 'SYSTEM_ADMIN']>;
        clinicId: z.ZodString;
      },
      'strip',
      z.ZodTypeAny,
      {
        fullName: string;
        email: string;
        id: string;
        role: 'PRACTITIONER' | 'SYSTEM_ADMIN';
        clinicId: string;
      },
      {
        fullName: string;
        email: string;
        id: string;
        role: 'PRACTITIONER' | 'SYSTEM_ADMIN';
        clinicId: string;
      }
    >;
  },
  'strip',
  z.ZodTypeAny,
  {
    accessToken: string;
    expiresInSeconds: number;
    user: {
      fullName: string;
      email: string;
      id: string;
      role: 'PRACTITIONER' | 'SYSTEM_ADMIN';
      clinicId: string;
    };
  },
  {
    accessToken: string;
    expiresInSeconds: number;
    user: {
      fullName: string;
      email: string;
      id: string;
      role: 'PRACTITIONER' | 'SYSTEM_ADMIN';
      clinicId: string;
    };
  }
>;
export type AuthSuccess = z.infer<typeof AuthSuccess>;
//# sourceMappingURL=schemas.d.ts.map
