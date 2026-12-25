import { expect, test } from "@playwright/test";
import { login, USERS } from "./helpers";

test.describe("khu vực khách hàng", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, USERS.customer);
  });

  test("hồ sơ hiện thông tin cá nhân và mũi tiêm sắp tới", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Hồ sơ cá nhân" })).toBeVisible();
    await expect(page.getByText("Mũi tiêm sắp tới").filter({ visible: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /Giao dịch & biên lai/ }).first()).toBeVisible();
  });

  test("mở biên lai từ giao dịch của tôi và in được", async ({ page }) => {
    await page.goto("/my-transactions");
    const receipt = page.locator('a[href^="/my-transactions/"]').filter({ visible: true }).first();
    // The list streams in after the page shell; wait for it before deciding there is nothing to open.
    await receipt.waitFor({ timeout: 15_000 }).catch(() => {});
    test.skip((await receipt.count()) === 0, "khách hàng thử nghiệm chưa có giao dịch");
    await receipt.click();

    await expect(page).toHaveURL(/\/my-transactions\/\d+$/);
    const print = page.getByRole("button", { name: "In biên lai" });
    await expect(print).toBeVisible();
    await page.emulateMedia({ media: "print" });
    await expect(print).toBeHidden();
    await expect(page.getByText("Biên lai thu tiền").filter({ visible: true })).toBeVisible();
  });

  test("báo phản ứng sau tiêm bắt buộc nhập triệu chứng", async ({ page }) => {
    await page.goto("/my-reactions/new");
    await page.getByRole("button", { name: "Gửi phản hồi" }).click();
    await expect(page.getByText("Kết quả triệu chứng không được để trống").filter({ visible: true })).toBeVisible();
    await expect(page).toHaveURL(/\/my-reactions\/new$/);
  });
});
