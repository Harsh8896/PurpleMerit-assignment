"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/auth/ui";

/** Centered dialog with dimmed backdrop, Esc / backdrop-click to dismiss, focus trap-lite. */
export default function Modal({
  children,
  onClose,
  width = 520,
  label,
  dismissible = true,
  className,
}: {
  children: React.ReactNode;
  onClose: () => void;
  width?: number;
  label: string;
  dismissible?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose, dismissible]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="anim-fade fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[rgba(18,18,24,0.42)] px-4 py-8"
      onMouseDown={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={{ width }}
        className={cx(
          "anim-pop max-w-full rounded-[20px] bg-white shadow-modal outline-none",
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
