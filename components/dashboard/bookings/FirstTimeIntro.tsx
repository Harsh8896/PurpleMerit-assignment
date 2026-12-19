"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarClock, Gem } from "lucide-react";
import PageHeader from "../PageHeader";

/** C0 — Bookings: first-time intro (hero + get-started checklist). */
export default function FirstTimeIntro() {
  return (
    <div className="px-4 pb-24 pt-6 md:px-10 md:pt-[30px]">
      <PageHeader title="Bookings" subtitle="Get booked for 1:1 calls by fans and brands." />

      {/* hero */}
      <section className="relative mt-5 min-h-[400px] overflow-hidden rounded-[22px] bg-ink text-white">
        <div className="relative z-10 max-w-[690px] px-14 pb-12 pt-[54px]">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#a9a9b2]">Bookings · 1:1 calls</p>
          <h2 className="mt-[22px] text-[34px] font-semibold leading-[45px] tracking-[-0.02em]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="mt-6 max-w-[570px] text-[15px] leading-[25px] text-[#d2d2d9]">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and
            prices — and approve every request.
          </p>
          <Link
            href="/dashboard/bookings/availability"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-[10px] bg-white px-6 text-[14.5px] font-semibold text-ink transition hover:bg-[#f0f0f3]"
          >
            Set up bookings <ArrowUpRight size={15} strokeWidth={2} />
          </Link>
          <p className="mt-[26px] text-[12px] text-[#8e8e98]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        {/* art */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden min-[1360px]:block">
          {[404, 294, 174].map((d) => (
            <span
              key={d}
              style={{ width: d, height: d, left: `calc(100% - ${180}px - ${d / 2}px)`, top: `calc(50% - ${d / 2}px)` }}
              className="absolute rounded-full border border-[#2d2c34]"
            />
          ))}
          <div
            style={{ left: "calc(100% - 350px - 40px)", top: "calc(50% - 76px)", transform: "rotate(4deg)" }}
            className="absolute w-[280px] rounded-[14px] bg-white p-3.5 text-ink shadow-pop"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-panel text-[10px] text-muted">P</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-4">Priya Sharma</p>
                <p className="whitespace-nowrap text-[10.5px] text-muted">Video · 30 min · Thu 4:00 PM</p>
              </div>
              <span className="text-[14px] font-semibold">₹1,500</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <span className="grid h-8 place-items-center rounded-lg border border-line text-[12px] font-semibold">Decline</span>
              <span className="grid h-8 place-items-center rounded-lg bg-ink text-[12px] font-semibold text-white">Accept</span>
            </div>
          </div>
          <div
            style={{ left: "calc(100% - 260px)", top: "calc(50% + 72px)" }}
            className="absolute flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-ink shadow-pop"
          >
            <Gem size={12} strokeWidth={1.8} />
            Nike wants a collab call
          </div>
        </div>
      </section>

      {/* get started */}
      <section className="mt-5 overflow-hidden rounded-[16px] border border-[#e8e8ec]">
        <div className="flex h-[53px] items-center justify-between border-b border-[#eeeef1] px-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6a6a72]">
            Get started · 2 steps + 2 s optional
          </p>
          <p className="flex items-center gap-2 text-[12px] text-[#55555d]">
            <span className="h-[3px] w-[18px] rounded-full bg-[#e2e2e6]" />
            <span className="h-[3px] w-[18px] rounded-full bg-[#e2e2e6]" />
            <span className="ml-0.5">0 of 2 done</span>
          </p>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="border-b border-[#eeeef1] px-7 pb-8 pt-6 md:border-b-0 md:border-r">
            <StepBadge n={1} />
            <h3 className="mt-5 text-[16px] font-semibold tracking-[-0.005em] text-ink">Set your hours &amp; prices</h3>
            <p className="mt-2.5 text-[13.5px] leading-[21px] text-muted">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <Link
              href="/dashboard/bookings/availability"
              className="mt-6 inline-flex h-[42px] items-center gap-2.5 rounded-[10px] bg-ink px-4 text-[13.5px] font-semibold text-white transition hover:bg-black"
            >
              <CalendarClock size={14} strokeWidth={1.8} />
              Set hours &amp; prices
            </Link>
          </div>
          <div className="px-7 pb-8 pt-6">
            <StepBadge n={2} />
            <h3 className="mt-5 flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.005em] text-ink">
              Let AI take brand calls
              <span className="rounded-full bg-[#f3f3f6] px-2.5 py-[3px] text-[11px] font-medium text-[#55555d]">
                Optional
              </span>
            </h3>
            <p className="mt-2.5 max-w-[460px] text-[13.5px] leading-[21px] text-muted">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StepBadge({ n }: { n: number }) {
  return (
    <span className="grid h-[30px] w-[30px] place-items-center rounded-[8px] bg-[#f3f3f8] text-[12.5px] font-medium text-ink">
      {n}
    </span>
  );
}
