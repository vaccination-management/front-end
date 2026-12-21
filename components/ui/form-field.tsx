import type {
  ChangeEventHandler,
  InputEvent as ReactInputEvent,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { Icon, type IconName } from "@/components/icon";

const NUMERIC_INPUT_MODES = new Set(["numeric", "decimal", "tel"]);
const NUMERIC_TYPES = new Set(["number", "tel"]);

export function isNumericInput(type?: string, inputMode?: string) {
  return (!!type && NUMERIC_TYPES.has(type)) || (!!inputMode && NUMERIC_INPUT_MODES.has(inputMode));
}

export function inputClassName(hasError: boolean, extra = "") {
  return `w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
      : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
  } ${extra}`;
}

function describedBy(id: string, error?: string, hint?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: ReactNode;
  labelAction?: ReactNode;
  counter?: ReactNode;
  children: ReactNode;
}

export function FieldShell({ id, label, required, error, hint, labelAction, counter, children }: FieldShellProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
          {required && (
            <span className="ml-0.5 text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {labelAction}
      </div>
      {children}
      {(error || hint || counter) && (
        <div className="mt-1.5 flex justify-between gap-4 text-xs">
          {error ? (
            <p id={`${id}-error`} className="text-rose-600">
              {error}
            </p>
          ) : (
            <p id={`${id}-hint`} className="text-slate-500">
              {hint}
            </p>
          )}
          {counter && <span className="shrink-0 tabular-nums text-slate-400">{counter}</span>}
        </div>
      )}
    </div>
  );
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  icon?: IconName;
  error?: string;
  hint?: ReactNode;
  labelAction?: ReactNode;
  trailing?: ReactNode;
  digitsOnly?: boolean;
  fieldWidth?: FieldWidth;
}

export type FieldWidth = "sm" | "md" | "full";

export function FieldRow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-wrap items-start gap-x-6 gap-y-4 ${className}`}>{children}</div>;
}

export const compactFieldClass = "w-full sm:w-52";

const FIELD_WIDTHS: Record<FieldWidth, string> = {
  sm: "w-full max-w-52",
  md: "w-full max-w-80",
  full: "w-full",
};

const NON_DIGIT = /\D/g;

function blockNonDigitInput(event: ReactInputEvent<HTMLInputElement>) {
  const data = event.nativeEvent.data;
  if (data && /\D/.test(data)) event.preventDefault();
}

export function TextField({
  id,
  label,
  icon,
  error,
  hint,
  labelAction,
  trailing,
  required,
  digitsOnly = false,
  fieldWidth,
  className = "",
  onChange,
  ...inputProps
}: TextFieldProps) {
  const numeric = digitsOnly || isNumericInput(inputProps.type, inputProps.inputMode);
  const width = fieldWidth ?? (digitsOnly || inputProps.type === "date" ? "sm" : "full");
  const handleChange: ChangeEventHandler<HTMLInputElement> | undefined =
    digitsOnly && onChange
      ? (event) => {
          const digits = event.target.value.replace(NON_DIGIT, "");
          if (digits !== event.target.value) event.target.value = digits;
          onChange(event);
        }
      : onChange;
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint} labelAction={labelAction}>
      <div className={`relative ${FIELD_WIDTHS[width]}`}>
        {icon && (
          <Icon
            name={icon}
            className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400"
          />
        )}
        <input
          id={id}
          name={id}
          aria-required={required || undefined}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          className={inputClassName(
            !!error,
            `h-11 ${icon ? "pl-10" : ""} ${trailing ? "pr-11" : ""} ${numeric ? "text-right tabular-nums" : ""} ${className}`,
          )}
          inputMode={digitsOnly ? "numeric" : undefined}
          pattern={digitsOnly ? "[0-9]*" : undefined}
          onBeforeInput={digitsOnly ? blockNonDigitInput : undefined}
          onChange={handleChange}
          {...inputProps}
        />
        {trailing && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  id: string;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  icon?: IconName;
  error?: string;
  hint?: ReactNode;
  fieldWidth?: FieldWidth;
}

export function SelectField({
  id,
  label,
  options,
  placeholder,
  icon,
  error,
  hint,
  required,
  fieldWidth = "full",
  className = "",
  ...selectProps
}: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <div className={`relative ${FIELD_WIDTHS[fieldWidth]}`}>
        {icon && (
          <Icon
            name={icon}
            className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400"
          />
        )}
        <select
          id={id}
          name={id}
          aria-required={required || undefined}
          aria-invalid={!!error}
          aria-describedby={describedBy(id, error, hint)}
          className={inputClassName(
            !!error,
            `h-11 appearance-none pr-10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${icon ? "pl-10" : ""} ${className}`,
          )}
          {...selectProps}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronRight"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-slate-400"
        />
      </div>
    </FieldShell>
  );
}

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  maxChars?: number;
}

export function TextAreaField({
  id,
  label,
  error,
  hint,
  maxChars,
  required,
  className = "",
  value,
  ...textareaProps
}: TextAreaFieldProps) {
  const length = typeof value === "string" ? value.length : 0;
  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      counter={maxChars ? `${length}/${maxChars}` : undefined}
    >
      <textarea
        id={id}
        name={id}
        value={value}
        aria-required={required || undefined}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        className={inputClassName(!!error, `resize-y py-2.5 ${className}`)}
        {...textareaProps}
      />
    </FieldShell>
  );
}

interface CheckboxFieldProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  children: ReactNode;
}

export function CheckboxField({ id, checked, onChange, error, children }: CheckboxFieldProps) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-teal-700"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

interface RadioGroupFieldProps<V extends string> {
  id: string;
  label: string;
  options: { value: V; label: string }[];
  value: V | "";
  onChange: (value: V) => void;
  required?: boolean;
  error?: string;
}

export function RadioGroupField<V extends string>({
  id,
  label,
  options,
  value,
  onChange,
  required,
  error,
}: RadioGroupFieldProps<V>) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </legend>
      <div className="flex h-11 flex-wrap items-center gap-x-6 gap-y-2">
        {options.map((option, index) => (
          <label key={option.value} className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              id={index === 0 ? id : undefined}
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="size-4.5 cursor-pointer accent-teal-700"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function FormSuccess({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
    >
      <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function SubmitButton({
  loading,
  loadingText,
  fullWidth = true,
  children,
}: {
  loading: boolean;
  loadingText: string;
  fullWidth?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-70 ${fullWidth ? "w-full" : ""}`}
    >
      {loading ? (
        <>
          <Icon name="loader" className="size-4.5 animate-spin" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export const secondaryButtonClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

export function ResetFiltersButton({ onClick, disabled = false }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
    >
      <Icon name="x" className="size-4" />
      Xóa bộ lọc
    </button>
  );
}

export function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
      className="flex size-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
    >
      <Icon name={visible ? "eyeOff" : "eye"} className="size-4.5" />
    </button>
  );
}
