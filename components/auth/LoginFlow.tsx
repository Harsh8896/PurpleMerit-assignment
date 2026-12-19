"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Smartphone } from "lucide-react";
import LandingBackdrop from "./LandingBackdrop";
import DemoHints from "./DemoHints";
import ProfileStep from "./ProfileStep";
import WebsitePreview from "./WebsitePreview";
import {
  AppleGlyph,
  AuthCard,
  BackButton,
  CheckerAvatar,
  ErrorText,
  FieldLabel,
  GoogleGlyph,
  OutlineButton,
  PrimaryButton,
  TextInput,
  TextLink,
  cx,
} from "./ui";
import {
  DEMO_OTP,
  DEMO_PASSWORD,
  formatPhone,
  isNewAccount,
  isStrongPassword,
  isValidEmail,
  phoneDigits,
} from "@/lib/validation";
import { saveCreator } from "@/lib/session";

type Step =
  | "signin"
  | "password-existing"
  | "password-new"
  | "phone"
  | "otp"
  | "forgot"
  | "forgot-sent"
  | "profile"
  | "website";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function LoginFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("signin");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [returnTo, setReturnTo] = useState<Step>("password-existing");

  const goDashboard = useCallback(() => router.push("/dashboard"), [router]);

  if (step === "website") {
    return <WebsitePreview onDone={goDashboard} />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa]">
      <div className="absolute inset-0 overflow-hidden blur-[3px]">
        <LandingBackdrop />
      </div>
      <div className="absolute inset-0 bg-white/55" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-3 py-10">
        {step === "signin" && (
          <SignInStep
            email={email}
            setEmail={setEmail}
            onEmail={(e) => {
              setEmail(e);
              setStep(isNewAccount(e) ? "password-new" : "password-existing");
            }}
            onPhone={() => setStep("phone")}
            onSocial={() => {
              saveCreator({ email: "aanya@example.com" });
              setStep("profile");
            }}
          />
        )}

        {step === "password-existing" && (
          <ExistingPasswordStep
            email={email}
            onBack={() => setStep("signin")}
            onForgot={() => {
              setReturnTo("password-existing");
              setStep("forgot");
            }}
            onSuccess={() => {
              saveCreator({ email });
              goDashboard();
            }}
          />
        )}

        {step === "password-new" && (
          <NewPasswordStep
            email={email}
            onBack={() => setStep("signin")}
            onSuccess={() => {
              saveCreator({ email });
              setStep("profile");
            }}
          />
        )}

        {step === "phone" && (
          <PhoneStep
            phone={phone}
            setPhone={setPhone}
            onEmail={() => setStep("signin")}
            onSend={() => setStep("otp")}
          />
        )}

        {step === "otp" && (
          <OtpStep
            phone={phone}
            onBack={() => setStep("phone")}
            onSuccess={() => setStep("profile")}
          />
        )}

        {step === "forgot" && (
          <ForgotStep
            email={email}
            onBack={() => setStep(returnTo)}
            onSent={() => setStep("forgot-sent")}
          />
        )}

        {step === "forgot-sent" && (
          <ForgotSentStep
            email={email}
            onBack={() => setStep("forgot")}
            onBackToLogin={() => setStep("password-existing")}
          />
        )}

        {step === "profile" && (
          <ProfileStep
            onContinue={() => setStep("website")}
          />
        )}
      </div>

      <DemoHints />
    </main>
  );
}

/* ═══════════════════════ 3a · Sign in / Sign up ═══════════════════════ */

