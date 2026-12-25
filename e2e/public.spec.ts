import { expect, test } from "@playwright/test";

test.describe("trang công khai", () => {
  test("trang chủ hiện giới thiệu và lịch tiêm sắp tới", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tiêm chủng an toàn");
    await expect(page.getByRole("link", { name: /Đăng ký tiêm ngay/ })).toBeVisible();
  });

  test("danh mục vắc xin liệt kê vắc xin và mở được trang chi tiết", async ({ page }) => {
    await page.goto("/vaccines");
    await expect(page.getByRole("heading", { level: 1, name: "Danh mục vắc xin" })).toBeVisible();
    // Each card's title links to the vaccine's page.
    const first = page.getByRole("heading", { level: 3 }).getByRole("link").first();
    const name = (await first.textContent())!.trim();
    await first.click();
    await expect(page).toHaveURL(/\/vaccines\/\d+/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
  });

  test("trang cần đăng nhập chuyển về đăng nhập kèm đường dẫn quay lại", async ({ page }) => {
    await page.goto("/registrations?page=2");
    await expect(page).toHaveURL(/\/login\?next=%2Fregistrations%3Fpage%3D2/);
  });
});
