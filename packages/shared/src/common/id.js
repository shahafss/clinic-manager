'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.CuidSchema = void 0;
const zod_1 = require('zod');
// cuid (per Prisma default in schema.prisma — plan §4).
// Format: lowercase alphanumeric, 24–30 chars, starts with `c`.
exports.CuidSchema = zod_1.z.string().regex(/^c[a-z0-9]{20,30}$/, 'Invalid id');
//# sourceMappingURL=id.js.map
