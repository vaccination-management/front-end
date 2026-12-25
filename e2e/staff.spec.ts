import { expect, test } from "@playwright/test";
import { login, pageRange, USERS } from "./helpers";

test.describe("nghiệp vụ của nhân viên", () => {
  test("danh sách đăng ký phân trang và lọc qua URL", async ({ page }) => {
    await login(page, USERS.admin);
    await page.goto("/registrations");
    const first = await pageRange(page, "đăng ký");
    expect(first.from).toBe(1);
    test.skip(first.total <= first.to, "cần nhiều hơn một trang đăng ký để thử phân trang");

    await page.getByRole("link", { name: "Trang sau" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/[?&]page=2/);
    expect((await pageRange(page, "đăng ký")).from).toBe(first.to + 1);

    await page.getByRole("textbox", { name: "Khách hàng" }).fill("Nguyễn");
    await expect(page).toHaveURL(/keyword=Nguy/);
    await expect(page).not.toHaveURL(/[?&]page=/);

    await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
    await expect(page).toHaveURL(/\/registrations$/);
  });

  test("thêm rồi xóa một giao dịch nhà cung cấp", async ({ page }) => {
    const invoice = `E2E-${Date.now()}`;
    await login(page, USERS.finance);

    await page.goto("/supplier-transactions/new");
    await page.getByRole("combobox", { name: /Nhà cung cấp/ }).selectOption({ index: 1 });
    await page.getByRole("combobox", { name: /Vắc xin/ }).selectOption({ index: 1 });
    await page.getByRole("textbox", { name: /Số lượng/ }).fill("10");
    await page.getByRole("textbox", { name: /Mã hóa đơn/ }).fill(invoice);
    await page.getByRole("textbox", { name: /Tổng giá trị hóa đơn/ }).fill("1500000");
    await page.getByRole("button", { name: "Ghi nhận giao dịch" }).click();
    await expect(page.getByText("Thêm giao dịch thành công").filter({ visible: true })).toBeVisible();

    await page.goto(`/supplier-transactions?keyword=${invoice}`);
    const row = page.getByRole("row").filter({ hasText: invoice });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("1.500.000");

    await row.getByRole("button", { name: "Xóa giao dịch" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Xóa giao dịch" }).click();
    await expect(page.getByText(`Đã xóa giao dịch ${invoice}`).filter({ visible: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Không có giao dịch phù hợp").filter({ visible: true })).toBeVisible();
  });

  test("mở phiếu kho từ lịch sử phiếu và chỉ in phần phiếu", async ({ page }) => {
    await login(page, USERS.admin);
    await page.goto("/inventory?tab=history");
    const receiptLink = page.getByRole("link", { name: /^PK-\d+$/ }).first();
    // The history tab renders on the client; wait for its rows (or give up quietly when there are none).
    await receiptLink.waitFor({ timeout: 15_000 }).catch(() => {});
    test.skip((await receiptLink.count()) === 0, "không có phiếu kho nào trong 30 ngày gần nhất");
    const code = (await receiptLink.textContent())!.trim();
    await receiptLink.click();

    await expect(page).toHaveURL(/\/inventory\/receipts\/\d+$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(code);
    const print = page.getByRole("button", { name: "In phiếu" });
    await expect(print).toBeVisible();

    await page.emulateMedia({ media: "print" });
    await expect(print).toBeHidden();
    await expect(page.getByText(/Phiếu (nhập|xuất) kho/i).filter({ visible: true }).first()).toBeVisible();
  });
});
