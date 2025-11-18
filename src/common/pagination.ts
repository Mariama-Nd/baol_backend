export type PaginationQuery = { page?: number; limit?: number };
export type PaginationResult<T> = { data: T[]; page: number; limit: number; total: number };

export function parsePagination(q: PaginationQuery): { skip: number; take: number; page: number; limit: number } {
  const page = Math.max(1, Number(q.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(q.limit) || 20));
  return { skip: (page - 1) * limit, take: limit, page, limit };
}