import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type DailyStat, type InsertDailyStat, type AiAnalysisResponse } from "@shared/routes";

// GET /api/stats
export function useStats() {
  return useQuery({
    queryKey: [api.stats.list.path],
    queryFn: async () => {
      const res = await fetch(api.stats.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.stats.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/stats/:day (Upsert)
export function useUpdateDailyStat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ day, ...updates }: { day: number } & Partial<InsertDailyStat>) => {
      const url = buildUrl(api.stats.update.path, { day });
      const res = await fetch(url, {
        method: api.stats.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.stats.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update stat");
      }
      return api.stats.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stats.list.path] });
    },
  });
}

// POST /api/stats/reset
export function useResetStats() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.stats.reset.path, {
        method: api.stats.reset.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to reset stats");
      return api.stats.reset.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stats.list.path] });
    },
  });
}

// POST /api/ai/analyze
export function useAiAnalysis() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.ai.analyze.path, {
        method: api.ai.analyze.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to analyze progress");
      return api.ai.analyze.responses[200].parse(await res.json());
    },
  });
}
