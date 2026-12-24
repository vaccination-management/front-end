import { NotFoundState } from "@/components/errors/not-found-state";

export default function PublicNotFound() {
  return (
    <NotFoundState homeHref="/" homeLabel="Về trang chủ" secondary={{ href: "/vaccines", label: "Xem danh mục vắc xin" }} />
  );
}
