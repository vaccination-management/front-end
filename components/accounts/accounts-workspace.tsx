"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import type { AccountItem, RoleItem } from "@/lib/accounts";
import { AccountList } from "./account-list";
import { RoleList } from "./role-list";

type Tab = "accounts" | "roles";

interface AccountsWorkspaceProps {
  accounts: AccountItem[];
  roles: RoleItem[];
  currentAccountId: number;
}

export function AccountsWorkspace({ accounts: initialAccounts, roles: initialRoles, currentAccountId }: AccountsWorkspaceProps) {
  const [tab, setTab] = useState<Tab>("accounts");
  const [accounts, setAccounts] = useState(initialAccounts);
  const [roles, setRoles] = useState(initialRoles);
  const tabs: { id: Tab; label: string; icon: IconName; count: number }[] = [
    { id: "accounts", label: "Tài khoản", icon: "users", count: accounts.length },
    { id: "roles", label: "Vai trò", icon: "keyRound", count: roles.length },
  ];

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
        {tab === "accounts" && <AccountList accounts={accounts} roles={roles} onChange={setAccounts} currentAccountId={currentAccountId} />}
        {tab === "roles" && <RoleList roles={roles} accounts={accounts} onChange={setRoles} />}
      </div>
    </div>
  );
}
