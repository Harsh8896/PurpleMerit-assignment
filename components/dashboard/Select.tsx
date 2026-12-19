"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "@/components/auth/ui";

export type Option<T extends string | number> = { value: T; label: string; hint?: string; disabled?: boolean };

/** Compact dropdown used for timezone, booking rules and time pickers. */
export default function Select<T extends string | number>({
  value,
  options,
  onChange,
  label,
  icon,
  className,
  buttonClassName,
  menuClassName,
  align = "right",
  footer,
  maxHeight = 260,
  scrollToSelected = false,
  variant = "pill",
}: {
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  label: string;
  icon?: React.ReactNode;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  align?: "left" | "right";
  footer?: React.ReactNode;
  maxHeight?: number;
  scrollToSelected?: boolean;
  variant?: "pill" | "outline" | "time";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  useEffect(() => {
    if (open && scrollToSelected) {
      const el = listRef.current?.querySelector('[aria-selected="true"]') as HTMLElement | null;
      if (el && listRef.current) listRef.current.scrollTop = Math.max(0, el.offsetTop - 60);
    }
  }, [open, scrollToSelected]);

  const styles = {
    pill: "h-8 gap-1.5 rounded-lg bg-[#f1f1f4] px-3 text-[13px] text-ink hover:bg-[#e9e9ee]",
    outline: "h-10 gap-2.5 rounded-[10px] border border-[#e3e3e8] bg-white px-3.5 text-[13.5px] font-medium text-ink hover:bg-panel",
    time: "h-9 gap-2 rounded-lg border bg-white px-3 text-[13px] font-medium text-ink",
  } as const;

  return (
    <div ref={ref} className={cx("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          "flex items-center whitespace-nowrap transition",
          styles[variant],
          variant === "time" && (open ? "border-ink ring-1 ring-ink" : "border-[#e3e3e8] hover:border-[#c9c9d0]"),
          buttonClassName,
        )}
      >
        {icon}
        <span>{current?.label ?? String(value)}</span>
        <ChevronDown size={13} strokeWidth={1.8} className={cx("text-[#6b6b72] transition", open && "rotate-180")} />
      </button>
      {open && (
        <div
          className={cx(
            "anim-pop absolute top-[calc(100%+6px)] z-40 min-w-full overflow-hidden rounded-xl border border-[#e6e6ea] bg-white p-1 shadow-pop",
            align === "right" ? "right-0" : "left-0",
            menuClassName,
          )}
        >
          <ul ref={listRef} role="listbox" aria-label={label} style={{ maxHeight }} className="overflow-y-auto">
            {options.map((o) => (
              <li
                key={String(o.value)}
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled || undefined}
                onClick={() => {
                  if (o.disabled) return;
                  onChange(o.value);
                  setOpen(false);
                }}
                className={cx(
                  "flex h-9 items-center justify-between gap-6 rounded-lg px-3 text-[13px]",
                  o.disabled ? "cursor-not-allowed text-[#b4b4bb]" : "cursor-pointer text-ink hover:bg-panel",
                  o.value === value && !o.disabled && "bg-[#f3f3f6] font-medium",
                )}
              >
                <span className="whitespace-nowrap">{o.label}</span>
                {o.hint ? (
                  <span className="text-[11px] text-[#b4b4bb]">{o.hint}</span>
                ) : o.value === value ? (
                  <Check size={14} strokeWidth={1.8} className="text-ink" />
                ) : null}
              </li>
            ))}
          </ul>
          {footer && <div className="mt-1 border-t border-[#eeeef1] px-3 pb-2 pt-2 text-[11px] leading-[15px] text-[#8e8e96]">{footer}</div>}
        </div>
      )}
    </div>
  );
}
