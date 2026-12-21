"use client";

import { useState, type ComponentProps } from "react";
import { PasswordToggle, TextField } from "./form-field";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "trailing" | "icon">;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      icon="lock"
      trailing={<PasswordToggle visible={visible} onToggle={() => setVisible((v) => !v)} />}
    />
  );
}
