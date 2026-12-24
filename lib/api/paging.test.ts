import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PageResponse } from "@/lib/types";
import { countBy, dateParam, getPage, idParam, oneOf, pageInfo, pageQuery, param } from "./paging";
import { apiGet } from "./server";

vi.mock("./server", () => ({ apiGet: vi.fn() }));
const mockedGet = vi.mocked(apiGet);

const page = <T>(content: T[], over: Partial<PageResponse<T>> = {}): PageResponse<T> => ({
  content,
  page: 0,
  size: 10,
  totalElements: content.length,
  totalPages: content.length ? 1 : 0,
  first: true,
  last: true,
  ...over,
});

beforeEach(() => mockedGet.mockReset());

describe("search param readers", () => {
  it("take the first value of repeated params", () => {
    expect(param({ keyword: ["a", "b"] }, "keyword")).toBe("a");
    expect(param({}, "keyword")).toBe("");
  });

  it("drop values in the wrong shape", () => {
    expect(dateParam({ tuNgay: "2026-12-01" }, "tuNgay")).toBe("2026-12-01");
    expect(dateParam({ tuNgay: "01/12/2026" }, "tuNgay")).toBe("");
    expect(idParam({ maVacXin: "12" }, "maVacXin")).toBe("12");
    expect(idParam({ maVacXin: "12abc" }, "maVacXin")).toBe("");
    expect(oneOf({ trangThai: "DA_TIEM" }, "trangThai", ["DA_TIEM", "DA_HUY"] as const)).toBe("DA_TIEM");
    expect(oneOf({ trangThai: "OTHER" }, "trangThai", ["DA_TIEM"] as const)).toBe("");
  });
});

describe("pageQuery", () => {
  it("converts the 1-based page in the URL to the backend's 0-based page", () => {
    expect(pageQuery({ page: "3", size: "20" })).toEqual({ page: 2, size: 20 });
  });

  it("falls back to page 1 and the default size for bad input", () => {
    expect(pageQuery({})).toEqual({ page: 0, size: 10 });
    expect(pageQuery({ page: "-4", size: "7" })).toEqual({ page: 0, size: 10 });
    expect(pageQuery({ page: "abc", size: "1000" })).toEqual({ page: 0, size: 10 });
  });
});

describe("getPage", () => {
  it("sends filters without blank values together with the page", async () => {
    mockedGet.mockResolvedValueOnce(page(["a"]));
    await getPage("/registrations", { page: "2" }, { keyword: "", maVacXin: "3" });
    expect(mockedGet).toHaveBeenCalledWith("/registrations", { keyword: undefined, maVacXin: "3", page: 1, size: 10 });
  });

  it("falls back to the last page when the requested one is past the end", async () => {
    mockedGet
      .mockResolvedValueOnce(page([], { page: 5, totalElements: 14, totalPages: 2 }))
      .mockResolvedValueOnce(page(["x"], { page: 1, totalElements: 14, totalPages: 2 }));
    const result = await getPage("/accounts", { page: "6" }, {});
    expect(mockedGet).toHaveBeenLastCalledWith("/accounts", { page: 1, size: 10 });
    expect(result.page).toBe(1);
  });

  it("does not refetch an empty result", async () => {
    mockedGet.mockResolvedValueOnce(page([]));
    await getPage("/accounts", { page: "3" }, {});
    expect(mockedGet).toHaveBeenCalledTimes(1);
  });
});

describe("countBy", () => {
  it("counts all rows and each value with one-row requests, ignoring the current value filter", async () => {
    mockedGet.mockImplementation(async (_path, query) => {
      const totals: Record<string, number> = { ALL: 9, CHO_GUI: 2, DA_GUI: 7 };
      return page([], { totalElements: totals[String(query?.trangThaiGui ?? "ALL")] });
    });
    const counts = await countBy("/reminders", { keyword: "an", trangThaiGui: "DA_GUI" }, "trangThaiGui", [
      "CHO_GUI",
      "DA_GUI",
    ]);
    expect(counts).toEqual({ ALL: 9, CHO_GUI: 2, DA_GUI: 7 });
    expect(mockedGet).toHaveBeenCalledWith("/reminders", { keyword: "an", trangThaiGui: undefined, page: 0, size: 1 });
  });
});

describe("pageInfo", () => {
  it("keeps every non-empty param except the page for building links", () => {
    const info = pageInfo(page([1, 2], { page: 1, size: 20, totalElements: 22, totalPages: 2 }), {
      page: "2",
      size: "20",
      keyword: "an",
      tuNgay: "",
    });
    expect(info).toEqual({ page: 1, size: 20, totalElements: 22, totalPages: 2, query: { size: "20", keyword: "an" } });
  });
});
