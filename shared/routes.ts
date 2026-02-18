
import { z } from 'zod';
import { insertDailyStatSchema, daily_stats } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  stats: {
    list: {
      method: 'GET' as const,
      path: '/api/stats' as const,
      responses: {
        200: z.array(z.custom<typeof daily_stats.$inferSelect>()),
      },
    },
    update: {
      method: 'POST' as const, // Upsert (create or update)
      path: '/api/stats/:day' as const,
      input: insertDailyStatSchema.partial(),
      responses: {
        200: z.custom<typeof daily_stats.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    reset: {
      method: 'POST' as const,
      path: '/api/stats/reset' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    }
  },
  ai: {
    analyze: {
      method: 'POST' as const,
      path: '/api/ai/analyze' as const,
      responses: {
        200: z.object({
          message: z.string(),
          voiceMessage: z.string(),
          weakTopics: z.array(z.string()),
          suggestions: z.array(z.string()),
        }),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
