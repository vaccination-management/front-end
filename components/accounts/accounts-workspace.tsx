"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import type { AccountItem, RoleItem } from "@/lib/accounts";
import type { PageInfo } from "@/lib/api/paging";
import type { AccountFilters } from "@/lib/list-filters";
import type { TrangThaiTaiKhoan } from "@/lib/types";
import { useSyncedList } from "@/lib/use-url-filters";
import { AccountList } from "./account-list";
import { RoleList } from "./role-list";

type Tab = "accounts" | "roles";

interface AccountsWorkspaceProps {
  accounts: AccountItem[];
  info: PageInfo;
  counts: Record<TrangThaiTaiKhoan | "ALL", number>;
  filters: AccountFilters;
  totalAccounts: number;
  usageByRole: Record<number, number>;
  roles: RoleItem[];
  currentAccountId: number;
}

export function AccountsWorkspace({
  accounts: pageAccounts,
  info,
  counts,
  filters,
  totalAccounts,
  usageByRole,
  roles: initialRoles,
  currentAccountId,
}: AccountsWorkspaceProps) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("accounts");
  const [accounts, setAccounts] = useSyncedList(pageAccounts);
  const [roles, setRoles] = useSyncedList(initialRoles);
  const tabs: { id: Tab; label: string; icon: IconName; count: number }[] = [
    { id: "accounts", label: "Tài khoản", icon: "users", count: totalAccounts },
    { id: "roles", label: "Vai trò", icon: "keyRound", count: roles.length },
  ];

  function changeAccounts(next: AccountItem[]) {
    setAccounts(next);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon name={t.icon} className="size-4" />
              {t.label}
              <span className="tabular-nums opacity-80">{t.count}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel">
        {tab === "accounts" && (
          <AccountList
            accounts={accounts}
            info={info}
            counts={counts}
            filters={filters}
            roles={roles}
            onChange={changeAccounts}
            currentAccountId={currentAccountId}
          />
        )}
        {tab === "roles" && <RoleList roles={roles} usageByRole={usageByRole} onChange={setRoles} />}
      </div>
    </div>
  );
}
