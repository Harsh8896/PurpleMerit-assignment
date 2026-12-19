"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Plus, Shield, Trash2, X } from "lucide-react";
import Select, { type Option } from "../Select";
import { cx } from "@/components/auth/ui";
import {
  DAY_NAME,
  DAY_ORDER,
  fmtRange,
  fmtTime,
  sameRanges,
  type DayHours,
  type DayKey,
  type Range,
} from "@/lib/bookings";

type Days = Record<DayKey, DayHours>;

type Editor = { day: DayKey; index: number | null; start: number; end: number };

const STEP = 30;
const TIMES = Array.from({ length: 48 }, (_, i) => i * STEP); // 12:00 AM … 11:30 PM
const DEFAULT_RANGE: Range = { start: 10 * 60, end: 18 * 60 };

function nextFreeRange(ranges: Range[]): Range {
  if (ranges.length === 0) return DEFAULT_RANGE;
  const lastEnd = Math.max(...ranges.map((r) => r.end));
  const start = Math.min(lastEnd + 60, 22 * 60);
  return { start, end: Math.min(start + 120, 23 * 60 + 30) };
}

export default function WeeklyHours({ days, onChange }: { days: Days; onChange: (d: Days) => void }) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [copyFor, setCopyFor] = useState<DayKey | null>(null);

  function setDay(day: DayKey, next: DayHours) {
    onChange({ ...days, [day]: next });
  }

  function toggleDay(day: DayKey) {
    const d = days[day];
    if (d.enabled) {
      if (editor?.day === day) setEditor(null);
      setDay(day, { ...d, enabled: false });
    } else {
      setDay(day, { enabled: true, ranges: d.ranges.length ? d.ranges : [DEFAULT_RANGE] });
    }
  }

  function startAdd(day: DayKey) {
    const r = nextFreeRange(days[day].ranges);
    setEditor({ day, index: null, start: r.start, end: r.end });
    setCopyFor(null);
  }

  function startEdit(day: DayKey, index: number) {
    const r = days[day].ranges[index];
    setEditor({ day, index, start: r.start, end: r.end });
    setCopyFor(null);
  }

  function commit() {
    if (!editor) return;
    const d = days[editor.day];
    const ranges = [...d.ranges];
    const next = { start: editor.start, end: editor.end };
    if (editor.index === null) ranges.push(next);
    else ranges[editor.index] = next;
    ranges.sort((a, b) => a.start - b.start);
    setDay(editor.day, { ...d, ranges });
    setEditor(null);
  }

  function removeEditing() {
    if (!editor || editor.index === null) return;
    const d = days[editor.day];
    const ranges = d.ranges.filter((_, i) => i !== editor.index);
    setDay(editor.day, ranges.length ? { ...d, ranges } : { enabled: false, ranges: [] });
    setEditor(null);
  }

  return (
    <section className="rounded-[14px] border border-[#e6e6ea] bg-white px-6 pb-6 pt-[22px]">
      <h2 className="text-[16px] font-semibold tracking-[-0.005em] text-ink">Weekly hours</h2>
      <p className="mt-2 max-w-[640px] text-[13px] leading-[18px] text-muted">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your
        AI agent’s hours while it’s on.
      </p>

      <ul className="mt-5">
        {DAY_ORDER.map((key, i) => {
          const d = days[key];
          const isEditing = editor?.day === key;
          return (
            <li
              key={key}
              className={cx(
                "relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-0 py-[12px] sm:grid-cols-[152px_minmax(0,1fr)_auto]",
                i > 0 && "border-t border-[#e6e6ea]",
              )}
            >
              <label className="flex h-[34px] cursor-pointer items-center gap-3.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={d.enabled}
                  aria-label={`${DAY_NAME[key]} available`}
                  onClick={() => toggleDay(key)}
                  className={cx(
                    "grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition",
                    d.enabled ? "border-ink bg-ink text-white" : "border-[#c9c9d0] bg-white hover:border-[#9a9aa2]",
                  )}
                >
                  {d.enabled && <Check size={12} strokeWidth={3} />}
                </button>
                <span
                  onClick={() => toggleDay(key)}
                  className={cx("text-[14px]", d.enabled ? "font-semibold text-ink" : "font-medium text-[#a0a0a8]")}
                >
                  {DAY_NAME[key]}
                </span>
              </label>

              <div className="col-span-2 row-start-2 mt-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mt-0">
                {d.enabled ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      {d.ranges.map((r, idx) => (
                        <button
                          key={`${r.start}-${r.end}`}
                          type="button"
                          onClick={() => startEdit(key, idx)}
                          aria-label={`Edit ${fmtRange(r)}`}
                          className={cx(
                            "h-[34px] whitespace-nowrap rounded-lg border bg-white px-3 text-[13px] font-medium text-ink transition hover:border-[#b9b9c1]",
                            isEditing && editor?.index === idx ? "border-ink" : "border-[#e3e3e8]",
                          )}
                        >
                          {fmtRange(r)}
                        </button>
                      ))}
                      {!(isEditing && editor?.index === null) && (
                        <button
                          type="button"
                          onClick={() => startAdd(key)}
                          aria-label={`Add hours on ${DAY_NAME[key]}`}
                          className="grid h-[34px] w-[30px] place-items-center rounded-lg border border-[#e3e3e8] bg-white text-ink transition hover:bg-panel"
                        >
                          <Plus size={14} strokeWidth={1.8} />
                        </button>
                      )}
                    </div>
                    {isEditing && editor && (
                      <InlineEditor
                        editor={editor}
                        ranges={d.ranges}
                        onChange={setEditor}
                        onCommit={commit}
                        onCancel={() => setEditor(null)}
                        onRemove={editor.index !== null ? removeEditing : undefined}
                      />
                    )}
                  </>
                ) : (
                  <span className="flex h-[34px] items-center text-[13px] text-[#9a9aa2]">Unavailable</span>
                )}
              </div>

              <div className="relative col-start-2 row-start-1 flex h-[34px] items-center sm:col-start-3">
                <button
                  type="button"
                  onClick={() => setCopyFor(copyFor === key ? null : key)}
                  aria-haspopup="dialog"
                  aria-expanded={copyFor === key}
                  className={cx(
                    "text-[12px] transition hover:text-ink",
                    copyFor === key ? "font-semibold text-ink" : d.enabled ? "text-muted" : "text-[#a0a0a8]",
                  )}
                >
                  Copy
                </button>
                {copyFor === key && (
                  <CopyPopover
                    source={key}
                    days={days}
                    onClose={() => setCopyFor(null)}
                    onApply={(targets) => {
                      const next = { ...days };
                      targets.forEach((t) => {
                        next[t] = { enabled: true, ranges: days[key].ranges.map((r) => ({ ...r })) };
                      });
                      onChange(next);
                      setCopyFor(null);
                    }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 flex items-start gap-3 rounded-[10px] bg-[#f5f5f8] px-4 py-3.5 text-[12px] leading-[18px] text-[#3d3d44]">
        <Shield size={13} strokeWidth={1.6} className="mt-[3px] shrink-0 text-[#6b6b72]" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your
        approval, and unanswered requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}

/* ───────────────────────── inline editor (C25) ───────────────────────── */

function InlineEditor({
  editor,
  ranges,
  onChange,
  onCommit,
  onCancel,
  onRemove,
}: {
  editor: Editor;
  ranges: Range[];
  onChange: (e: Editor) => void;
  onCommit: () => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const others = editor.index === null ? ranges : ranges.filter((_, i) => i !== editor.index);
  const inUse = (t: number) => others.some((r) => t >= r.start && t < r.end);

  const startOptions: Option<number>[] = TIMES.map((t) => ({
    value: t,
    label: fmtTime(t),
    hint: inUse(t) ? "In use" : undefined,
    disabled: inUse(t),
  }));
  const endOptions: Option<number>[] = TIMES.filter((t) => t > 0).map((t) => ({
    value: t,
    label: fmtTime(t),
    disabled: t <= editor.start || others.some((r) => editor.start < r.end && t > r.start),
  }));

  const valid =
    editor.end > editor.start &&
    !inUse(editor.start) &&
    !others.some((r) => editor.start < r.end && editor.end > r.start);

  // Enter confirms, Esc cancels
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!wrapRef.current) return;
      if (e.key === "Enter" && valid && !(e.target as HTMLElement).closest('[role="listbox"]')) {
        // let option clicks / buttons behave natively
        if ((e.target as HTMLElement).tagName === "BUTTON") return;
        onCommit();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [valid, onCommit]);

  return (
    <div ref={wrapRef} className="mt-2 inline-flex items-center gap-2 rounded-[10px] bg-[#f3f3f6] p-1">
      <Select
        value={editor.start}
        options={startOptions}
        label="Start time"
        variant="time"
        align="left"
        scrollToSelected
        maxHeight={236}
        menuClassName="w-[168px]"
        footer="Times already in your hours are greyed out."
        onChange={(v) => onChange({ ...editor, start: v, end: editor.end <= v ? Math.min(v + 60, 23 * 60 + 30) : editor.end })}
      />
      <span className="text-[#8e8e96]">–</span>
      <Select
        value={editor.end}
        options={endOptions}
        label="End time"
        variant="time"
        align="left"
        scrollToSelected
        maxHeight={236}
        menuClassName="w-[168px]"
        onChange={(v) => onChange({ ...editor, end: v })}
      />
      <button
        type="button"
        onClick={onCommit}
        disabled={!valid}
        aria-label="Save hours"
        className="grid h-9 w-9 place-items-center rounded-lg bg-ink text-white transition hover:bg-black disabled:bg-[#d4d4da]"
      >
        <Check size={15} strokeWidth={2.4} />
      </button>
      <button
        type="button"
        onClick={onCancel}
        aria-label="Cancel"
        className="grid h-9 w-9 place-items-center rounded-lg bg-[#e8e8ec] text-[#55555d] transition hover:bg-[#dddde3]"
      >
        <X size={15} strokeWidth={2} />
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove these hours"
          className="grid h-9 w-9 place-items-center rounded-lg text-[#c0392b] transition hover:bg-[#fdecea]"
        >
          <Trash2 size={15} strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}

/* ───────────────────────── copy popover (C26 / C26b) ───────────────────────── */

function CopyPopover({
  source,
  days,
  onClose,
  onApply,
}: {
  source: DayKey;
  days: Days;
  onClose: () => void;
  onApply: (targets: DayKey[]) => void;
}) {
  const src = days[source];
  const targets = DAY_ORDER.filter((d) => d !== source);
  const same = (d: DayKey) => days[d].enabled && sameRanges(days[d].ranges, src.ranges);
  const sameDays = targets.filter(same);

  const [picked, setPicked] = useState<DayKey[]>(() => targets.filter((d) => days[d].enabled && !same(d)));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest("[aria-haspopup='dialog']")) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose]);

  const hoursLabel = src.ranges.length ? src.ranges.map(fmtRange).join(", ") : "No hours set";
  const short = (d: DayKey) => DAY_NAME[d].slice(0, 3);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Copy ${DAY_NAME[source]}'s hours`}
      className="anim-pop absolute right-0 top-[calc(100%+6px)] z-40 w-[280px] rounded-[14px] border border-[#e6e6ea] bg-white p-4 shadow-pop"
    >
      <h3 className="text-[14px] font-semibold text-ink">Copy {DAY_NAME[source]}’s hours to</h3>
      <p className="mt-1 text-[12px] text-muted">{hoursLabel}</p>

      {sameDays.length > 0 && (
        <p className="mt-3 rounded-lg bg-[#f5f5f8] px-3 py-2 text-[11.5px] leading-4 text-[#55555d]">
          {listDays(sameDays.map(short))} already have{sameDays.length === 1 ? "s" : ""} these hours — nothing to copy
          there.
        </p>
      )}

      <ul className="mt-3 flex flex-col">
        {targets.map((d) => {
          const isSame = same(d);
          const checked = picked.includes(d);
          return (
            <li key={d}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={isSame}
                onClick={() => setPicked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))}
                className="flex h-9 w-full items-center gap-3 rounded-md text-left text-[13.5px] disabled:cursor-not-allowed"
              >
                <span
                  className={cx(
                    "grid h-[18px] w-[18px] place-items-center rounded-[5px] border transition",
                    isSame
                      ? "border-[#dcdce2] bg-[#f1f1f4]"
                      : checked
                        ? "border-ink bg-ink text-white"
                        : "border-[#c9c9d0] bg-white",
                  )}
                >
                  {checked && !isSame && <Check size={12} strokeWidth={3} />}
                </span>
                <span className={cx("flex-1", isSame ? "text-[#a0a0a8]" : "text-ink")}>{DAY_NAME[d]}</span>
                {isSame ? (
                  <span className="text-[11px] text-[#a0a0a8]">Same hours</span>
                ) : !days[d].enabled ? (
                  <span className="text-[11px] text-[#8e8e96]">Turns it on</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-2 text-[11px] text-[#8e8e96]">Replaces the hours on the days you pick.</p>
      <div className="mt-3 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-lg border border-[#e3e3e8] bg-white px-4 text-[13px] font-semibold text-ink transition hover:bg-panel"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={picked.length === 0}
          onClick={() => onApply(picked)}
          className="h-9 rounded-lg bg-ink px-4 text-[13px] font-semibold text-white transition hover:bg-black disabled:bg-[#d4d4da]"
        >
          {picked.length === 0
            ? "Nothing to copy"
            : picked.length === 1
              ? `Copy to ${DAY_NAME[picked[0]]}`
              : `Copy to ${picked.length} days`}
        </button>
      </div>
    </div>
  );
}

function listDays(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
