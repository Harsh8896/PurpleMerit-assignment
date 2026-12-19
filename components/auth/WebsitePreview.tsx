"use client";

import { useState } from "react";
import { DM_Sans, Figtree, Urbanist } from "next/font/google";
import { Check, CreditCard, Image as ImageIcon, Link2, Send } from "lucide-react";
import { cx } from "./ui";
import { saveCreator, useCreator, type SiteColor, type SiteFont } from "@/lib/session";

const figtree = Figtree({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const urbanist = Urbanist({ subsets: ["latin"], display: "swap" });

const COLORS: Record<SiteColor, { label: string; hex: string; dark: string }> = {
  purple: { label: "Purple", hex: "#5b3cf5", dark: "#4a2fd6" },
  charcoal: { label: "Charcoal", hex: "#111114", dark: "#000000" },
  orange: { label: "Orange", hex: "#f2591f", dark: "#d94a14" },
  red: { label: "Red", hex: "#dc3a2b", dark: "#c22e20" },
};

const FONTS: SiteFont[] = ["Geist", "Figtree", "DM Sans", "Urbanist"];

function fontFamily(f: SiteFont) {
  switch (f) {
    case "Figtree":
      return figtree.style.fontFamily;
    case "DM Sans":
      return dmSans.style.fontFamily;
    case "Urbanist":
      return urbanist.style.fontFamily;
    default:
      return "var(--font-inter), system-ui, sans-serif";
  }
}

export default function WebsitePreview({ onDone }: { onDone: () => void }) {
  const creator = useCreator();
  const [color, setColor] = useState<SiteColor>(creator.color);
  const [font, setFont] = useState<SiteFont>(creator.font);
  const accent = COLORS[color];

  function finish() {
    saveCreator({ color, font });
    onDone();
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1440px] px-6 pb-16 pt-10 lg:px-12">
        <header className="text-center">
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.015em] text-ink">Here&rsquo;s your website</h1>
          <p className="mt-1.5 text-[14px] text-muted">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.56fr)_minmax(0,1fr)]">
          {/* ───────── browser mock ───────── */}
          <section
            aria-label="Website preview"
            className="overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:h-[760px]"
          >
            <div className="flex h-10 items-center gap-2 border-b border-line-soft bg-[#f6f6f7] px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-[#dcdce0]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#dcdce0]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#dcdce0]" />
              <span className="ml-3 rounded-md bg-white px-3 py-1 text-[11px] text-muted">
                creators.app/{creator.username}
              </span>
            </div>
            <SiteMock accent={accent} font={font} name={`${creator.firstName} ${creator.lastName}`.trim()} avatar={creator.avatar} />
          </section>

          {/* ───────── customise ───────── */}
          <aside className="flex flex-col gap-4">
            <section className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <h2 className="text-[17px] font-semibold text-ink">Make it yours</h2>
              <p className="mt-2 text-[13px] text-muted">Pick a look for your site. You can change this anytime.</p>

              <p className="mt-6 text-[12px] font-medium text-muted">Color</p>
              <div role="radiogroup" aria-label="Color" className="mt-3 flex gap-5">
                {(Object.keys(COLORS) as SiteColor[]).map((k) => (
                  <button
                    key={k}
                    role="radio"
                    aria-checked={color === k}
                    onClick={() => setColor(k)}
                    className="flex flex-col items-center gap-2"
                  >
                    <span
                      className={cx(
                        "grid h-9 w-9 place-items-center rounded-full ring-offset-[3px] transition",
                        color === k ? "ring-2 ring-ink" : "ring-0 hover:ring-2 hover:ring-line",
                      )}
                      style={{ background: COLORS[k].hex }}
                    >
                      {color === k && <Check size={14} className="text-white" strokeWidth={3} />}
                    </span>
                    <span className="text-[11px] text-muted">{COLORS[k].label}</span>
                  </button>
                ))}
              </div>

              <p className="mt-7 text-[12px] font-medium text-muted">Font</p>
              <div role="radiogroup" aria-label="Font" className="mt-3 flex flex-col gap-2.5">
                {FONTS.map((f) => (
                  <button
                    key={f}
                    role="radio"
                    aria-checked={font === f}
                    onClick={() => setFont(f)}
                    className={cx(
                      "flex h-[44px] items-center gap-3 rounded-lg px-4 text-left text-[13px] transition",
                      font === f
                        ? "border-[1.5px] border-ink bg-white text-ink"
                        : "border border-transparent bg-[#efeeea] text-ink hover:bg-[#e8e7e2]",
                    )}
                  >
                    <span className="text-[12px] text-muted">Aa</span>
                    <span style={{ fontFamily: fontFamily(f) }}>{f}</span>
                  </button>
                ))}
              </div>
            </section>

            <ul className="space-y-4 rounded-2xl border border-line bg-white p-6 text-[13px] text-ink shadow-card">
              <li className="flex items-center gap-3">
                <ImageIcon size={14} strokeWidth={1.5} className="text-muted" />
                Post exclusive content for your subscribers
              </li>
              <li className="flex items-center gap-3">
                <CreditCard size={14} strokeWidth={1.5} className="text-muted" />
                Sell memberships &amp; one-off unlocks
              </li>
              <li className="flex items-center gap-3">
                <Link2 size={14} strokeWidth={1.5} className="text-muted" />
                Replace every other bio link with this one
              </li>
            </ul>
          </aside>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            onClick={finish}
            style={{ background: "#5b3cf5" }}
            className="h-[52px] rounded-[10px] px-8 text-[14px] font-semibold text-white transition hover:brightness-90"
          >
            Complete Building the Website
          </button>
          <button
            onClick={onDone}
            className="h-[52px] rounded-[10px] border border-line bg-[#f7f6f4] px-8 text-[14px] font-medium text-ink transition hover:bg-[#efeeea]"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}