function SignInStep({
  email,
  setEmail,
  onEmail,
  onPhone,
  onSocial,
}: {
  email: string;
  setEmail: (v: string) => void;
  onEmail: (email: string) => void;
  onPhone: () => void;
  onSocial: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [social, setSocial] = useState<"google" | "apple" | null>(null);
  const empty = email.trim() === "";

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (empty || busy) return;
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setBusy(true);
    await sleep(450);
    onEmail(email.trim());
  }

  async function social_(kind: "google" | "apple") {
    setSocial(kind);
    await sleep(700);
    onSocial();
  }

  return (
    <AuthCard>
      <div className="px-12 pt-12">
        <div className="flex justify-center">
          <CheckerAvatar />
        </div>
        <h2 className="mt-6 text-center text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Welcome to Creators.app
        </h2>
        <p className="mt-1.5 text-center text-[15px] text-muted">Please sign in or sign up below.</p>

        <form onSubmit={submit} noValidate className="mt-7">
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <button
              type="button"
              onClick={onPhone}
              className="flex items-center gap-1.5 text-[15px] font-medium text-muted transition hover:text-ink"
            >
              <Smartphone size={14} strokeWidth={1.75} />
              Use Mobile Number
            </button>
          </div>
          <TextInput
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            placeholder="you@email.com"
            value={email}
            invalid={!!error}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            className="mt-[22px]"
          />
          {error && <ErrorText className="mt-2.5">{error}</ErrorText>}
          <PrimaryButton type="submit" disabled={empty} loading={busy} className="mt-5">
            Continue with Email
          </PrimaryButton>
        </form>
      </div>

      <div className="mt-8 border-t border-line-soft px-12 pb-12 pt-8">
        <div className="flex flex-col gap-3">
          <OutlineButton onClick={() => social_("google")} disabled={!!social}>
            <GoogleGlyph size={18} />
            Sign in with Google
          </OutlineButton>
          <OutlineButton onClick={() => social_("apple")} disabled={!!social}>
            <AppleGlyph size={18} />
            Sign in with Apple
          </OutlineButton>
        </div>
      </div>
    </AuthCard>
  );
}

/* ═══════════════════════ shared: email chip ═══════════════════════ */

function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex h-[52px] items-center justify-between rounded-[10px] bg-[#f1efec] px-4">
      <span className="truncate text-[15px] text-ink">{email}</span>
      <button type="button" onClick={onEdit} className="ml-3 text-[15px] font-semibold text-ink hover:underline">
        Edit
      </button>
    </div>
  );
}

function PasswordInput({
  value,
  onChange,
  invalid,
  placeholder,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  placeholder?: string;
  id: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <TextInput
      id={id}
      type={show ? "text" : "password"}
      autoComplete="current-password"
      autoFocus
      placeholder={placeholder}
      value={value}
      invalid={invalid}
      onChange={(e) => onChange(e.target.value)}
      trailing={
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow((s) => !s)}
          className="ml-2 text-muted transition hover:text-ink"
        >
          {show ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
        </button>
      }
    />
  );
}

/* ═══════════════════════ 3b · Existing account ═══════════════════════ */

function ExistingPasswordStep({
  email,
  onBack,
  onForgot,
  onSuccess,
}: {
  email: string;
  onBack: () => void;
  onForgot: () => void;
  onSuccess: () => void;
}) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true);
    await sleep(500);
    if (pw !== DEMO_PASSWORD) {
      setBusy(false);
      setError("Incorrect password. Try again or reset it.");
      return;
    }
    onSuccess();
  }

  return (
    <AuthCard>
      <form onSubmit={submit} className="px-12 pb-12 pt-9">
        <BackButton onClick={onBack} />
        <div className="mt-5">
          <EmailChip email={email} onEdit={onBack} />
        </div>
        <h2 className="mt-6 text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Enter your password
        </h2>
        <p className="mt-1 text-[15px] text-muted">Welcome back! Enter your password to continue.</p>
        <div className="mt-5">
          <PasswordInput
            id="password"
            value={pw}
            invalid={!!error}
            placeholder="Password"
            onChange={(v) => {
              setPw(v);
              if (error) setError(null);
            }}
          />
        </div>
        {error && <ErrorText className="mt-2.5">{error}</ErrorText>}
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={onForgot} className="text-[15px] font-semibold text-ink hover:underline">
            Forgot password?
          </button>
        </div>
        <PrimaryButton type="submit" disabled={!pw} loading={busy} className="mt-4">
          Log In
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}

