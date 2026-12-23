import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, primaryLinkClass, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { RecordDetail } from "@/components/medical/record-detail";
import { findMedicalRecord, medicalRecordParams } from "@/lib/medical-lookup";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Xem hồ sơ bệnh án",
};

export function generateStaticParams() {
  return medicalRecordParams();
}

export default async function MedicalRecordPage({ params }: PageProps<"/medical-records/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const data = findMedicalRecord(id);
  if (!data) notFound();
  const base = `/medical-records/${data.record.maHoSo}`;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={data.record.tenNguoiDung}
        description={`Hồ sơ bệnh án HS-${data.record.maHoSo} · ID bệnh nhân ${data.record.maNguoiDung}`}
        backHref="/medical-records"
        backLabel="Quay lại danh sách hồ sơ"
        actions={
          <>
            <Link href={`${base}/histories/new`} className={secondaryLinkClass}>
              <Icon name="syringe" className="size-4" />
              Ghi nhận mũi tiêm
            </Link>
            <Link href={`${base}/edit`} className={secondaryLinkClass}>
              <Icon name="pencil" className="size-4" />
              Cập nhật hồ sơ
            </Link>
            <Link href={`${base}/prescribe`} className={primaryLinkClass}>
              <Icon name="clipboardCheck" className="size-4" />
              Kê đơn
            </Link>
          </>
        }
      />
      <RecordDetail
        record={data.record}
        patient={data.patient}
        histories={data.histories}
        canDeleteHistory={account.tenVaiTro === "ADMIN"}
      />
    </div>
  );
}
