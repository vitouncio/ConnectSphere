import React from "react";
import clsx from "clsx";

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={clsx("block text-sm font-medium text-zinc-300", className)} {...props} />;
}