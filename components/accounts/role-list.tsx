"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  FormAlert,
  FormSuccess,
  secondaryButtonClass,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import {
  ACCOUNT_MESSAGES,
  isSystemRole,
  mockDeleteRole,
  mockSaveRole,
  ROLE_LIMITS,
  roleBadge,
  roleLabel,
  roleRules,
  type AccountItem,
  type RoleItem,
} from "@/lib/accounts";
import { formatNumber } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import type { Schema } from "@/lib/validation";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface RoleValues {
  tenVaiTro: string;
  moTa: string;
}

const schema: Schema<RoleValues> = { tenVaiTro: roleRules.name(), moTa: roleRules.description() };

interface RoleFormProps {
  role: RoleItem | null;
  roles: RoleItem[];
  onSaved: (role: RoleItem) => void;
  onCancel: () => void;
}

function RoleForm({ role, roles, onSaved, onCancel }: RoleFormProps) {
  const system = role !== null && isSystemRole(role.tenVaiTro);
  const form = useForm<RoleValues>({
    initialValues: { tenVaiTro: role?.tenVaiTro ?? "", moTa: role?.moTa ?? "" },
    schema,
    idPrefix: "vai-tro-",
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await mockSaveRole(
      { tenVaiTro: values.tenVaiTro.trim(), moTa: values.moTa.trim() || null },
      role,
      roles,
    );
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message === ACCOUNT_MESSAGES.roleNameTaken) form.setFieldError("tenVaiTro", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    onSaved(result.data);
  }

  return (
    <Card
      title={role ? `Sửa vai trò ${role.tenVaiTro}` : "Thêm vai trò"}
      description="Quyền truy cập từng chức năng được cấu hình theo tên vai trò ở hệ thống."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
        <FormAlert message={form.formError} />
        <div className="max-w-md">
          <TextField
            id={form.fieldId("tenVaiTro")}
            label="Tên vai trò"
            required
            icon="keyRound"
            maxLength={ROLE_LIMITS.name}
            placeholder="vd: NV_LE_TAN"
            value={values.tenVaiTro}
            disabled={system}
            onChange={(e) => setField("tenVaiTro", e.target.value.toUpperCase())}
            error={errors.tenVaiTro}
            hint={system ? "Không thể đổi tên vai trò hệ thống" : "Chữ in hoa không dấu, số và dấu gạch dưới"}
          />
        </div>
        <TextAreaField
          id={form.fieldId("moTa")}
          label="Mô tả"
          rows={2}
          maxChars={ROLE_LIMITS.description}
          maxLength={ROLE_LIMITS.description}
          placeholder="Công việc chính của vai trò"
          value={values.moTa}
          onChange={(e) => setField("moTa", e.target.value)}
          error={errors.moTa}
        />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className={secondaryButtonClass} onClick={onCancel}>
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại
          </button>
          <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
            {role ? "Lưu thay đổi" : "Thêm vai trò"}
          </SubmitButton>
        </div>
      </form>
    </Card>
  );
}

interface RoleListProps {
  roles: RoleItem[];
  accounts: AccountItem[];
  onChange: (roles: RoleItem[]) => void;
}

export function RoleList({ roles, accounts, onChange }: RoleListProps) {
  const [editing, setEditing] = useState<RoleItem | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RoleItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const usage = (id: number) => accounts.filter((a) => a.maVaiTro === id).length;
  const closeDialog = useCallback(() => {
    setPendingDelete(null);
    setDeleteError(null);
  }, []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await mockDeleteRole(pendingDelete, accounts);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    onChange(roles.filter((r) => r.maVaiTro !== pendingDelete.maVaiTro));
    setNotice(`Đã xóa vai trò ${pendingDelete.tenVaiTro}.`);
    setPendingDelete(null);
  }

  if (editing) {
    return (
      <RoleForm
        key={editing === "new" ? "new" : editing.maVaiTro}
        role={editing === "new" ? null : editing}
        roles={roles}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          const exists = roles.some((r) => r.maVaiTro === saved.maVaiTro);
          onChange(exists ? roles.map((r) => (r.maVaiTro === saved.maVaiTro ? saved : r)) : [...roles, saved]);
          setNotice(exists ? `Đã cập nhật vai trò ${saved.tenVaiTro}.` : `Đã thêm vai trò ${saved.tenVaiTro}.`);
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          <strong className="text-slate-900">{roles.length}</strong> vai trò · vai trò hệ thống không đổi tên hay xóa được
        </p>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          onClick={() => {
            setNotice(null);
            setEditing("new");
          }}
        >
          <Icon name="plus" className="size-4" />
          Thêm vai trò
        </button>
      </div>

      <FormSuccess message={notice} />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {roles.map((r) => {
          const system = isSystemRole(r.tenVaiTro);
          const count = usage(r.maVaiTro);
          return (
            <li key={r.maVaiTro} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleBadge(r.tenVaiTro)}`}
                  >
                    {roleLabel(r.tenVaiTro)}
                  </span>
                  <p className="mt-2 font-mono text-sm font-semibold text-slate-900">{r.tenVaiTro}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className={iconButton}
                    title="Sửa vai trò"
                    onClick={() => {
                      setNotice(null);
                      setEditing(r);
                    }}
                  >
                    <Icon name="pencil" className="size-4.5" />
                    <span className="sr-only">Sửa vai trò</span>
                  </button>
                  <button
                    type="button"
                    className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                    disabled={system}
                    title={system ? ACCOUNT_MESSAGES.systemRoleDelete(r.tenVaiTro) : "Xóa vai trò"}
                    onClick={() => {
                      setNotice(null);
                      setPendingDelete(r);
                    }}
                  >
                    <Icon name="trash" className="size-4.5" />
                    <span className="sr-only">Xóa vai trò</span>
                  </button>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm text-slate-600">{r.moTa ?? "Chưa có mô tả"}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{system ? "Vai trò hệ thống" : "Vai trò tự tạo"}</span>
                <span className="tabular-nums">{formatNumber(count)} tài khoản</span>
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa vai trò?"
        confirmLabel="Xóa vai trò"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Vai trò <strong>{pendingDelete?.tenVaiTro}</strong> sẽ bị xóa. Chỉ xóa được vai trò chưa gán cho tài khoản nào.
        </p>
      </ConfirmDialog>
    </div>
  );
}
