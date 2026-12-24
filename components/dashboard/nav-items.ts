import type { IconName } from "@/components/icon";
import type { VaiTro } from "@/lib/types";

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  roles: VaiTro[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

const ALL_STAFF: VaiTro[] = ["ADMIN", "NV_Y_TE", "NV_KHO", "NV_TAI_CHINH", "NV_HO_TRO"];

export const navGroups: NavGroup[] = [
  {
    title: "Tổng quan",
    items: [{ label: "Bảng điều khiển", href: "/dashboard", icon: "dashboard", roles: ALL_STAFF }],
  },
  {
    title: "Nghiệp vụ tiêm chủng",
    items: [
      { label: "Lịch tiêm chủng", href: "/schedules", icon: "calendar", roles: ["ADMIN", "NV_Y_TE", "NV_HO_TRO"] },
      { label: "Đăng ký tiêm", href: "/registrations", icon: "clipboardCheck", roles: ["ADMIN", "NV_Y_TE", "NV_HO_TRO"] },
      { label: "Hồ sơ bệnh án", href: "/medical-records", icon: "fileHeart", roles: ["ADMIN", "NV_Y_TE"] },
      { label: "Nhắc lịch tiêm", href: "/reminders", icon: "bell", roles: ["ADMIN", "NV_Y_TE", "NV_HO_TRO"] },
    ],
  },
  {
    title: "Vắc xin & kho",
    items: [
      { label: "Danh mục vắc xin", href: "/dashboard/vaccines", icon: "vial", roles: ALL_STAFF },
      { label: "Kho & lô vắc xin", href: "/inventory", icon: "package", roles: ["ADMIN", "NV_KHO", "NV_TAI_CHINH"] },
      { label: "Nhà cung cấp", href: "/suppliers", icon: "truck", roles: ["ADMIN", "NV_KHO", "NV_TAI_CHINH"] },
    ],
  },
  {
    title: "Tài chính & báo cáo",
    items: [
      { label: "Giao dịch khách hàng", href: "/customer-transactions", icon: "receipt", roles: ["ADMIN", "NV_TAI_CHINH"] },
      { label: "Giao dịch nhà cung cấp", href: "/supplier-transactions", icon: "wallet", roles: ["ADMIN", "NV_TAI_CHINH"] },
      { label: "Thống kê báo cáo", href: "/statistics", icon: "chart", roles: ["ADMIN", "NV_Y_TE", "NV_KHO", "NV_TAI_CHINH"] },
    ],
  },
  {
    title: "Chăm sóc khách hàng",
    items: [
      { label: "Khách hàng", href: "/customers", icon: "users", roles: ["ADMIN", "NV_Y_TE", "NV_HO_TRO"] },
      { label: "Tư vấn – Hỏi đáp", href: "/consultations", icon: "message", roles: ["ADMIN", "NV_HO_TRO", "NV_Y_TE"] },
      { label: "Phản hồi", href: "/feedback", icon: "messageHeart", roles: ["ADMIN", "NV_Y_TE", "NV_HO_TRO"] },
      { label: "Thông tin dịch bệnh", href: "/epidemics", icon: "virus", roles: ALL_STAFF },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { label: "Nhân viên", href: "/employees", icon: "stethoscope", roles: ["ADMIN"] },
      { label: "Tài khoản & phân quyền", href: "/accounts", icon: "keyRound", roles: ["ADMIN"] },
    ],
  },
];

export function getNavGroupsForRole(role: VaiTro): NavGroup[] {
  return navGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => item.roles.includes(role)) }))
    .filter((group) => group.items.length > 0);
}
