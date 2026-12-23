import type { ReactNode } from "react";
import { getCurrentAccount } from "@/lib/auth/session";
import { CUSTOMER_ROLE } from "@/lib/auth/routes";
import type { TaiKhoanChiTietResponse } from "@/lib/types";

export async function WithCustomer({
  children,
}: {
  children: (customer: TaiKhoanChiTietResponse | null) => ReactNode;
}) {
  const account = await getCurrentAccount();
  return children(account?.tenVaiTro === CUSTOMER_ROLE ? account : null);
}
