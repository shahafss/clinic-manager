'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.AuthSuccess = exports.LoginRequest = exports.SignupRequest = void 0;
const zod_1 = require('zod');
// Used for the signup form + signup endpoint — reused by web and api per §5.2.
exports.SignupRequest = zod_1.z.object({
  clinicName: zod_1.z.string().trim().min(2, 'Clinic name is required').max(120),
  fullName: zod_1.z.string().trim().min(2, 'Full name is required').max(120),
  email: zod_1.z.string().email('Invalid email').max(254).toLowerCase(),
  password: zod_1.z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(128, 'Password too long'),
  timezone: zod_1.z.string().default('Asia/Jerusalem'),
  locale: zod_1.z.string().default('he-IL'),
});
exports.LoginRequest = zod_1.z.object({
  email: zod_1.z.string().email().max(254).toLowerCase(),
  password: zod_1.z.string().min(1).max(128),
});
exports.AuthSuccess = zod_1.z.object({
  accessToken: zod_1.z.string(),
  expiresInSeconds: zod_1.z.number().int().positive(),
  user: zod_1.z.object({
    id: zod_1.z.string(),
    email: zod_1.z.string().email(),
    fullName: zod_1.z.string(),
    role: zod_1.z.enum(['PRACTITIONER', 'SYSTEM_ADMIN']),
    clinicId: zod_1.z.string(),
  }),
});
//# sourceMappingURL=schemas.js.map
