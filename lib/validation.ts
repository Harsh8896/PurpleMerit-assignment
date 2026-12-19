export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(v: string) {
  return EMAIL_RE.test(v.trim());
}

/** 8+ chars with a letter, a number and a symbol. */
export function isStrongPassword(v: string) {
  return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v);
}

/** Formats digits as "+91 98765 43210". */
export function formatPhone(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);
  digits = digits.slice(0, 10);
  if (!digits) return "";
  const a = digits.slice(0, 5);
  const b = digits.slice(5);
  return `+91 ${a}${b ? " " + b : ""}`;
}

export function phoneDigits(v: string) {
  const d = v.replace(/\D/g, "");
  return d.startsWith("91") ? d.slice(2) : d;
}

/* ─────────── Mock "backend" rules (documented in README) ─────────── */

/** Emails starting with "new" are treated as brand-new accounts. */
export function isNewAccount(email: string) {
  return email.trim().toLowerCase().startsWith("new");
}

export const DEMO_PASSWORD = "Aanya@123";
export const DEMO_OTP = "482916";
export const TAKEN_USERNAMES = ["aanya", "admin", "creator", "creators", "test", "kapoor"];

export function isUsernameTaken(u: string) {
  return TAKEN_USERNAMES.includes(u.trim().toLowerCase());
}

export function suggestUsernames(first: string, last: string, username: string) {
  const f = (first || "aanya").toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = (last || "kapoor").toLowerCase().replace(/[^a-z0-9]/g, "");
  const out = [`${f}.${l}`, `${f}_${l[0] ?? "k"}`, `its${f}`];
  return out.filter((s) => s !== username.toLowerCase()).slice(0, 3);
}
