import { describe, expect, it } from "vitest";
import { formatAge, formatCurrency, formatDate, formatDateTime, formatNumber, formatTime } from "./format";

describe("number formats", () => {
  it("uses Vietnamese thousands separators", () => {
    expect(formatNumber(1234567)).toBe("1.234.567");
    expect(formatCurrency(356000)).toBe("356.000 ₫");
  });

  it("shows a dash for a missing amount", () => {
    expect(formatCurrency(null)).toBe("—");
    expect(formatCurrency(undefined)).toBe("—");
  });
});

describe("date formats", () => {
  it("formats backend local date-times without shifting the time zone", () => {
    expect(formatDate("2026-12-24")).toBe("24/12/2026");
    expect(formatTime("2026-12-24T07:05:00")).toBe("07:05");
    expect(formatDateTime("2026-12-24T23:59:59")).toBe("23:59 · 24/12/2026");
  });

  it("shows a dash for missing dates", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDateTime(undefined)).toBe("—");
  });
});

describe("formatAge", () => {
  it("uses months below two years and years after", () => {
    expect(formatAge("2026-06-24", "2026-12-24")).toBe("6 tháng tuổi");
    expect(formatAge("2024-12-25", "2026-12-24")).toBe("23 tháng tuổi");
    expect(formatAge("2024-12-24", "2026-12-24")).toBe("2 tuổi");
    expect(formatAge("1998-07-25", "2026-12-24")).toBe("28 tuổi");
  });

  it("does not count a month until its day has come", () => {
    expect(formatAge("2026-11-25", "2026-12-24")).toBe("0 tháng tuổi");
  });

  it("shows a dash for unknown or future birth dates", () => {
    expect(formatAge(null, "2026-12-24")).toBe("—");
    expect(formatAge("2027-01-01", "2026-12-24")).toBe("—");
  });
});
