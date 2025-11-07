"use client";
import Image from "next/image";
import clsx from "clsx";

type Props = { src: string; size?: number; className?: string; alt?: string };
export function SvgIcon({ src, size = 18, className, alt = "" }: Props) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={clsx("opacity-90", className)}
      unoptimized
    />
  );
}