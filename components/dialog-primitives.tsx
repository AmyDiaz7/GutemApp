import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function DialogField({
  label,
  htmlFor,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 space-y-1.5 ${className}`}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export function DialogDetail({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium">{value}</p>
    </div>
  );
}

export function DialogConfirmActions({
  closeDialog,
  confirm,
  confirmText,
  cancelText = "Volver",
  destructive = false,
}: {
  closeDialog: () => void;
  confirm: () => void;
  confirmText: string;
  cancelText?: string;
  destructive?: boolean;
}) {
  return (
    <div className="mt-6 flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={closeDialog}>
        {cancelText}
      </Button>
      <Button
        type="button"
        variant={destructive ? "destructive" : "default"}
        onClick={confirm}
      >
        {confirmText}
      </Button>
    </div>
  );
}
