import { LIMITS } from "@/lib/validation";

function measurePassword(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (password.length < LIMITS.passwordMin)
    return { level: 1, label: "Quá ngắn", bar: "bg-rose-500", text: "text-rose-600" };
  if (score <= 1) return { level: 1, label: "Yếu", bar: "bg-rose-500", text: "text-rose-600" };
  if (score === 2) return { level: 2, label: "Trung bình", bar: "bg-amber-500", text: "text-amber-700" };
  if (score === 3) return { level: 3, label: "Khá", bar: "bg-teal-500", text: "text-teal-700" };
  return { level: 4, label: "Mạnh", bar: "bg-emerald-600", text: "text-emerald-700" };
}

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const strength = measurePassword(password);
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1 flex-1 rounded-full ${step <= strength.level ? strength.bar : "bg-slate-200"}`}
          />
        ))}
      </div>
      <p className={`mt-1 text-xs ${strength.text}`}>Độ mạnh mật khẩu: {strength.label}</p>
    </div>
  );
}
