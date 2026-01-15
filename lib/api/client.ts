import { ApiError } from "@/lib/api/errors";

export type RequestOptions = {
  headers?: HeadersInit;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  next?: NextFetchRequestConfig;
  onError?: (err: ApiError) => void;
};

let BASE_URL = ""; // same-origin by default
export function setBaseUrl(url: string) {
  BASE_URL = url.replace(/\/$/, "");
}

function buildUrl(path: string, query?: RequestOptions["query"]) {
  const url = new URL(`${BASE_URL}${path}` || path, typeof window === "undefined" ? "http://localhost" : window.location.origin);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
  }
  // When running on server with dummy base, return pathname+search
  return url.origin === "http://localhost" ? url.pathname + url.search : url.toString();
}

async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
  const url = buildUrl(path, opts.query);
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(opts.headers || {}),
  };
  const init: RequestInit & { next?: NextFetchRequestConfig } = {
    method,
    headers,
    next: opts.next,
  };
  if (opts.body !== undefined) {
    init.body = JSON.stringify(opts.body);
  }

  const res = await fetch(url, init);
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json().catch(() => undefined) : await res.text();

  if (!res.ok) {
    const message = (isJson && data && (data.message || data.error)) || res.statusText || "Request failed";
    const code = isJson && data && (data.code as string | undefined);
    const err = new ApiError(message, res.status, code, data);
    opts.onError?.(err);
    throw err;
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>("GET", path, opts),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("POST", path, { ...opts, body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("PUT", path, { ...opts, body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>("PATCH", path, { ...opts, body }),
  delete: <T>(path: string, opts?: RequestOptions) => request<T>("DELETE", path, opts),
};

