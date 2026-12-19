"use client";

import { useState } from "react";
import { Check, Info, X } from "lucide-react";
import Modal from "../Modal";
import { cx } from "@/components/auth/ui";
import { fmtRupees, type CallRequest } from "@/lib/bookings";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const MAX = 300;
const POSSESSIVE: Record<string, string> = { Priya: "her", Rohan: "his" };

export type DeclineResult = { reason: string; message: string; sendLink: boolean };

/** C36 — Decline modal. */
export default function DeclineModal({
  request,
  onCancel,
  onConfirm,
}: {
  request: CallRequest;
  onCancel: () => void;
  onConfirm: (r: DeclineResult) => void;
}) {
  const first = request.name.split(" ")[0];
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 450));
    onConfirm({ reason, message: message.trim(), sendLink });
  }

  return (
    <Modal label={`Decline ${first}’s request`} onClose={onCancel} width={561}>
      <div className="px-7 pb-7 pt-7">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">
              Decline {first}&rsquo;s request?
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              {request.shortWhen} · {request.kind === "video" ? "Video" : "Voice"} · {request.minutes} min ·{" "}
              {fmtRupees(request.price)}
            </p>
          </div>
          <button
            aria-label="Close"
            onClick={onCancel}
            className="-mr-1 -mt-0.5 grid h-8 w-8 place-items-center rounded-full text-[#55555d] transition hover:bg-panel"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <p className="mt-5 text-[13.5px] font-medium text-ink">Reason</p>
        <div role="radiogroup" aria-label="Reason" className="mt-2.5 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cx(
                "h-8 rounded-full border px-[10px] text-[13px] font-medium transition",
                reason === r
                  ? "border-ink bg-ink text-white"
                  : "border-[#e6e6ea] bg-white text-ink hover:bg-panel",
              )}
            >
              {r}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[13.5px] font-medium text-ink">
          Message for {first} <span className="ml-1 font-normal text-[#85858d]">(optional)</span>
        </p>
        <p className="mt-1 text-[12px] text-muted">{first} will see this. A short note on why helps.</p>
        <div className="relative mt-2.5">
          <textarea
            autoFocus
            value={message}
            maxLength={MAX}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            className="h-[92px] w-full resize-none rounded-[10px] border border-[#e3e3e8] bg-white px-3.5 pb-7 pt-3 text-[13.5px] leading-5 text-ink outline-none transition placeholder:text-[#a6a6ad] focus:border-ink focus:ring-1 focus:ring-ink"
          />
          <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] text-[#85858d]">
            {message.length} / {MAX}
          </span>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-2.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={sendLink}
            onClick={() => setSendLink((s) => !s)}
            className={cx(
              "mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition",
              sendLink ? "border-ink bg-ink text-white" : "border-[#c9c9d0] bg-white",
            )}
          >
            {sendLink && <Check size={12} strokeWidth={3} />}
          </button>
          <span onClick={() => setSendLink((s) => !s)}>
            <span className="block text-[13.5px] font-medium text-ink">
              Send my booking link so {first} can pick another time
            </span>
            <span className="mt-0.5 block text-[12px] text-muted">They’ll see your open times for the next 30 days.</span>
          </span>
        </label>

        <div className="mt-4 flex items-center gap-2.5 rounded-lg bg-[#f5f5f8] px-3.5 py-2.5 text-[12px] text-[#3d3d44]">
          <Info size={13} strokeWidth={1.6} className="shrink-0 text-[#6b6b72]" />
          {first} gets {POSSESSIVE[first] ?? "their"} {fmtRupees(request.price)} back automatically. The slot opens up for others.
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="h-[42px] rounded-[9px] border border-[#e3e3e8] bg-white px-6 text-[14px] font-semibold text-ink transition hover:bg-panel"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="h-[42px] min-w-[142px] rounded-[9px] bg-[#c9544c] px-5 text-[14px] font-semibold text-white transition hover:bg-[#b8473f] disabled:opacity-70"
          >
            {busy ? "Declining…" : "Decline request"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
