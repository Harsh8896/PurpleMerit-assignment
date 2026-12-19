"use client";

import { createStore } from "./store";

/* ───────────────────────── types ───────────────────────── */

export type CallKind = "video" | "voice";
export type Phase = "default" | "soon" | "live"; // demo clock: 2h15m · 8 min · live

export type CallRequest = {
  id: string;
  source: "fan" | "brand";
  weekday: string; // THU
  day: number; // 8
  startMin: number;
  timeRange: string; // "4:00 – 4:30 PM"
  name: string;
  handle: string;
  note: string; // "First-time booking" / "Booked 2 calls before"
  kind: CallKind;
  minutes: number;
  price: number;
  respondIn: string;
  when: string; // "Thu, Oct 8 · 4:00 – 4:30 PM"
  whenLong: string; // "Thu, Oct 8 · 4:00 – 4:30 PM IST"
  shortWhen: string; // "Thu, Oct 8 · 4:00 PM"
  conflict?: string;
  message?: string;
  fanSince?: string;
  firstTime?: boolean;
};

export type UpcomingCall = {
  id: string;
  name: string;
  weekday: string; // TODAY | WED | SAT
  day: number;
  startMin: number;
  time: string;
  kind: CallKind;
  minutes: number;
  price: number;
};

export type Range = { start: number; end: number }; // minutes from midnight
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type DayHours = { enabled: boolean; ranges: Range[] };
export type Unavailable = { id: string; from: string; to: string; note: string }; // ISO yyyy-mm-dd

export type Rules = { breakMin: number; noticeHrs: number; aheadDays: number };

export type Availability = {
  days: Record<DayKey, DayHours>;
  tz: string;
  unavailable: Unavailable[];
  rules: Rules;
};

export type PriceRow = { minutes: number; enabled: boolean; price: number };
export type Pricing = { video: PriceRow[]; voice: PriceRow[] };

export const DEFAULT_PRICING: Pricing = {
  video: [
    { minutes: 15, enabled: true, price: 900 },
    { minutes: 30, enabled: true, price: 1500 },
    { minutes: 60, enabled: false, price: 2800 },
  ],
  voice: [
    { minutes: 15, enabled: true, price: 800 },
    { minutes: 30, enabled: true, price: 1200 },
    { minutes: 60, enabled: false, price: 2200 },
  ],
};

export const DAY_ORDER: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const DAY_NAME: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export const RECOMMENDED_RULES: Rules = { breakMin: 15, noticeHrs: 24, aheadDays: 30 };

const h = (hr: number, min = 0) => hr * 60 + min;

