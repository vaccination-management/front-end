import { NotFoundState } from "@/components/errors/not-found-state";

export default function CustomerNotFound() {
  return <NotFoundState homeHref="/profile" homeLabel="Về hồ sơ của tôi" secondary={{ href: "/", label: "Về trang chủ" }} />;
}