/* ───────────────────────── mini-site mock ───────────────────────── */

function Ph({ className, dark, children }: { className?: string; dark?: boolean; children?: React.ReactNode }) {
  return (
    <div className={cx("grid place-items-center", dark ? "bg-[#4a4a4c] text-white" : "bg-[#cfcfd1] text-[#8e8e92]", className)}>
      {children ?? <ImageIcon size={14} strokeWidth={1.5} />}
    </div>
  );
}

function SiteMock({
  accent,
  font,
  name,
  avatar,
}: {
  accent: { hex: string; dark: string };
  font: SiteFont;
  name: string;
  avatar?: string | null;
}) {
  return (
    <div style={{ fontFamily: fontFamily(font) }} className="h-[calc(100%-40px)] overflow-y-auto bg-white pb-6 text-ink">
      {/* nav */}
      <div className="flex items-center justify-between border-b border-line-soft px-6 py-3 text-[12px]">
        <div className="flex gap-5">
          <span className="border-b-2 border-ink pb-1 font-medium">Home</span>
          <span className="text-muted">Exclusive</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Log In</span>
          <span style={{ background: accent.hex }} className="rounded-md px-3.5 py-1.5 font-medium text-white">
            Join
          </span>
          <Send size={13} className="text-muted" />
        </div>
      </div>

      <div className="grid grid-cols-[240px_minmax(0,1fr)_210px] gap-5 px-6 pt-6">
        {/* profile */}
        <div>
          <div className="relative h-[240px] overflow-hidden rounded-xl bg-gradient-to-b from-[#f4b183] via-[#d98a76] to-[#3c2b33]">
            <div className="absolute bottom-0 left-1/2 h-[150px] w-[70px] -translate-x-1/2 rounded-t-full bg-[#1d1519]/80" />
          </div>
          <div className="-mt-7 flex flex-col items-center text-center">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt=""
                style={{ borderColor: accent.hex }}
                className="h-14 w-14 rounded-full border-2 object-cover ring-2 ring-white"
              />
            ) : (
              <span
                style={{ borderColor: accent.hex }}
                className="h-14 w-14 rounded-full border-2 bg-gradient-to-br from-[#e9c6b4] to-[#8a5b4a] ring-2 ring-white"
              />
            )}
            <p className="mt-1.5 text-[13px] font-semibold">
              {name}
            </p>
            <p className="mt-1 text-[10px] leading-[14px] text-muted">
              Yoga teacher &amp; wellness coach — educating advocate. Sharing what&rsquo;s helping me build a life that
              feels good.
            </p>
            <div className="mt-3 flex w-full gap-2">
              <span style={{ background: accent.hex }} className="flex-1 rounded-md py-1.5 text-[10px] font-medium text-white">
                Send Enquiry
              </span>
              <span className="flex-1 rounded-md border border-line py-1.5 text-[10px] font-medium">Connect</span>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-line-soft p-3">
            <p className="text-[11px] font-semibold">Highlights</p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="h-9 rounded bg-[#f1f1f3]" />
              ))}
            </div>
          </div>
        </div>

        {/* feed */}
        <div>
          <div className="flex gap-1.5 text-[10px]">
            <span className="rounded-full bg-ink px-2.5 py-1 text-white">All</span>
            <span className="rounded-full border border-line px-2.5 py-1">Members Only</span>
            <span className="rounded-full border border-line px-2.5 py-1">Public</span>
          </div>
          <p className="mt-3 text-[10px] font-medium text-muted">Recent</p>
          <div className="mt-2 grid h-[210px] grid-cols-[2fr_1fr_1fr] grid-rows-2 gap-1.5">
            <Ph className="row-span-2 rounded-md" />
            <Ph className="rounded-md" />
            <Ph className="rounded-md" />
            <Ph className="rounded-md" />
            <Ph dark className="rounded-md text-[12px] font-medium">+3</Ph>
          </div>
          <p className="mt-2 text-[10px] font-medium">Sunday market haul + what&rsquo;s in my studio bag this week</p>
          <p className="mt-3 text-[10px] leading-[14px] text-muted">
            Three things I wish someone told me before my first year of teaching yoga: your body will not look like your
            students&rsquo; bodies, that is a feature, not a bug…
          </p>
          <div className="mt-3 grid h-[200px] grid-cols-[2fr_1fr] grid-rows-2 gap-1.5">
            <Ph className="row-span-2 rounded-md" />
            <Ph className="rounded-md" />
            <Ph className="rounded-md" />
          </div>
          <p className="mt-2 text-[10px] font-medium">Studio shoot</p>
        </div>

        {/* right rail */}
        <div className="space-y-3">
          <div
            style={{ background: accent.hex }}
            className="relative overflow-hidden rounded-xl p-3 text-white"
          >
            <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-black/25" />
            <span className="relative rounded bg-white/20 px-1.5 py-0.5 text-[8px] font-medium tracking-wide">
              ● UPCOMING
            </span>
            <p className="relative mt-14 text-[13px] font-semibold leading-4">
              Live Q&amp;A: Building a Slow Morning Routine
            </p>
            <span className="relative mt-3 inline-block rounded bg-white px-2 py-1 text-[9px] font-medium text-ink">
              Set Reminder
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-semibold">Subscriptions</span>
            <span className="text-muted">View all ›</span>
          </div>
          {[
            { name: "Community", price: "₹199", note: "Community posts & chat" },
            { name: "Inner Circle", price: "₹599", note: "Everything + 1:1 monthly" },
          ].map((t) => (
            <div key={t.name} className="rounded-xl border border-line p-3">
              <p className="text-[10px] font-semibold">{t.name}</p>
              <p className="mt-1 text-[14px] font-bold">
                {t.price}
                <span className="ml-1 text-[9px] font-normal text-muted">/mo</span>
              </p>
              <p className="mt-0.5 text-[9px] text-muted">{t.note}</p>
              <span
                style={{ background: accent.hex }}
                className="mt-2 block rounded-md py-1.5 text-center text-[10px] font-medium text-white"
              >
                Subscribe
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