/* ═══════════════════════ 3c · New account ═══════════════════════ */

function NewPasswordStep({
  email,
  onBack,
  onSuccess,
}: {
  email: string;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw || busy) return;
    if (!isStrongPassword(pw)) {
      setError("Password must be 8+ characters and include a letter, a number, and a symbol.");
      return;
    }
    setBusy(true);
    await sleep(600);
    onSuccess();
  }

  return (
    <AuthCard>
      <form onSubmit={submit} className="px-12 pb-12 pt-9">
        <BackButton onClick={onBack} />
        <div className="mt-5">
          <EmailChip email={email} onEdit={onBack} />
        </div>
        <h2 className="mt-6 text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Create a password
        </h2>
        <p className="mt-1 text-[15px] text-muted">You&rsquo;re creating a new Creators.app account.</p>
        <div className="mt-5">
          <PasswordInput
            id="new-password"
            value={pw}
            invalid={!!error}
            placeholder="Password"
            onChange={(v) => {
              setPw(v);
              if (error) setError(null);
            }}
          />
        </div>
        {error ? (
          <ErrorText className="mt-2.5">{error}</ErrorText>
        ) : (
          <p className="mt-2.5 text-[13px] leading-[18px] text-muted">
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </p>
        )}
        <PrimaryButton type="submit" disabled={!pw} loading={busy} className="mt-5">
          Create Account
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}

/* ═══════════════════════ 3d · Mobile number ═══════════════════════ */

function PhoneStep({
  phone,
  setPhone,
  onEmail,
  onSend,
}: {
  phone: string;
  setPhone: (v: string) => void;
  onEmail: () => void;
  onSend: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const ready = phoneDigits(phone).length === 10;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    await sleep(500);
    onSend();
  }

  return (
    <AuthCard>
      <form onSubmit={submit} className="px-12 pb-12 pt-11">
        <div className="flex justify-center">
          <CheckerAvatar />
        </div>
        <h2 className="mt-6 text-center text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Welcome to Creators.app
        </h2>
        <p className="mt-1.5 text-center text-[15px] text-muted">Please sign in or sign up below.</p>

        <div className="mt-7 flex items-center justify-between">
          <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
          <TextLink onClick={onEmail}>
            Use Email
          </TextLink>
        </div>
        <TextInput
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          autoFocus
          placeholder="+91 00000 00000"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          className="mt-[22px]"
        />
        <PrimaryButton type="submit" disabled={!ready} loading={busy} className="mt-5">
          Send Code
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}

/* ═══════════════════════ 3e · OTP ═══════════════════════ */

const OTP_LEN = 6;

function OtpStep({
  phone,
  onBack,
  onSuccess,
}: {
  phone: string;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LEN).fill(""));
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const code = digits.join("");
  const full = code.length === OTP_LEN;

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function setAt(i: number, v: string) {
    setError(false);
    setDigits((d) => {
      const n = [...d];
      n[i] = v;
      return n;
    });
  }

  function onChange(i: number, raw: string) {
    const v = raw.replace(/\D/g, "");
    if (!v) {
      setAt(i, "");
      return;
    }
    if (v.length > 1) {
      // paste / autofill across boxes
      const chars = v.slice(0, OTP_LEN - i).split("");
      setError(false);
      setDigits((d) => {
        const n = [...d];
        chars.forEach((c, k) => (n[i + k] = c));
        return n;
      });
      refs.current[Math.min(i + chars.length, OTP_LEN - 1)]?.focus();
      return;
    }
    setAt(i, v);
    if (i < OTP_LEN - 1) refs.current[i + 1]?.focus();
  }

  function onKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
      setAt(i - 1, "");
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < OTP_LEN - 1) refs.current[i + 1]?.focus();
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (!full || busy) return;
    setBusy(true);
    await sleep(600);
    if (code !== DEMO_OTP) {
      setBusy(false);
      setError(true);
      refs.current[OTP_LEN - 1]?.focus();
      return;
    }
    onSuccess();
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <AuthCard>
      <form onSubmit={verify} className="px-12 pb-12 pt-9">
        <BackButton onClick={onBack} />
        <h2 className="mt-5 text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Enter verification code
        </h2>
        <p className="mt-1 text-[15px] text-muted">We sent a 6-digit code to {phone || "+91 98765 43210"}.</p>

        <div className="mt-6 flex justify-between">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              maxLength={OTP_LEN}
              onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
              className={cx(
                "h-[55px] w-[55px] rounded-[10px] border bg-white text-center text-[20px] font-semibold text-ink outline-none transition",
                error
                  ? "border-danger"
                  : "border-line focus:border-ink/60 focus:ring-2 focus:ring-ink/5",
              )}
            />
          ))}
        </div>

        {error && <ErrorText className="mt-3">That code didn&rsquo;t match. Try again.</ErrorText>}

        <p className="mt-5 text-center text-[13px] text-muted">
          Didn&rsquo;t get a code?{" "}
          {seconds > 0 ? (
            <span className="font-medium text-ink">
              Resend in {mm}:{ss}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSeconds(30);
                setDigits(Array(OTP_LEN).fill(""));
                setError(false);
                refs.current[0]?.focus();
              }}
              className="font-semibold text-ink hover:underline"
            >
              Resend code
            </button>
          )}
        </p>

        <PrimaryButton type="submit" disabled={!full} loading={busy} className="mt-5">
          Verify
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}

