"use client";

import { useRef, useState } from "react";
import { Plus, TriangleAlert, User } from "lucide-react";
import { AuthCard, ErrorText, PrimaryButton, cx } from "./ui";
import CropModal from "./CropModal";
import { isUsernameTaken, suggestUsernames } from "@/lib/validation";
import { saveCreator } from "@/lib/session";

const MAX_BYTES = 5 * 1024 * 1024;

type Pending = { src: string; w: number; h: number } | null;

export default function ProfileStep({ onContinue }: { onContinue: () => void }) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [username, setUsername] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const namesFilled = first.trim() !== "" && last.trim() !== "" && username.trim().length >= 3;
  const canContinue = namesFilled && !!photo;
  const showNoPhoto = namesFilled && !photo && !photoError;

  /* ───── photo upload ───── */
  function pick() {
    fileRef.current?.click();
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError(null);

    if (!/^image\/(png|jpe?g)$/i.test(file.type)) {
      setPhotoError("This file type isn’t supported. Please use a PNG or JPG under 5MB.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    // Demo hook: a file whose name contains "fail" simulates a network failure.
    if (/fail/i.test(file.name)) {
      setFailed(true);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth < 300 || img.naturalHeight < 300) {
        URL.revokeObjectURL(url);
        setPhotoError("This image is too small. Please use at least 300 × 300px.");
        return;
      }
      setPending({ src: url, w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setFailed(true);
    };
    img.src = url;
  }

  /* ───── username ───── */
  function checkUsername(value = username): boolean {
    if (value.trim().length < 3) return true;
    if (isUsernameTaken(value)) {
      setUserError("This username is already taken.");
      return false;
    }
    return true;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canContinue || busy) return;
    if (!checkUsername()) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    saveCreator({
      firstName: first.trim(),
      lastName: last.trim(),
      username: username.trim().toLowerCase(),
      avatar: photo,
    });
    onContinue();
  }

  const suggestions = userError ? suggestUsernames(first, last, username) : [];

  return (
    <>
      <AuthCard width={440}>
        <form onSubmit={submit} noValidate className="px-10 pb-10 pt-10">
          <h2 className="text-center text-[26px] font-bold leading-8 tracking-[-0.015em] text-ink">
            Complete your profile
          </h2>
          <p className="mt-2 text-center text-[13px] text-muted">This is how fans will see you.</p>

          {/* avatar */}
          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={pick}
              aria-label={photo ? "Replace photo" : "Add a profile photo"}
              className="group relative"
            >
              <span
                className={cx(
                  "grid h-[90px] w-[90px] place-items-center overflow-hidden rounded-full bg-[#dcdcdf] text-[#6b6b70] transition",
                  (photoError || showNoPhoto) && "ring-1 ring-danger",
                )}
              >
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="Your profile photo" className="h-full w-full object-cover" />
                ) : (
                  <User size={34} strokeWidth={1.5} />
                )}
              </span>
              {!photo && (
                <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-ink text-white">
                  <Plus size={12} strokeWidth={2.5} />
                </span>
              )}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={onFile} />
            {photo && (
              <button
                type="button"
                onClick={pick}
                className="mt-2 text-[12px] font-medium text-ink underline underline-offset-2"
              >
                Replace Photo
              </button>
            )}
            {(photoError || showNoPhoto) && (
              <ErrorText className="mt-3 text-[12px]">
                {photoError ?? "A profile photo is required"}
              </ErrorText>
            )}
          </div>

          {/* names */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field label="First Name" id="first" value={first} onChange={setFirst} placeholder="First name" />
            <Field label="Last Name" id="last" value={last} onChange={setLast} placeholder="Last name" />
          </div>

          {/* username */}
          <div className="mt-4">
            <Field
              label="Username"
              id="username"
              value={username}
              invalid={!!userError}
              placeholder="Choose a username"
              onChange={(v) => {
                setUsername(v.toLowerCase().replace(/[^a-z0-9._]/g, ""));
                if (userError) setUserError(null);
              }}
              onBlur={() => checkUsername()}
            />
            {userError && (
              <div className="mt-2">
                <p role="alert" className="flex items-center gap-1.5 text-[12px] text-danger">
                  <TriangleAlert size={13} strokeWidth={1.75} />
                  {userError}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-[12px] text-muted">Try:</span>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setUsername(s);
                        setUserError(null);
                      }}
                      className="rounded-full bg-[#f0f0f2] px-3 py-1 text-[12px] text-ink transition hover:bg-[#e6e6ea]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-[12px] text-muted">creators.app/{username || "username"}</p>

          <PrimaryButton
            type="submit"
            disabled={!canContinue}
            loading={busy}
            className={cx("mt-4 !h-12 !rounded-lg", canContinue && photo && "!bg-brand hover:!bg-brand-dark")}
          >
            Continue
          </PrimaryButton>
        </form>
      </AuthCard>

      {pending && (
        <Overlay>
          <CropModal
            src={pending.src}
            width={pending.w}
            height={pending.h}
            onCancel={() => {
              URL.revokeObjectURL(pending.src);
              setPending(null);
            }}
            onSave={(dataUrl) => {
              URL.revokeObjectURL(pending.src);
              setPending(null);
              setPhoto(dataUrl);
              setPhotoError(null);
            }}
          />
        </Overlay>
      )}

      {failed && (
        <Overlay>
          <AuthCard width={440}>
            <div className="px-8 pb-8 pt-8">
              <h3 className="text-center text-[20px] font-bold tracking-[-0.01em] text-ink">Upload failed</h3>
              <p className="mt-2 text-center text-[12px] text-muted">Check your connection and try again.</p>
              <div className="mt-5 grid h-[376px] place-items-center rounded-lg bg-[#f1f0ed]">
                <div className="flex flex-col items-center gap-2.5">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-card">
                    <TriangleAlert size={18} strokeWidth={1.5} />
                  </span>
                  <span className="text-[12px] text-ink">Upload failed</span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-6">
                <button
                  type="button"
                  onClick={() => setFailed(false)}
                  className="px-6 text-[13px] font-medium text-muted hover:text-ink"
                >
                  Cancel
                </button>
                <PrimaryButton
                  type="button"
                  className="!h-12 !w-[205px] !rounded-lg"
                  onClick={() => {
                    setFailed(false);
                    pick();
                  }}
                >
                  Try Again
                </PrimaryButton>
              </div>
            </div>
          </AuthCard>
        </Overlay>
      )}
    </>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="anim-fade fixed inset-0 z-50 grid place-items-center bg-white/60 px-3 backdrop-blur-[2px]">
      {children}
    </div>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  onBlur,
  invalid,
  placeholder,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-[12px] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        autoComplete="off"
        className={cx(
          "mt-1.5 h-[52px] w-full rounded-[10px] border bg-white px-4 text-[14px] text-ink outline-none transition placeholder:text-[#a3a3a8]",
          invalid
            ? "border-danger"
            : "border-line focus:border-ink/60 focus:ring-2 focus:ring-ink/5",
        )}
      />
    </div>
  );
}
