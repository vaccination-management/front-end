import { describe, expect, it } from "vitest";
import { SUPPLIER_TRANSACTION_MESSAGES as M, supplierTransactionRules } from "./suppliers";
import { validateForm } from "./validation";

describe("supplierTransactionRules.total", () => {
  const check = (gia: string) => validateForm({ gia }, { gia: supplierTransactionRules.total() }).gia;

  it("accepts a whole number of up to 16 digits", () => {
    expect(check("1500000")).toBeUndefined();
    expect(check("0")).toBeUndefined();
    expect(check("9".repeat(16))).toBeUndefined();
  });

  it("rejects blanks, non-digits and too many digits", () => {
    expect(check("")).toBe(M.totalRequired);
    expect(check("15a")).toBe(M.totalInvalid);
    expect(check("1.5")).toBe(M.totalInvalid);
    expect(check("9".repeat(17))).toBe(M.totalInvalid);
  });
});
