"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { bookings, SEED_CALLS, SEED_REQUESTS, type Phase } from "@/lib/bookings";
import { cx } from "@/components/auth/ui";

const PHASES: Array<{ id: Phase; label: string; hint: string }> = [
  { id: "default", label: "2h 15m before", hint: "Join disabled" },
  { id: "soon", label: "10 min before", hint: "Join window + reminder" },
  { id: "live", label: "Call started", hint: "Live · Join now" },
];

/**
 * Reviewer aid (not part of the Figma design): lets you jump between the time-based
 * states of the Bookings flow, and reset the demo data, without waiting for a real clock.
 */
export default function DemoPanel() {
  const [open, setOpen] = useState(false);
  const { phase, setupDone } = bookings.use();

  return (
    <div className="fixed bottom-4 left-[280px] z-[55] hidden text-[12px] lg:block">
      {open ? (
        <div className="anim-pop w-[290px] rounded-xl border border-line bg-white p-4 shadow-pop">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-semibold text-ink">Demo controls</span>
            <button aria-label="Close demo controls" onClick={() => setOpen(false)} className="text-muted hover:text-ink">
              <X size={14} />
            </button>
          </div>

          <p className="mb-1.5 font-medium text-muted">Call timeline (Kabir, 4:00 PM)</p>
          <div className="flex flex-col gap-1.5">
            {PHASES.map((p) => (
              <button
                key={p.id}
                onClick={() =>
                  bookings.set({ phase: p.id, upcomingNotifDismissed: false, liveNotifDismissed: false })
                }
                className={cx(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left transition",
                  phase === p.id ? "border-ink bg-ink text-white" : "border-line hover:bg-panel",
                )}
              >
                <span className="font-medium">{p.label}</span>
                <span className={phase === p.id ? "text-white/70" : "text-muted"}>{p.hint}</span>
              </button>
            ))}
          </div>

          <p className="mb-1.5 mt-4 font-medium text-muted">Bookings setup</p>
          <div className="flex gap-1.5">
            <button
              onClick={() => bookings.set({ setupDone: false })}
              className={cx(
                "flex-1 rounded-lg border px-3 py-2 transition",
                !setupDone ? "border-ink bg-ink text-white" : "border-line hover:bg-panel",
              )}
            >
              First-time
            </button>
            <button
              onClick={() => bookings.set({ setupDone: true })}
              className={cx(
                "flex-1 rounded-lg border px-3 py-2 transition",
                setupDone ? "border-ink bg-ink text-white" : "border-line hover:bg-panel",
              )}
            >
              Set up
            </button>
          </div>

          <button
            onClick={() =>
              bookings.set({ requests: SEED_REQUESTS, calls: SEED_CALLS, phase: "default", upcomingNotifDismissed: false, liveNotifDismissed: false })
            }
            className="mt-3 w-full rounded-lg border border-line px-3 py-2 font-medium text-ink transition hover:bg-panel"
          >
            Restore requests &amp; calls
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 font-medium text-muted shadow-card transition hover:text-ink"
        >
          <SlidersHorizontal size={13} /> Demo controls
        </button>
      )}
    </div>
  );
}
