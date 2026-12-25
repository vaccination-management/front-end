import { expect, type Page } from "@playwright/test";

/** Accounts from the seed data; override with env vars when testing another database. */
export const PASSWORD = process.env.E2E_PASSWORD ?? "123456";
export const USERS = {
  admin: process.env.E2E_ADMIN_USER ?? "admin",
  warehouse: process.env.E2E_WAREHOUSE_USER ?? "nv.minh",
  finance: process.env.E2E_FINANCE_USER ?? "nv.tuan",
  customer: process.env.E2E_CUSTOMER_USER ?? "binh.tran",
};

/** Signs in through the login form, optionally asking to come back to `next`. */
export async function login(page: Page, username: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  // Wait until React has hydrated the form; a click before that submits the bare HTML form and reloads /login.
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox", { name: "Tên đăng nhập" }).fill(username);
  await page.getByRole("textbox", { name: "Mật khẩu", exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

/** The "a – b / total label" line under a paged list, as numbers. */
export async function pageRange(page: Page, label: string) {
  const text = await page
    .getByText(new RegExp(String.raw`\d+\s*–\s*\d+\s*/\s*[\d.]+\s*${label}`))
    .filter({ visible: true })
    .first()
    .textContent();
  const [from, to, total] = (text ?? "").replace(/\./g, "").match(/\d+/g)!.map(Number);
  return { from, to, total };
}
