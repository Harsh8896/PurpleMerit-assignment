"use client";

import { Phone, Video } from "lucide-react";
import { cx } from "@/components/auth/ui";
import type { CallKind } from "@/lib/bookings";

export function KindIcon({ kind, size = 13 }: { kind: CallKind; size?: number }) {
  return kind === "video" ? (
    <Video size={size} strokeWidth={1.6} />
  ) : (
    <Phone size={size} strokeWidth={1.6} />
  );
}

export const kindLabel = (k: CallKind) => (k === "video" ? "Video" : "Voice");

/** Portraits for the seeded people, keyed by first name (files live in /public/avatars). */
const AVATARS: Record<string, string> = {
  Priya: "/avatars/priya.jpg",
  Rohan: "/avatars/rohan.jpg",
  Kabir: "/avatars/kabir.jpg",
  Ananya: "/avatars/ananya.jpg",
  Meera: "/avatars/meera.jpg",
};

/** Round avatar: a photo for known people, otherwise the first letter of the name. */
export function Initial({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  const src = AVATARS[name.split(" ")[0]];
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={cx("shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      className={cx(
        "grid shrink-0 place-items-center rounded-full bg-[#f1f1f5] font-medium text-[#4a4a52]",
        className,
      )}
    >
      {name[0]}
    </span>
  );
}

export function Pill({
  children,
  tone = "warn",
  className,
}: {
  children: React.ReactNode;
  tone?: "warn" | "success" | "danger" | "neutral";
  className?: string;
}) {
  const tones = {
    warn: "border-[#f5dfbd] bg-[#fdf3e3] text-[#b0690d]",
    success: "border-[#cdeedb] bg-[#e8faf0] text-[#238a55]",
    danger: "border-[#f6d2cd] bg-[#fdeeec] text-[#c0392b]",
    neutral: "border-[#e8e8ec] bg-[#f5f5f8] text-[#55555d]",
  } as const;
  return (
    <span
      className={cx(
        "inline-flex h-[26px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionLabel({
  children,
  count,
  aside,
}: {
  children: React.ReactNode;
  count?: number;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.07em] text-[#6b6b72]">
        {children}
        {count !== undefined && (
          <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#eeeef2] px-1.5 text-[11px] font-medium tracking-normal text-[#3d3d44]">
            {count}
          </span>
        )}
      </p>
      {aside && <p className="text-[11.5px] tracking-normal text-[#85858d]">{aside}</p>}
    </div>
  );
}

export function OutlineBtn({
  children,
  className,
  danger,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex h-[38px] items-center justify-center gap-2 rounded-[9px] border bg-white px-[18px] text-[14px] font-semibold transition",
        danger
          ? "border-[#e9b8b3] text-[#c0392b] hover:bg-[#fdf1ef]"
          : "border-[#e3e3e8] text-ink hover:bg-panel",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function SolidBtn({
  children,
  className,
  tone = "ink",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "ink" | "danger" }) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex h-[38px] items-center justify-center gap-2 rounded-[9px] px-[18px] text-[14px] font-semibold text-white transition disabled:opacity-60",
        tone === "ink" ? "bg-ink hover:bg-black" : "bg-[#c9544c] hover:bg-[#b8473f]",
        className,
      )}
    >
      {children}
    </button>
  );
}
