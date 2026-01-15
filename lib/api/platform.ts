import { api } from "@/lib/api/client";
import type { ApiResponse, Player, CDK, Task, Settings } from "@/lib/types";

export const playersApi = {
  list: () => api.get<ApiResponse<Player[]>>("/api/players"),
  sync: (id: string) => api.get<ApiResponse<Player>>("/api/players/sync", { query: { id } }),
  delete: (id: string) => api.delete<ApiResponse<{ id: string }>>("/api/players/" + encodeURIComponent(id)),
};

export const cdksApi = {
  list: () => api.get<ApiResponse<CDK[]>>("/api/cdks"),
  import: (codes: string[]) => api.post<ApiResponse<CDK[]>>("/api/cdks/import", { codes }),
  generate: (params: { count: number; prefix?: string; expiresAt?: string }) => api.post<ApiResponse<CDK[]>>("/api/cdks/generate", params),
  patch: (code: string, body: Partial<Pick<CDK, "status" | "expiresAt">>) => api.patch<ApiResponse<CDK>>("/api/cdks/" + encodeURIComponent(code), body),
};

export const tasksApi = {
  list: () => api.get<ApiResponse<Task[]>>("/api/tasks"),
  create: (body: { playerIds: string[]; codes: string[] }) => api.post<ApiResponse<Task>>("/api/tasks", body),
  detail: (id: string) => api.get<ApiResponse<Task>>("/api/tasks/" + encodeURIComponent(id)),
  start: (id: string) => api.post<ApiResponse<Task>>("/api/tasks/" + encodeURIComponent(id) + "/start"),
};

export const settingsApi = {
  get: () => api.get<ApiResponse<Settings>>("/api/settings"),
  patch: (s: Partial<Settings>) => api.patch<ApiResponse<Settings>>("/api/settings", s),
};

