"use client";

import { useState } from "react";
import { validateForm, type FormErrors, type Schema } from "./validation";

interface UseFormOptions<T> {
  initialValues: T;
  schema: Schema<T>;
  idPrefix?: string;
}

export function useForm<T extends object>({ initialValues, schema, idPrefix = "" }: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const fieldId = (field: keyof T) => `${idPrefix}${String(field)}`;

  function focusField(field: keyof T) {
    document.getElementById(fieldId(field))?.focus();
  }

  function setField<K extends keyof T>(field: K, value: T[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(null);
  }

  function validate(): boolean {
    const nextErrors = validateForm(values, schema);
    setErrors(nextErrors);
    const firstInvalid = (Object.keys(schema) as (keyof T)[]).find((field) => nextErrors[field]);
    if (firstInvalid !== undefined) {
      focusField(firstInvalid);
      return false;
    }
    return true;
  }

  function setFieldError(field: keyof T, message: string) {
    setErrors((prev) => ({ ...prev, [field]: message }));
    focusField(field);
  }

  return {
    values,
    setValues,
    errors,
    setErrors,
    formError,
    setFormError,
    fieldId,
    setField,
    setFieldError,
    validate,
  };
}
