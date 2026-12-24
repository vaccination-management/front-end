import type { PageResponse } from "@/lib/types";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/list-filters";
import { apiGet } from "./server";

export type SearchParams = Record<string, string | string[] | undefined>;

export function param(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function dateParam(params: SearchParams, key: string): string {
  const value = param(params, key);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

export function idParam(params: SearchParams, key: string): string {
  const value = param(params, key);
  return /^\d+$/.test(value) ? value : "";
}

export function oneOf<T extends string>(params: SearchParams, key: string, values: readonly T[]): T | "" {
  const value = param(params, key);
  return (values as readonly string[]).includes(value) ? (value as T) : "";
}

export function pageQuery(params: SearchParams) {
  const page = Math.max(1, Number.parseInt(param(params, "page"), 10) || 1);
  const size = Number.parseInt(param(params, "size"), 10);
  return { page: page - 1, size: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE };
}

type Query = Record<string, string | number | boolean | null | undefined>;

const blankToUndefined = (query: Query): Query =>
  Object.fromEntries(Object.entries(query).map(([k, v]) => [k, v === "" ? undefined : v]));

/** Fetches the requested page; a page past the end (stale link, filters narrowed) falls back to the last page. */
export async function getPage<T>(path: string, params: SearchParams, filters: Query): Promise<PageResponse<T>> {
  const query = { ...blankToUndefined(filters), ...pageQuery(params) };
  const result = await apiGet<PageResponse<T>>(path, query);
  if (result.content.length > 0 || result.totalPages === 0 || query.page < result.totalPages) return result;
  return apiGet<PageResponse<T>>(path, { ...query, page: result.totalPages - 1 });
}

export async function countBy<V extends string>(
  path: string,
  filters: Query,
  key: string,
  values: readonly V[],
): Promise<Record<V | "ALL", number>> {
  const base = blankToUndefined({ ...filters, [key]: undefined });
  const totals = await Promise.all(
    [undefined, ...values].map((v) =>
      apiGet<PageResponse<unknown>>(path, { ...base, [key]: v, page: 0, size: 1 }).then((p) => p.totalElements),
    ),
  );
  const result = { ALL: totals[0] } as Record<V | "ALL", number>;
  values.forEach((v, i) => (result[v] = totals[i + 1]));
  return result;
}

export interface PageInfo {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  query: Record<string, string>;
}

export function pageInfo<T>(page: PageResponse<T>, params: SearchParams): PageInfo {
  const query: Record<string, string> = {};
  for (const key of Object.keys(params)) {
    const value = param(params, key);
    if (key !== "page" && value) query[key] = value;
  }
  return { page: page.page, size: page.size, totalElements: page.totalElements, totalPages: page.totalPages, query };
}
