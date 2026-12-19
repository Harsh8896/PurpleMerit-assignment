"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert, X } from "lucide-react";
import Modal from "../Modal";
import { cx } from "@/components/auth/ui";
import type { Unavailable } from "@/lib/bookings";

/* ───────────────────────── date helpers (UTC-safe) ───────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const fmtLong = (s: string) =>
  parse(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const dayNum = (s: string) => Number(s.slice(8));
const monthShort = (s: string) =>
  parse(s).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
const diffDays = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000) + 1;

/** Earliest day that can be marked unavailable (mirrors the design's greyed-out days). */
const MIN_DATE = "2026-10-12";
const FIRST_MONTH = { y: 2026, m: 9 }; // October 2026

/** Calls already booked further out — used for the "booked calls fall on these days" warning. */
const BOOKED_LATER = [
  { name: "Ananya Rao", date: "2026-10-21", label: "Wed, Oct 21 · 6:00 PM · Voice" },
  { name: "Mamaearth", date: "2026-10-22", label: "Thu, Oct 22 · 2:00 PM · Video" },
];

/* ───────────────────────── sidebar card ───────────────────────── */

export function UnavailableCard({
  items,
  onRemove,
  onAdd,
}: {
  items: Unavailable[];
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  return (
    <section className="rounded-[14px] border border-[#e6e6ea] bg-white p-[22px]">
      <h2 className="text-[15px] font-semibold text-ink">Unavailable days</h2>
      <p className="mt-2 text-[12px] leading-[17px] text-muted">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </p>

      {items.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {items.map((u) => {
            const single = u.from === u.to;
            return (
              <li key={u.id} className="flex items-center gap-3.5 rounded-[10px] bg-[#f3f3f6] px-3.5 py-2.5">
                <div className="w-[38px] text-center leading-none">
                  <p className="text-[9.5px] font-medium tracking-[0.06em] text-[#6b6b72]">{monthShort(u.from)}</p>
                  <p className="mt-1 whitespace-nowrap text-[15px] font-bold tracking-[-0.01em] text-ink">
                    {single ? dayNum(u.from) : `${dayNum(u.from)}–${dayNum(u.to)}`}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{u.note || "Unavailable"}</p>
                  <p className="text-[11.5px] text-muted">Unavailable all day</p>
                </div>
                <button
                  aria-label={`Remove ${u.note || "unavailable days"}`}
                  onClick={() => onRemove(u.id)}
                  className="grid h-7 w-7 place-items-center rounded-md text-[#8e8e96] transition hover:bg-white hover:text-ink"
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <button
        onClick={onAdd}
        className="mt-3.5 h-10 w-full rounded-[10px] border border-[#e3e3e8] bg-white text-[13px] font-semibold text-ink transition hover:bg-panel"
      >
        Add unavailable days
      </button>
    </section>
  );
}

/* ───────────────────────── modal (C27) ───────────────────────── */

export function AddUnavailableModal({
  existing,
  onClose,
  onAdd,
}: {
  existing: Unavailable[];
  onClose: () => void;
  onAdd: (u: Omit<Unavailable, "id">) => void;
}) {
  const [view, setView] = useState(FIRST_MONTH);
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const blocked = (d: string) => existing.some((u) => d >= u.from && d <= u.to);
  const rangeFrom = start && end ? (start <= end ? start : end) : start;
  const rangeTo = start && end ? (start <= end ? end : start) : start;

  function pick(d: string) {
    setNotice(null);
    if (!start || (start && end)) {
      setStart(d);
      setEnd(null);
      return;
    }
    const [a, b] = d < start ? [d, start] : [start, d];
    if (existing.some((u) => u.from <= b && u.to >= a)) {
      setNotice("Pick days that don’t overlap the ones you’ve already marked.");
      setStart(d);
      setEnd(null);
      return;
    }
    setStart(a);
    setEnd(b);
  }

  const cells = useMemo(() => {
    const first = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    return [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)] as Array<number | null>;
  }, [view]);

  const title = new Date(Date.UTC(view.y, view.m, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const booked = rangeFrom && rangeTo ? BOOKED_LATER.filter((b) => b.date >= rangeFrom && b.date <= rangeTo) : [];
  const total = rangeFrom && rangeTo ? diffDays(rangeFrom, rangeTo) : 0;
  const existingNote = existing.map((u) => (u.from === u.to ? fmtShort(u.from) : `${fmtShort(u.from)}–${dayNum(u.to)}`) + (u.note ? ` (${u.note})` : ""));

  return (
    <Modal label="Add unavailable days" onClose={onClose} width={561}>
      <div className="px-7 pb-7 pt-7">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">Add unavailable days</h2>
            <p className="mt-1 text-[13px] text-muted">Pick the days you’re not available. No one can book you on these days.</p>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="-mr-1 grid h-8 w-8 place-items-center rounded-full text-[#55555d] transition hover:bg-panel"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* calendar */}
        <div className="mt-5 rounded-xl border border-[#e6e6ea] px-4 pb-3 pt-4">
          <div className="flex items-center justify-between">
            <button
              aria-label="Previous month"
              disabled={view.y === FIRST_MONTH.y && view.m === FIRST_MONTH.m}
              onClick={() => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }))}
              className="grid h-7 w-7 place-items-center rounded-md text-[#55555d] hover:bg-panel disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <p className="text-[14px] font-semibold text-ink">{title}</p>
            <button
              aria-label="Next month"
              onClick={() => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }))}
              className="grid h-7 w-7 place-items-center rounded-md text-[#55555d] hover:bg-panel"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 text-center text-[11.5px] text-[#8e8e96]">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <span key={d} className="py-1.5">
                {d}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-y-1.5">
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const date = iso(view.y, view.m, d);
              const disabled = date < MIN_DATE || blocked(date);
              const isEdge = !!rangeFrom && !!rangeTo && (date === rangeFrom || date === rangeTo);
              const inRange = !!rangeFrom && !!rangeTo && date > rangeFrom && date < rangeTo;
              const single = rangeFrom === date && !end;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={disabled}
                  onClick={() => pick(date)}
                  aria-pressed={isEdge || inRange || single}
                  className={cx(
                    "mx-auto h-[35px] w-full max-w-[66px] text-[13.5px] transition",
                    disabled && "cursor-not-allowed text-[#c4c4cb]",
                    !disabled && !isEdge && !inRange && !single && "rounded-lg text-ink hover:bg-panel",
                    (isEdge || single) && "rounded-lg bg-ink font-semibold text-white",
                    inRange && "rounded-none bg-[#e8e6eb] text-ink",
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
          {(existingNote.length > 0 || notice) && (
            <p className={cx("mt-3 text-[11px]", notice ? "text-danger" : "text-[#8e8e96]")}>
              {notice ?? `${existingNote.join(", ")} ${existing.length === 1 ? "is" : "are"} already unavailable`}
            </p>
          )}
        </div>

        {/* range chip */}
        <div className="mt-3.5 flex items-center gap-2.5 rounded-lg bg-[#f3f3f6] px-3.5 py-2.5 text-[13px] font-semibold text-ink">
          <CalendarDays size={14} strokeWidth={1.6} className="text-[#55555d]" />
          {rangeFrom && rangeTo ? (
            <>
              {rangeFrom === rangeTo ? fmtLong(rangeFrom) : `${fmtLong(rangeFrom)} – ${fmtLong(rangeTo)}`} · {total}{" "}
              {total === 1 ? "day" : "days"} unavailable
            </>
          ) : (
            <span className="font-normal text-muted">Select a day, or pick two dates for a range</span>
          )}
        </div>

        <label className="mt-4 block text-[12.5px] font-medium text-ink" htmlFor="u-note">
          Note for yourself <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="u-note"
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 40))}
          placeholder="e.g. Goa shoot"
          className="mt-2 h-10 w-full rounded-[10px] border border-[#e3e3e8] bg-white px-3.5 text-[13.5px] text-ink outline-none transition placeholder:text-[#a6a6ad] focus:border-ink focus:ring-1 focus:ring-ink"
        />

        {booked.length > 0 && (
          <div className="mt-4 rounded-xl bg-[#fdf3e7] px-4 py-3.5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-[#a45f0c]">
              <TriangleAlert size={14} strokeWidth={1.8} />
              {booked.length} booked {booked.length === 1 ? "call falls" : "calls fall"} on these days
            </p>
            <ul className="mt-2.5 flex flex-col gap-1.5 text-[12.5px] text-[#5a4a35]">
              {booked.map((b) => (
                <li key={b.name}>
                  <b className="font-semibold text-ink">{b.name}</b>
                  <span className="ml-3">{b.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[12px] leading-[17px] text-[#a45f0c]">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to
              pick another time.
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="h-[42px] rounded-[9px] border border-[#e3e3e8] bg-white px-6 text-[14px] font-semibold text-ink transition hover:bg-panel"
          >
            Cancel
          </button>
          <button
            disabled={!rangeFrom || !rangeTo}
            onClick={() => rangeFrom && rangeTo && onAdd({ from: rangeFrom, to: rangeTo, note: note.trim() })}
            className="h-[42px] rounded-[9px] bg-ink px-5 text-[14px] font-semibold text-white transition hover:bg-black disabled:bg-[#d4d4da]"
          >
            Add unavailable days
          </button>
        </div>
      </div>
    </Modal>
  );
}

function fmtShort(s: string) {
  return parse(s).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
