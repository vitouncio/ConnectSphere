import clsx from "clsx";

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning";
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded px-2 py-0.5 text-xs",
        variant === "success" && "bg-emerald-900/40 text-emerald-300 ring-1 ring-emerald-800",
        variant === "warning" && "bg-amber-900/30 text-amber-300 ring-1 ring-amber-800",
        variant === "default" && "bg-zinc-800 text-zinc-300 ring-1 ring-zinc-700"
      )}
    >
      {children}
    </span>
  );
}