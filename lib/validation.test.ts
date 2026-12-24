import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fieldRules, isoDateFromToday, PATTERNS, rules, validateForm, type Schema } from "./validation";

type Values = Record<string, string>;
const check = (rule: (value: unknown, values: Values) => string | undefined, value: unknown, values: Values = {}) =>
  rule(value, values);

describe("rules", () => {
  it("required rejects blank and whitespace-only values", () => {
    const rule = rules.required<Values>("bắt buộc");
    expect(check(rule, "")).toBe("bắt buộc");
    expect(check(rule, "   ")).toBe("bắt buộc");
    expect(check(rule, null)).toBe("bắt buộc");
    expect(check(rule, "a")).toBeUndefined();
  });

  it("pattern skips blank values so optional fields stay optional", () => {
    const rule = rules.pattern<Values>(PATTERNS.phone, "sai số");
    expect(check(rule, "")).toBeUndefined();
    expect(check(rule, "0912345678")).toBeUndefined();
    expect(check(rule, "912345678")).toBe("sai số");
    expect(check(rule, "09123456789")).toBe("sai số");
  });

  it("maxLength counts the trimmed text", () => {
    const rule = rules.maxLength<Values>(3, "dài");
    expect(check(rule, "abc")).toBeUndefined();
    expect(check(rule, " abc ")).toBeUndefined();
    expect(check(rule, "abcd")).toBe("dài");
  });

  it("positiveInteger accepts only whole numbers above zero", () => {
    const rule = rules.positiveInteger<Values>("số dương");
    expect(check(rule, "")).toBeUndefined();
    expect(check(rule, "5")).toBeUndefined();
    expect(check(rule, "0")).toBe("số dương");
    expect(check(rule, "-1")).toBe("số dương");
    expect(check(rule, "1.5")).toBe("số dương");
  });

  it("maxNumber reads its limit from the other values and names it in the message", () => {
    const rule = rules.maxNumber<Values>(
      (values) => Number(values.ton),
      (max) => `còn ${max}`,
    );
    expect(check(rule, "3", { ton: "5" })).toBeUndefined();
    expect(check(rule, "6", { ton: "5" })).toBe("còn 5");
  });

  it("matches and differs compare against another field", () => {
    expect(check(rules.matches<Values>("matKhau", "khác"), "abc", { matKhau: "abc" })).toBeUndefined();
    expect(check(rules.matches<Values>("matKhau", "khác"), "abd", { matKhau: "abc" })).toBe("khác");
    expect(check(rules.differs<Values>("matKhauCu", "trùng"), "abc", { matKhauCu: "abc" })).toBe("trùng");
  });

  it("after needs both dates and a strictly later value", () => {
    const rule = rules.after<Values>("tuNgay", "phải sau");
    expect(check(rule, "2026-12-10", { tuNgay: "2026-12-01" })).toBeUndefined();
    expect(check(rule, "2026-12-01", { tuNgay: "2026-12-01" })).toBe("phải sau");
    expect(check(rule, "2026-12-01", { tuNgay: "" })).toBeUndefined();
  });
});

describe("rules that depend on today", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 9, 30));
  });
  afterEach(() => vi.useRealTimers());

  it("isoDateFromToday counts days from the local date", () => {
    expect(isoDateFromToday()).toBe("2026-12-24");
    expect(isoDateFromToday(8)).toBe("2027-01-01");
    expect(isoDateFromToday(-24)).toBe("2026-11-30");
  });

  it("pastDate rejects today and later", () => {
    const rule = rules.pastDate<Values>("quá khứ");
    expect(check(rule, "2026-12-23")).toBeUndefined();
    expect(check(rule, "2026-12-24")).toBe("quá khứ");
  });

  it("notFutureDateTime accepts now and earlier", () => {
    const rule = rules.notFutureDateTime<Values>("tương lai");
    expect(check(rule, "2026-12-24T09:30")).toBeUndefined();
    expect(check(rule, "2026-12-24T09:31")).toBe("tương lai");
  });

  it("futureDateTime rejects now and earlier", () => {
    const rule = rules.futureDateTime<Values>("phải sau");
    expect(check(rule, "2026-12-24T09:31")).toBeUndefined();
    expect(check(rule, "2026-12-24T09:30")).toBe("phải sau");
  });
});

describe("validateForm", () => {
  it("reports the first failing rule of each field", () => {
    const schema: Schema<Values> = {
      email: fieldRules.email<Values>(),
      soDienThoai: fieldRules.phone<Values>(),
    };
    const errors = validateForm({ email: "", soDienThoai: "123" }, schema);
    expect(Object.keys(errors).sort()).toEqual(["email", "soDienThoai"]);
    expect(validateForm({ email: "a@b.vn", soDienThoai: "0912345678" }, schema)).toEqual({});
  });
});