export const DEFAULT_AVAILABILITY: Availability = {
  days: {
    mon: { enabled: true, ranges: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
    tue: { enabled: true, ranges: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
    wed: { enabled: true, ranges: [{ start: h(10), end: h(18) }] },
    thu: { enabled: true, ranges: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
    fri: { enabled: true, ranges: [{ start: h(10), end: h(16) }] },
    sat: { enabled: true, ranges: [{ start: h(11), end: h(14) }] },
    sun: { enabled: false, ranges: [] },
  },
  tz: "Asia/Kolkata (IST)",
  unavailable: [{ id: "u1", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

/* ───────────────────────── seed data ───────────────────────── */

export const SEED_REQUESTS: CallRequest[] = [
  {
    id: "r-priya",
    source: "fan",
    weekday: "THU",
    day: 8,
    startMin: h(16),
    timeRange: "4:00 – 4:30 PM",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    note: "First-time booking",
    kind: "video",
    minutes: 30,
    price: 1500,
    respondIn: "Respond in 22h",
    when: "Thu, Oct 8 · 4:00 – 4:30 PM",
    whenLong: "Thu, Oct 8 · 4:00 – 4:30 PM IST",
    shortWhen: "Thu, Oct 8 · 4:00 PM",
    conflict: "1 other request for this time · the first one you accept gets the slot",
    message:
      "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    fanSince: "Fan since Aug 2026",
    firstTime: true,
  },
  {
    id: "r-rohan",
    source: "fan",
    weekday: "FRI",
    day: 9,
    startMin: h(11),
    timeRange: "11:00 – 11:15 AM",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    note: "Booked 2 calls before",
    kind: "voice",
    minutes: 15,
    price: 800,
    respondIn: "Respond in 40h",
    when: "Fri, Oct 9 · 11:00 – 11:15 AM",
    whenLong: "Fri, Oct 9 · 11:00 – 11:15 AM IST",
    shortWhen: "Fri, Oct 9 · 11:00 AM",
    message: "Quick fitness Q&A, following up on your last reel.",
    fanSince: "Fan since Jun 2026",
  },
  {
    id: "r-nike",
    source: "brand",
    weekday: "MON",
    day: 12,
    startMin: h(15),
    timeRange: "3:00 – 3:30 PM",
    name: "Nike India",
    handle: "@nike.india",
    note: "Brand · Collab call",
    kind: "video",
    minutes: 30,
    price: 5000,
    respondIn: "Respond in 30h",
    when: "Mon, Oct 12 · 3:00 – 3:30 PM",
    whenLong: "Mon, Oct 12 · 3:00 – 3:30 PM IST",
    shortWhen: "Mon, Oct 12 · 3:00 PM",
    message: "We’d love to talk about an upcoming running-gear collab with you.",
    fanSince: "Brand partner",
  },
];

export const SEED_CALLS: UpcomingCall[] = [
  { id: "c-kabir", name: "Kabir Singh", weekday: "TODAY", day: 5, startMin: h(16), time: "4:00 – 4:30 PM", kind: "video", minutes: 30, price: 1500 },
  { id: "c-ananya", name: "Ananya Rao", weekday: "WED", day: 7, startMin: h(18), time: "6:00 – 6:15 PM", kind: "voice", minutes: 15, price: 800 },
  { id: "c-meera", name: "Meera Iyer", weekday: "SAT", day: 10, startMin: h(12), time: "12:00 – 12:30 PM", kind: "video", minutes: 30, price: 1500 },
];

/* ───────────────────────── store ───────────────────────── */

type BookingsState = {
  setupDone: boolean; // false → "first-time" intro
  requests: CallRequest[];
  calls: UpcomingCall[];
  availability: Availability;
  pricing: Pricing;
  phase: Phase;
  upcomingNotifDismissed: boolean;
  liveNotifDismissed: boolean;
};

const initial: BookingsState = {
  setupDone: false,
  requests: SEED_REQUESTS,
  calls: SEED_CALLS,
  availability: DEFAULT_AVAILABILITY,
  pricing: DEFAULT_PRICING,
  phase: "default",
  upcomingNotifDismissed: false,
  liveNotifDismissed: false,
};

export const bookings = createStore<BookingsState>("creators.app/bookings", initial, [
  "setupDone",
  "requests",
  "calls",
  "availability",
  "pricing",
]);

/* ───────────────────────── formatting ───────────────────────── */

export function fmtTime(min: number, withMeridiem = true) {
  const hr24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const mer = hr24 >= 12 ? "PM" : "AM";
  const hr12 = hr24 % 12 === 0 ? 12 : hr24 % 12;
  return `${hr12}:${String(m).padStart(2, "0")}${withMeridiem ? ` ${mer}` : ""}`;
}

/** "10:00 AM – 1:00 PM" (drops the first meridiem when both match, as in the design: "3:00 – 6:00 PM"). */
export function fmtRange(r: Range) {
  const sameMer = r.start >= 720 === r.end >= 720 && r.end < 1440;
  return sameMer ? `${fmtTime(r.start, false)} – ${fmtTime(r.end)}` : `${fmtTime(r.start)} – ${fmtTime(r.end)}`;
}

export function fmtRupees(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

export function sameRanges(a: Range[], b: Range[]) {
  return a.length === b.length && a.every((r, i) => r.start === b[i].start && r.end === b[i].end);
}

export const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function sortCalls(calls: UpcomingCall[]) {
  return [...calls].sort((a, b) => a.day * 10000 + a.startMin - (b.day * 10000 + b.startMin));
}

export function requestToCall(r: CallRequest): UpcomingCall {
  return {
    id: `c-${r.id}`,
    name: r.name,
    weekday: r.weekday,
    day: r.day,
    startMin: r.startMin,
    time: r.timeRange,
    kind: r.kind,
    minutes: r.minutes,
    price: r.price,
  };
}
