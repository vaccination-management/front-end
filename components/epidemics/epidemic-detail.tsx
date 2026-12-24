"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteEpidemicAction } from "@/lib/api/staff-care-actions";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import type { ThongTinDichBenhResponse, VacXinResponse } from "@/lib/types";

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50";

function Info({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {children || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        </dd>
      </div>
    </div>
  );
}

interface EpidemicDetailProps {
  epidemic: ThongTinDichBenhResponse;
  vaccine: VacXinResponse | null;
  canManage: boolean;
}

export function EpidemicDetail({ epidemic, vaccine, canManage }: EpidemicDetailProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const closeDialog = useCallback(() => setConfirming(false), []);

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteEpidemicAction(epidemic);
    setDeleting(false);
    if (!result.ok) return;
    setConfirming(false);
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader title="Đã xóa thông tin dịch bệnh" backHref="/epidemics" backLabel="Quay lại danh sách dịch bệnh" />
        <Card title="Xóa thông tin dịch bệnh">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa thông tin"
              actions={
                <Link href="/epidemics" className={primaryActionClass}>
                  Về danh sách dịch bệnh
                </Link>
              }
            >
              <p>
                Đợt khảo sát <strong className="text-slate-900">{epidemic.loaiBenhDich}</strong> tại {epidemic.diaChi}{" "}
                không còn hiển thị trên trang chủ.
              </p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={epidemic.loaiBenhDich}
        description={`Mã DB-${epidemic.maDichBenh} · khảo sát ngày ${formatDate(epidemic.thoiDiemKhaoSat)}`}
        backHref="/epidemics"
        backLabel="Quay lại danh sách dịch bệnh"
        actions={
          canManage && (
            <>
              <Link href={`/epidemics/${epidemic.maDichBenh}/edit`} className={secondaryLinkClass}>
                <Icon name="pencil" className="size-4" />
                Sửa thông tin
              </Link>
              <button type="button" className={dangerButtonClass} onClick={() => setConfirming(true)}>
                <Icon name="trash" className="size-4" />
                Xóa
              </button>
            </>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Thông tin khảo sát" className="lg:col-span-2">
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <Info icon="mapPin" label="Khu vực">
              {epidemic.diaChi}
            </Info>
            <Info icon="calendar" label="Ngày khảo sát">
              <span className="tabular-nums">{formatDate(epidemic.thoiDiemKhaoSat)}</span>
            </Info>
            <Info icon="users" label="Số người bị nhiễm">
              {epidemic.soNguoiBiNhiem != null && (
                <span className="tabular-nums">{formatNumber(epidemic.soNguoiBiNhiem)} ca</span>
              )}
            </Info>
            <Info icon="activity" label="Đường lây nhiễm">
              {epidemic.duongLayNhiem}
            </Info>
            <div className="sm:col-span-2">
              <Info icon="alertTriangle" label="Tác hại sức khỏe">
                {epidemic.tacHaiSucKhoe && <span className="whitespace-pre-line font-normal">{epidemic.tacHaiSucKhoe}</span>}
              </Info>
            </div>
            <div className="sm:col-span-2">
              <Info icon="message" label="Ghi chú">
                {epidemic.ghiChu && <span className="whitespace-pre-line font-normal">{epidemic.ghiChu}</span>}
              </Info>
            </div>
          </dl>
        </Card>

        <Card title="Vắc xin phòng">
          {epidemic.maVacXinPhong != null ? (
            <div className="space-y-3 p-5 text-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon name="vial" className="size-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{epidemic.tenVacXinPhong}</p>
                  {vaccine?.phongTriBenh && <p className="text-xs text-slate-500">{vaccine.phongTriBenh}</p>}
                </div>
              </div>
              {vaccine ? (
                <dl className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Giá bán</dt>
                    <dd className="font-medium tabular-nums text-slate-900">{formatCurrency(vaccine.giaBan)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Tồn kho</dt>
                    <dd className="font-medium tabular-nums text-slate-900">
                      {formatNumber(vaccine.soLuongTon)} {vaccine.donViTinh?.toLowerCase() ?? "liều"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Độ tuổi tiêm</dt>
                    <dd className="text-right font-medium text-slate-900">{vaccine.doTuoiTiemChung ?? "—"}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-xs text-slate-500">Vắc xin này đã ngừng kinh doanh tại trung tâm.</p>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center px-5 py-8 text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Icon name="alertCircle" className="size-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900">Chưa có vắc xin phòng tại trung tâm</p>
              <p className="mt-1 text-xs text-slate-500">Tư vấn khách hàng các biện pháp phòng bệnh khác.</p>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Xóa thông tin dịch bệnh?"
        confirmLabel="Xóa thông tin"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Đợt khảo sát <strong>{epidemic.loaiBenhDich}</strong> tại {epidemic.diaChi} sẽ bị ẩn khỏi trang quản trị và
          trang chủ.
        </p>
      </ConfirmDialog>
    </div>
  );
}
