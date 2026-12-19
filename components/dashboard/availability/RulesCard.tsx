"use client";

import Select from "../Select";
import { RECOMMENDED_RULES, type Rules } from "@/lib/bookings";

const BREAKS = [0, 5, 10, 15, 30, 45].map((v) => ({ value: v, label: v === 0 ? "No break" : `${v} min` }));
const NOTICE = [1, 2, 6, 12, 24, 48].map((v) => ({ value: v, label: v === 1 ? "1 hour" : `${v} hours` }));
const AHEAD = [7, 14, 30, 60, 90].map((v) => ({ value: v, label: `${v} days ahead` }));

export function RulesCard({ rules, onChange }: { rules: Rules; onChange: (r: Rules) => void }) {
  const isRecommended =
    rules.breakMin === RECOMMENDED_RULES.breakMin &&
    rules.noticeHrs === RECOMMENDED_RULES.noticeHrs &&
    rules.aheadDays === RECOMMENDED_RULES.aheadDays;

  return (
    <section className="rounded-[14px] border border-[#e6e6ea] bg-white p-[22px]">
      <h2 className="text-[15px] font-semibold text-ink">Booking rules</h2>
      <p className="mt-2 text-[12px] text-muted">Recommended settings — most creators keep these.</p>

      <div className="mt-4 flex flex-col gap-3.5">
        <Row label="Break between calls">
          <Select
            label="Break between calls"
            value={rules.breakMin}
            options={BREAKS}
            onChange={(v) => onChange({ ...rules, breakMin: v })}
          />
        </Row>
        <Row label="Notice before a booking">
          <Select
            label="Notice before a booking"
            value={rules.noticeHrs}
            options={NOTICE}
            onChange={(v) => onChange({ ...rules, noticeHrs: v })}
          />
        </Row>
        <Row label="Book up to">
          <Select
            label="Book up to"
            value={rules.aheadDays}
            options={AHEAD}
            onChange={(v) => onChange({ ...rules, aheadDays: v })}
          />
        </Row>
      </div>

      <button
        onClick={() => onChange(RECOMMENDED_RULES)}
        disabled={isRecommended}
        className="mt-4 text-[12px] font-semibold text-ink transition hover:underline disabled:cursor-default disabled:no-underline"
      >
        Reset to recommended
      </button>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] text-ink">{label}</span>
      {children}
    </div>
  );
}

export function BarterCard() {
  return (
    <section className="rounded-[14px] border border-[#e6e6ea] bg-white p-[22px]">
      <h2 className="text-[15px] font-semibold text-ink">Barter collaborations</h2>
      <p className="mt-2 text-[12px] leading-[17px] text-muted">
        Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower
        count.
      </p>
      <p className="mt-3.5 flex items-center gap-2 text-[12.5px] font-semibold text-ink">
        <span className="h-[7px] w-[7px] rounded-full bg-ink" />
        Available to you — under 10,000 Instagram followers
      </p>
      <p className="mt-3 text-[12px] leading-[17px] text-muted">
        AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
      </p>
    </section>
  );
}
