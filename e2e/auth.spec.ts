import { expect, test } from "@playwright/test";
import { login, USERS } from "./helpers";

test.describe("đăng nhập và đăng xuất", () => {
  test("sai mật khẩu thì báo lỗi và ở lại trang đăng nhập", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.getByRole("textbox", { name: "Tên đăng nhập" }).fill(USERS.admin);
    await page.getByRole("textbox", { name: "Mật khẩu", exact: true }).fill("sai-mat-khau-e2e");
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Tên đăng nhập hoặc mật khẩu không đúng" })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("bỏ trống thì báo lỗi ngay trên form", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page.getByText("Tên đăng nhập không được để trống").filter({ visible: true })).toBeVisible();
  });

  test("nhân viên đăng nhập vào bảng điều khiển rồi đăng xuất", async ({ page, context }) => {
    await login(page, USERS.admin);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const cookies = await context.cookies();
    const access = cookies.find((c) => c.name === "vm_at");
    expect(access?.httpOnly, "token không được để JavaScript đọc").toBe(true);

    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("đăng nhập xong quay lại đúng trang đang mở", async ({ page }) => {
    await login(page, USERS.admin, "/registrations?page=2");
    await expect(page).toHaveURL(/\/registrations\?page=2$/);
  });
});
