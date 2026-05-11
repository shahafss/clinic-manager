'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.HealthResponse = void 0;
const zod_1 = require('zod');
exports.HealthResponse = zod_1.z.object({
  status: zod_1.z.literal('ok'),
  service: zod_1.z.string(),
  timestamp: zod_1.z.string().datetime(),
});
//# sourceMappingURL=schemas.js.map
