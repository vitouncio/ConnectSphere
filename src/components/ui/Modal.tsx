"use client";

import { useEffect } from "react";
import clsx from "clsx";

type Props = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

export function Modal({ open, onClose, title, children, footer, className }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div className={clsx("w-full max-w-lg rounded-lg border border-zinc-800 bg-zinc-900/90 p-4 shadow-xl", className)}>
          {title && <h3 className="mb-2 text-lg font-semibold">{title}</h3>}
          <div>{children}</div>
          {footer && <div className="mt-4 flex items-center justify-end gap-2">{footer}</div>}
        </div>
      </div>
    </div>
  );
}