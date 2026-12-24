import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, API_URL, UNREACHABLE_MESSAGE } from "@/lib/auth/tokens";
import type { ApiErrorResponse, PageResponse } from "@/lib/types";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiErrorResponse };

type Query = Record<string, string | number | boolean | null | undefined>;

interface CallOptions {
  query?: Query;
  body?: unknown;
  anonymous?: boolean;
  headers?: Record<string, string>;
}

export interface ReadOptions {
  anonymous?: boolean;
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {}))
    if (value !== null && value !== undefined && value !== "") url.searchParams.set(key, String(value));
  return url;
}

function errorOf(status: number, path: string, message: string, errors?: Record<string, string>): ApiErrorResponse {
  return { timestamp: new Date().toISOString(), status, error: String(status), message, path, errors };
}

export async function apiCall<T>(method: string, path: string, options: CallOptions = {}): Promise<ApiResult<T>> {
  let token: string | undefined;
  if (options.anonymous) await connection();
  else token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const headers: Record<string, string> = { Accept: "application/json", ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: errorOf(0, path, UNREACHABLE_MESSAGE) };
  }
  const text = await response.text();
  const json = text ? JSON.parse(text) : null;
  if (response.ok) return { ok: true, data: json as T };
  const message = typeof json?.message === "string" ? json.message : `Máy chủ trả về lỗi ${response.status}`;
  return { ok: false, error: errorOf(response.status, path, message, json?.errors ?? undefined) };
}

function failRead(error: ApiErrorResponse): never {
  if (error.status === 401) redirect("/auth/signout?reason=expired");
  throw new Error(error.message);
}

export async function apiGet<T>(path: string, query?: Query, options: ReadOptions = {}): Promise<T> {
  const result = await apiCall<T>("GET", path, { query, ...options });
  if (!result.ok) failRead(result.error);
  return result.data;
}

export async function apiGetOrNull<T>(path: string, query?: Query, options: ReadOptions = {}): Promise<T | null> {
  const result = await apiCall<T>("GET", path, { query, ...options });
  if (result.ok) return result.data;
  if (result.error.status === 404) return null;
  failRead(result.error);
}

const PAGE_SIZE = 100;
const MAX_PAGES = 20;

export async function apiGetAll<T>(path: string, query?: Query, options: ReadOptions = {}): Promise<T[]> {
  const items: T[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await apiGet<PageResponse<T>>(path, { ...query, page, size: PAGE_SIZE }, options);
    items.push(...data.content);
    if (data.last || data.content.length === 0) break;
  }
  return items;
}
