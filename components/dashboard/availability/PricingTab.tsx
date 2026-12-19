"use client";

import { Phone, Video } from "lucide-react";
import { cx } from "@/components/auth/ui";
import { bookings, type PriceRow, type Pricing } from "@/lib/bookings";

/** Pricing tab — not in the Figma frames; a small working surface so the tab switch (C42) has a real destination. */
export default function PricingTab() {
  const { pricing } = bookings.use();

  function update(kind: keyof Pricing, minutes: number, patch: Partial<PriceRow>) {
    bookings.set((s) => ({
      pricing: {
        ...s.pricing,
        [kind]: s.pricing[kind].map((r) => (r.minutes === minutes ? { ...r, ...patch } : r)),
      },
    }));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {(["video", "voice"] as const).map((kind) => (
        <section key={kind} className="rounded-[14px] border border-[#e6e6ea] bg-white px-6 pb-4 pt-[22px]">
          <h2 className="flex items-center gap-2.5 text-[16px] font-semibold text-ink">
            {kind === "video" ? <Video size={16} strokeWidth={1.6} /> : <Phone size={16} strokeWidth={1.6} />}
            {kind === "video" ? "Video calls" : "Voice calls"}
          </h2>
          <p className="mt-2 text-[13px] text-muted">
            Turn on the lengths you offer and set what each one costs. Fans pay upfront; you approve every request.
          </p>
          <ul className="mt-4">
            {pricing[kind].map((r, i) => (
              <li
                key={r.minutes}
                className={cx("flex items-center gap-4 py-3.5", i > 0 && "border-t border-[#e6e6ea]")}
              >
                <button
                  role="switch"
                  aria-checked={r.enabled}
                  aria-label={`${r.minutes} minute ${kind} calls`}
                  onClick={() => update(kind, r.minutes, { enabled: !r.enabled })}
                  className={cx(
                    "relative h-[22px] w-[38px] shrink-0 rounded-full transition",
                    r.enabled ? "bg-ink" : "bg-[#d4d4da]",
                  )}
                >
                  <span
                    className={cx(
                      "absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all",
                      r.enabled ? "left-[19px]" : "left-[3px]",
                    )}
                  />
                </button>
                <span className={cx("flex-1 text-[14px] font-medium", r.enabled ? "text-ink" : "text-[#a0a0a8]")}>
                  {r.minutes} min
                </span>
                <label className="flex h-10 w-[120px] items-center gap-1.5 rounded-[10px] border border-[#e3e3e8] bg-white px-3 text-[14px] focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
                  <span className="text-muted">₹</span>
                  <input
                    inputMode="numeric"
                    disabled={!r.enabled}
                    aria-label={`Price for ${r.minutes} minute ${kind} call`}
                    value={r.price}
                    onChange={(e) => update(kind, r.minutes, { price: Number(e.target.value.replace(/\D/g, "").slice(0, 6)) })}
                    className="w-full bg-transparent text-ink outline-none disabled:text-[#a0a0a8]"
                  />
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
