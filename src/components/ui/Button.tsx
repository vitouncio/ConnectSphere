"use client";
import React from "react";
import clsx from "clsx";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
};

export function Button({ className, variant = "primary", startIcon, endIcon, children, ...props }: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition focus:outline-none";
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-500",
    secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
    danger: "bg-red-600 text-white hover:bg-red-500",
    ghost: "bg-transparent text-zinc-300 hover:text-white",
  } as const;

  return (
    <button className={clsx(base, variants[variant], className)} {...props}>
      {startIcon && <span className="inline-flex items-center">{startIcon}</span>}
      <span>{children}</span>
      {endIcon && <span className="inline-flex items-center">{endIcon}</span>}
    </button>
  );
}