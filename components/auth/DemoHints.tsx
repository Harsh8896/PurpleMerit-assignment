"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import { DEMO_OTP, DEMO_PASSWORD } from "@/lib/validation";

/** Small reviewer aid — lists the mock-backend rules. Not part of the Figma design. */
export default function DemoHints() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40 text-[12px]">
      {open ? (
        <div className="anim-pop w-[300px] rounded-xl border border-line bg-white p-4 shadow-pop">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-semibold text-ink">Demo hints</span>
            <button aria-label="Close hints" onClick={() => setOpen(false)} className="text-muted hover:text-ink">
              <X size={14} />
            </button>
          </div>
          <ul className="space-y-1.5 leading-[17px] text-muted">
            <li>
              <b className="text-ink">Existing account:</b> any email, e.g. aanya@example.com · password{" "}
              <code className="rounded bg-panel px-1 text-ink">{DEMO_PASSWORD}</code> (anything else shows the
              error state)
            </li>
            <li>
              <b className="text-ink">New account:</b> an email starting with “new”, e.g. new.creator@example.com ·
              weak passwords like <code className="rounded bg-panel px-1 text-ink">weak123</code> are rejected
            </li>
            <li>
              <b className="text-ink">Phone OTP:</b> <code className="rounded bg-panel px-1 text-ink">{DEMO_OTP}</code>{" "}
              (any other code fails)
            </li>
            <li>
              <b className="text-ink">Username taken:</b> <code className="rounded bg-panel px-1 text-ink">aanya</code>
            </li>
            <li>
              <b className="text-ink">Photo:</b> PNG/JPG ≥300px, under 5MB. A file named “…fail…” simulates a failed
              upload.
            </li>
          </ul>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-3 py-1.5 font-medium text-muted shadow-card backdrop-blur transition hover:text-ink"
        >
          <Info size={13} /> Demo hints
        </button>
      )}
    </div>
  );
}
