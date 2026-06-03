import { z } from "zod";

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().optional()
});

export type Pagination = z.infer<typeof paginationSchema>;

export function paginate<T extends { id: string }>(items: T[], limit: number) {
  const hasMore = items.length > limit;
  const data = hasMore ? items.slice(0, limit) : items;
  return {
    data,
    page: {
      nextCursor: hasMore ? data[data.length - 1]?.id ?? null : null,
      hasMore
    }
  };
}
