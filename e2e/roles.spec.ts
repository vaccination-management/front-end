import { expect, test } from "@playwright/test";
import { login, USERS } from "./helpers";

test.describe("phân quyền theo vai trò", () => {
  test("nhân viên kho chỉ thấy menu của mình và bị chặn khỏi trang quản trị tài khoản", async ({ page }) => {
    await login(page, USERS.warehouse);
    const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
    await expect(nav.getByRole("link", { name: "Kho & lô vắc xin" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Tài khoản & phân quyền" })).toHaveCount(0);

    await page.goto("/accounts");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("nhân viên tài chính vào được giao dịch nhà cung cấp, không vào được hồ sơ bệnh án", async ({ page }) => {
    await login(page, USERS.finance);
    await page.goto("/supplier-transactions");
    await expect(page.getByRole("heading", { level: 1, name: "Giao dịch nhà cung cấp" })).toBeVisible();
    await page.goto("/medical-records");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("khách hàng vào hồ sơ cá nhân và không vào được trang quản trị", async ({ page }) => {
    await login(page, USERS.customer);
    await expect(page).toHaveURL(/\/profile$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/profile$/);
  });
});
