"use client";
import React from "react";
import clsx from "clsx";

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={clsx(
        "w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100",
        "focus:border-emerald-700 focus:ring-2 focus:ring-emerald-900/50",
        className
      )}
      {...props}
    />
  );
}