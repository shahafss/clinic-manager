'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.PaginatedResponse = exports.PaginationQuery = void 0;
const zod_1 = require('zod');
exports.PaginationQuery = zod_1.z.object({
  page: zod_1.z.coerce.number().int().min(1).default(1),
  pageSize: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
const PaginatedResponse = (item) =>
  zod_1.z.object({
    items: zod_1.z.array(item),
    page: zod_1.z.number().int().min(1),
    pageSize: zod_1.z.number().int().min(1),
    total: zod_1.z.number().int().min(0),
  });
exports.PaginatedResponse = PaginatedResponse;
//# sourceMappingURL=pagination.js.map
