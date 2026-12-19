"use client";

import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { ArrowLeft, TriangleAlert } from "lucide-react";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/* ───────────── Modal card used by every login step ───────────── */

export function AuthCard({
  children,
  width = 559,
  className,
}: {
  children: ReactNode;
  width?: number;
  className?: string;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{ width }}
      className={cx(
        "anim-pop max-w-[calc(100vw-24px)] rounded-[28px] bg-white shadow-modal",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="-ml-1 grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink"
    >
      <ArrowLeft size={18} strokeWidth={1.75} />
    </button>
  );
}

/* ───────────── Buttons ───────────── */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean };

export function PrimaryButton({ className, loading, children, disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        "flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[16px] font-semibold transition",
        disabled
          ? "bg-[#e6e6e9] text-[#a9a9ae]"
          : "bg-ink text-white hover:bg-black active:scale-[0.995]",
        className,
      )}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function OutlineButton({ className, children, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cx(
        "flex h-[43px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-line bg-[#fafafa] text-[16px] font-semibold text-ink transition hover:bg-[#f3f3f5]",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size, animation: "spin 0.7s linear infinite" }}
      className={cx("inline-block rounded-full border-2 border-current border-t-transparent", className)}
      aria-hidden
    />
  );
}

/* ───────────── Inputs ───────────── */

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  trailing?: ReactNode;
};

export const TextInput = forwardRef<HTMLInputElement, FieldProps>(function TextInput(
  { invalid, trailing, className, ...rest },
  ref,
) {
  return (
    <div
      className={cx(
        "flex h-[54px] w-full items-center rounded-[10px] border bg-white px-4 transition",
        invalid
          ? "border-danger"
          : "border-line focus-within:border-ink/60 focus-within:ring-2 focus-within:ring-ink/5",
        className,
      )}
    >
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        {...rest}
        className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#9b9ba1]"
      />
      {trailing}
    </div>
  );
});

export function FieldLabel({
  children,
  htmlFor,
  optional,
}: {
  children: ReactNode;
  htmlFor?: string;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="text-[16px] font-medium text-ink">
      {children}
      {optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
    </label>
  );
}

export function ErrorText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p role="alert" className={cx("flex items-start gap-1.5 text-[12.5px] leading-[17px] text-danger", className)}>
      <TriangleAlert size={14} strokeWidth={1.75} className="mt-[2px] shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function TextLink({
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={cx("text-[15px] font-medium text-muted transition hover:text-ink", className)}
    >
      {children}
    </button>
  );
}

/* ───────────── Brand glyphs ───────────── */

export function GoogleGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function AppleGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M16.37 12.64c-.03-2.7 2.2-4 2.3-4.06-1.25-1.83-3.2-2.08-3.9-2.11-1.66-.17-3.24.98-4.08.98-.85 0-2.15-.96-3.54-.93-1.82.03-3.5 1.06-4.44 2.69-1.9 3.29-.49 8.16 1.36 10.83.9 1.3 1.98 2.77 3.4 2.72 1.36-.05 1.88-.88 3.53-.88 1.65 0 2.11.88 3.55.85 1.47-.03 2.4-1.33 3.29-2.65 1.04-1.52 1.47-3 1.5-3.07-.03-.01-2.88-1.1-2.91-4.37zM13.7 4.68c.75-.91 1.26-2.17 1.12-3.43-1.08.04-2.4.72-3.17 1.63-.7.8-1.31 2.09-1.15 3.32 1.21.09 2.45-.61 3.2-1.52z" />
    </svg>
  );
}

export function CheckerAvatar({ size = 72 }: { size?: number }) {
  return (
    <div
      aria-hidden
      style={{
        width: size,
        height: size,
        backgroundColor: "#fff",
        backgroundImage:
          "linear-gradient(45deg,#ececee 25%,transparent 25%,transparent 75%,#ececee 75%),linear-gradient(45deg,#ececee 25%,transparent 25%,transparent 75%,#ececee 75%)",
        backgroundSize: "10px 10px",
        backgroundPosition: "0 0, 5px 5px",
      }}
      className="rounded-full border border-line-soft"
    />
  );
}
