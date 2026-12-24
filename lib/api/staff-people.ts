import type { AccountItem, RoleItem } from "@/lib/accounts";
import type {
  HoSoBenhAnResponse,
  LichSuTiemKeDonResponse,
  NguoiDungResponse,
  NhanVienResponse,
  VaiTroResponse,
} from "@/lib/types";
import { apiGet, apiGetAll, apiGetOrNull } from "./server";

const isId = (id: string) => /^\d+$/.test(id);

export const getCustomers = async () =>
  (await apiGetAll<NguoiDungResponse>("/users")).sort((a, b) => b.maNguoiDung - a.maNguoiDung);

export const getCustomer = (id: string) =>
  isId(id) ? apiGetOrNull<NguoiDungResponse>(`/users/${id}`) : Promise.resolve(null);

export async function getCustomerRecordSummary(maNguoiDung: number, canReadRecords: boolean) {
  if (!canReadRecords) return { record: null, shotCount: 0 };
  const records = await apiGetAll<HoSoBenhAnResponse>("/medical-records", { maNguoiDung });
  const record = records.find((r) => r.maNguoiDung === maNguoiDung) ?? null;
  if (!record) return { record: null, shotCount: 0 };
  const shots = await apiGetAll<LichSuTiemKeDonResponse>(`/medical-records/${record.maHoSo}/histories`, {
    loaiBanGhi: "TIEM",
  });
  return { record, shotCount: shots.length };
}

export const getEmployees = () => apiGetAll<NhanVienResponse>("/employees");

export const getEmployee = (id: string) =>
  isId(id) ? apiGetOrNull<NhanVienResponse>(`/employees/${id}`) : Promise.resolve(null);

export const getRoles = () => apiGet<RoleItem[]>("/roles");

export const getAccounts = async () =>
  (await apiGetAll<AccountItem>("/accounts")).sort((a, b) => b.maTaiKhoan - a.maTaiKhoan);

export const getStaffRoles = async () =>
  ((await getRoles()) as unknown as VaiTroResponse[]).filter((r) => r.tenVaiTro !== "NGUOI_DUNG");