/* ═══════════════════════ 3h · Forgot password ═══════════════════════ */

function ForgotStep({
  email,
  onBack,
  onSent,
}: {
  email: string;
  onBack: () => void;
  onSent: () => void;
}) {
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    await sleep(700);
    onSent();
  }
  return (
    <AuthCard>
      <div className="px-12 pb-12 pt-9">
        <BackButton onClick={onBack} />
        <div className="mt-5">
          <EmailChip email={email} onEdit={onBack} />
        </div>
        <h2 className="mt-6 text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">
          Reset your password
        </h2>
        <p className="mt-1 text-[15px] text-muted">We&rsquo;ll send a reset link to the email above.</p>
        <PrimaryButton onClick={send} loading={busy} className="mt-6">
          Send Reset Link
        </PrimaryButton>
      </div>
    </AuthCard>
  );
}

function ForgotSentStep({
  email,
  onBack,
  onBackToLogin,
}: {
  email: string;
  onBack: () => void;
  onBackToLogin: () => void;
}) {
  const [resent, setResent] = useState(false);
  return (
    <AuthCard>
      <div className="px-12 pb-12 pt-9">
        <BackButton onClick={onBack} />
        <div className="mt-5">
          <EmailChip email={email} onEdit={onBack} />
        </div>
        <h2 className="mt-6 text-[18px] font-semibold leading-7 tracking-[-0.01em] text-ink">Check your inbox</h2>
        <p className="mt-1 text-[15px] leading-[22px] text-muted">
          We&rsquo;ve sent a password reset link to <span className="font-medium text-ink">{email}</span>.
        </p>
        <PrimaryButton onClick={onBackToLogin} className="mt-6">
          Back to Log In
        </PrimaryButton>
        <p className="mt-5 text-center text-[13px] text-muted">
          {resent ? (
            <span className="font-medium text-success">Link sent again.</span>
          ) : (
            <>
              Didn&rsquo;t get it?{" "}
              <button
                type="button"
                onClick={() => setResent(true)}
                className="font-semibold text-ink hover:underline"
              >
                Resend link
              </button>
            </>
          )}
        </p>
      </div>
    </AuthCard>
  );
}
