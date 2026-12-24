import { describe, expect, it } from "vitest";
import { canOpen, destinationAfterLogin, homeFor, loginPath, safeNextPath, staffRolesFor } from "./routes";

describe("canOpen", () => {
  it("keeps customer pages for customers only", () => {
    expect(canOpen("NGUOI_DUNG", "/profile")).toBe(true);
    expect(canOpen("NGUOI_DUNG", "/my-transactions/24")).toBe(true);
    expect(canOpen("ADMIN", "/profile")).toBe(false);
  });

  it("keeps staff pages away from customers", () => {
    expect(canOpen("NGUOI_DUNG", "/dashboard")).toBe(false);
    expect(canOpen("NGUOI_DUNG", "/registrations")).toBe(false);
  });

  it("applies the menu roles to a page and everything below it", () => {
    expect(canOpen("NV_TAI_CHINH", "/supplier-transactions")).toBe(true);
    expect(canOpen("NV_TAI_CHINH", "/supplier-transactions/5/edit")).toBe(true);
    expect(canOpen("NV_KHO", "/supplier-transactions")).toBe(false);
    expect(canOpen("NV_HO_TRO", "/medical-records/new")).toBe(false);
    expect(canOpen("NV_Y_TE", "/medical-records/new")).toBe(true);
    expect(canOpen("NV_Y_TE", "/accounts")).toBe(false);
  });

  it("does not treat a longer path with the same prefix as a child page", () => {
    // "/customers" belongs to the care staff; "/customer-transactions" to finance.
    expect(canOpen("NV_TAI_CHINH", "/customer-transactions")).toBe(true);
    expect(canOpen("NV_TAI_CHINH", "/customers")).toBe(false);
  });

  it("uses the most specific menu entry", () => {
    // "/dashboard/vaccines" is open to every staff role even though deeper than "/dashboard".
    expect(staffRolesFor("/dashboard/vaccines")).toContain("NV_KHO");
    expect(canOpen("NV_KHO", "/dashboard/vaccines/3")).toBe(true);
  });

  it("lets every staff role open their own profile", () => {
    expect(staffRolesFor("/dashboard/profile")).toBeNull();
    expect(canOpen("NV_KHO", "/dashboard/profile")).toBe(true);
  });

  it("blocks signed-in users from guest-only pages and allows public ones", () => {
    expect(canOpen("ADMIN", "/login")).toBe(false);
    expect(canOpen("NGUOI_DUNG", "/register")).toBe(false);
    expect(canOpen("NGUOI_DUNG", "/vaccines")).toBe(true);
    expect(canOpen("ADMIN", "/")).toBe(true);
  });
});

describe("login redirects", () => {
  it("sends each role to its home", () => {
    expect(homeFor("NGUOI_DUNG")).toBe("/profile");
    expect(homeFor("NV_KHO")).toBe("/dashboard");
  });

  it("rejects next paths that leave the site", () => {
    expect(safeNextPath("/registrations?page=2")).toBe("/registrations?page=2");
    expect(safeNextPath("//evil.example")).toBeNull();
    expect(safeNextPath("/\\evil.example")).toBeNull();
    expect(safeNextPath("https://evil.example")).toBeNull();
    expect(safeNextPath(null)).toBeNull();
  });

  it("only follows next when the role may open it", () => {
    expect(destinationAfterLogin("NV_Y_TE", "/medical-records?keyword=a")).toBe("/medical-records?keyword=a");
    expect(destinationAfterLogin("NV_KHO", "/medical-records")).toBe("/dashboard");
    expect(destinationAfterLogin("NGUOI_DUNG", "/dashboard")).toBe("/profile");
    expect(destinationAfterLogin("ADMIN", undefined)).toBe("/dashboard");
  });

  it("builds the login URL with the page to return to", () => {
    expect(loginPath("/")).toBe("/login");
    expect(loginPath("/reminders?page=2")).toBe("/login?next=%2Freminders%3Fpage%3D2");
    expect(loginPath("/profile", "expired")).toBe("/login?next=%2Fprofile&reason=expired");
  });
});
