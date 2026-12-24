import { NotFoundState } from "@/components/errors/not-found-state";

export default function DashboardNotFound() {
  return <NotFoundState homeHref="/dashboard" homeLabel="Về bảng điều khiển" />;
}
