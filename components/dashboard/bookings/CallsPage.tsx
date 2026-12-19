"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  Clock,
  Gem,
  Link2,
  MoreHorizontal,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  ArrowUpRight,
  Check,
} from "lucide-react";
import PageHeader from "../PageHeader";
import DeclineModal from "./DeclineModal";
import ConfirmModal from "./ConfirmModal";
import SidePanel, { type PanelData } from "./SidePanel";
import LobbyModal from "../LobbyModal";
import { Initial, KindIcon, OutlineBtn, Pill, SectionLabel, SolidBtn, kindLabel } from "./parts";
import { cx } from "@/components/auth/ui";
import {
  bookings,
  fmtRupees,
  fmtTime,
  requestToCall,
  SEED_REQUESTS,
  sortCalls,
  type CallRequest,
  type Phase,
  type UpcomingCall,
} from "@/lib/bookings";
import { showToast } from "@/lib/toast";
import { useCreator } from "@/lib/session";

type Tab = "fans" | "brands";

/** C1 / C23 / C32 / C36 / C48 / C49 / C50 — Calls landing. */
export default function CallsPage() {
  const { requests, calls, phase } = bookings.use();
  const creator = useCreator();

  const [tab, setTab] = useState<Tab>("fans");
  const [panel, setPanel] = useState<{ type: "request" | "call"; id: string } | null>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);
  const [cancelling, setCancelling] = useState<UpcomingCall | "all" | null>(null);
  const [lobby, setLobby] = useState(false);
  const removedAt = useRef<{ r: CallRequest; index: number } | null>(null);

  const visible = requests.filter((r) => (tab === "fans" ? r.source === "fan" : r.source === "brand"));
  const handled = requests.length < SEED_REQUESTS.length; // a request has been actioned → insight cards (C32)

  /* ───── actions ───── */

  function accept(r: CallRequest) {
    bookings.set((s) => ({
      requests: s.requests.filter((x) => x.id !== r.id),
      calls: sortCalls([...s.calls, requestToCall(r)]),
    }));
    setPanel(null);
    showToast(`Request accepted · ${r.name.split(" ")[0]}’s call is booked`);
  }

  function confirmDecline(r: CallRequest) {
    const index = requests.findIndex((x) => x.id === r.id);
    removedAt.current = { r, index };
    bookings.set((s) => ({ requests: s.requests.filter((x) => x.id !== r.id) }));
    setDeclining(null);
    setPanel(null);
    showToast(`Request declined · ${r.name.split(" ")[0]} is refunded ${fmtRupees(r.price)}`, {
      label: "Undo",
      onClick: () => {
        const rec = removedAt.current;
        if (!rec) return;
        bookings.set((s) => {
          const next = [...s.requests];
          next.splice(Math.min(rec.index, next.length), 0, rec.r);
          return { requests: next };
        });
      },
    });
  }

  function cancelCalls(target: UpcomingCall | "all") {
    if (target === "all") {
      const n = calls.length;
      bookings.set({ calls: [] });
      showToast(`${n} upcoming call${n === 1 ? "" : "s"} cancelled · everyone is refunded`);
    } else {
      bookings.set((s) => ({ calls: s.calls.filter((c) => c.id !== target.id) }));
      showToast(`Call cancelled · ${target.name.split(" ")[0]} is refunded ${fmtRupees(target.price)}`);
    }
    setCancelling(null);
    setPanel(null);
  }

  /* ───── side panel data ───── */

  const panelRequest = panel?.type === "request" ? requests.find((r) => r.id === panel.id) : undefined;
  const panelCall = panel?.type === "call" ? calls.find((c) => c.id === panel.id) : undefined;

  let panelData: PanelData | null = null;
  let panelFooter: React.ReactNode = null;
  if (panelRequest) {
    const r = panelRequest;
    const first = r.name.split(" ")[0];
    panelData = {
      name: r.name,
      subtitle: `${r.handle} · ${r.fanSince ?? ""}`,
      chips: [
        ...(r.firstTime ? [{ label: "First-time booking", tone: "neutral" as const }] : []),
        { label: r.respondIn, tone: "warn" as const },
      ],
      kind: r.kind,
      minutes: r.minutes,
      whenLong: r.whenLong,
      conflict: r.conflict,
      priceLabel: `${fmtRupees(r.price)} paid`,
      paymentNote: `Held safely until you accept. Refunded to ${first} automatically if you decline.`,
      messageFrom: `Message from ${first}`,
      message: r.message,
    };
    panelFooter = (
      <>
        <OutlineBtn danger onClick={() => setDeclining(r)}>
          Decline
        </OutlineBtn>
        <SolidBtn onClick={() => accept(r)}>Accept</SolidBtn>
      </>
    );
  } else if (panelCall) {
    const c = panelCall;
    panelData = {
      name: c.name,
      subtitle: `Booked call · ${c.weekday === "TODAY" ? "Today" : c.weekday.charAt(0) + c.weekday.slice(1).toLowerCase()}, Oct ${c.day}`,
      chips: [{ label: c.weekday === "TODAY" ? "Today" : "Upcoming", tone: "success" }],
      kind: c.kind,
      minutes: c.minutes,
      whenLong: `${c.weekday === "TODAY" ? "Today" : c.weekday.charAt(0) + c.weekday.slice(1).toLowerCase()}, Oct ${c.day} · ${c.time} IST`,
      priceLabel: `${fmtRupees(c.price)} paid`,
      paymentNote: "Released to your wallet after the call. Refunded automatically if you cancel.",
    };
    panelFooter = (
      <>
        <OutlineBtn danger onClick={() => setCancelling(c)}>
          Cancel call
        </OutlineBtn>
        <SolidBtn onClick={() => setPanel(null)}>Done</SolidBtn>
      </>
    );
  }

  return (
    <div className="px-4 pb-28 pt-6 md:px-10 md:pt-[30px]">
      <PageHeader
        title="Bookings"
        subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
        actions={
          <>
            <Link
              href="/dashboard/bookings/availability"
              className="inline-flex h-10 items-center gap-2.5 rounded-[10px] border border-[#e3e3e8] bg-white px-4 text-[14px] font-semibold text-ink transition hover:bg-panel"
            >
              <CalendarClock size={15} strokeWidth={1.6} />
              Manage availability &amp; Pricing
            </Link>
            <button
              onClick={() => showToast("Brand call scheduling isn’t part of this build yet")}
              className="inline-flex h-10 items-center gap-2.5 rounded-[10px] bg-ink px-4 text-[14px] font-semibold text-white transition hover:bg-black"
            >
              <Gem size={15} strokeWidth={1.6} />
              Schedule a brand call
            </button>
          </>
        }
      />

      {/* stats */}
      <div className="mt-6 grid grid-cols-2 gap-6 xl:grid-cols-4">
        {["Total live streams", "Total video calls", "Total audio calls", "Total bookings"].map((l) => (
          <div key={l} className="rounded-[14px] border border-[#e8e8ec] p-3">
            <div className="rounded-lg bg-[#f5f5f6] px-3.5 py-2.5">
              <p className="flex items-center gap-2 text-[14px] text-[#55555d]">
                <Radio size={14} strokeWidth={1.6} className="text-[#6c4fe6]" />
                {l}
              </p>
              <p className="mt-0.5 pl-[22px] text-[17px] font-semibold text-ink">1,000</p>
            </div>
            <p className="mt-4 flex items-center gap-2 px-1 pb-1 text-[14.5px] text-[#6b6b72]">
              <TrendingUp size={14} strokeWidth={1.8} className="text-[#2f9560]" />
              <span>
                <b className="font-semibold text-[#2f9560]">+12</b> from last week
              </span>
            </p>
          </div>
        ))}
      </div>
      <hr className="mt-6 border-[#eeeef1]" />

      <div className="mt-6 grid items-start gap-[25px] xl:grid-cols-[minmax(0,1fr)_339px]">
        {/* ───────── left column ───────── */}
        <div>
          <div className="flex items-center justify-between">
            <div role="tablist" aria-label="Request source" className="flex rounded-[10px] border border-[#e8e8ec] bg-white p-1">
              {(["brands", "fans"] as Tab[]).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={cx(
                    "h-8 rounded-[7px] px-4 text-[13.5px] font-medium capitalize transition",
                    tab === t ? "bg-ink text-white" : "text-[#55555d] hover:text-ink",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-1 text-[14px] font-medium text-ink hover:underline" onClick={() => showToast("Past calls will show here once you’ve completed a call")}>
              Past calls <ChevronRight size={15} strokeWidth={1.8} />
            </button>
          </div>

          <div className="mt-6">
            <SectionLabel
              count={visible.length}
              aside="Unanswered requests expire after 48h, or 2h before the call"
            >
              Needs your response
            </SectionLabel>
            <div className="mt-3 flex flex-col gap-3">
              {visible.length === 0 ? (
                <div className="grid h-[140px] place-items-center rounded-[14px] border border-dashed border-[#dcdce2] text-center">
                  <div>
                    <p className="text-[15px] font-semibold text-ink">You’re all caught up</p>
                    <p className="mt-1 text-[13px] text-muted">
                      New {tab === "fans" ? "fan" : "brand"} requests will appear here.
                    </p>
                  </div>
                </div>
              ) : (
                visible.map((r) => (
                  <RequestCard
                    key={r.id}
                    r={r}
                    selected={panel?.type === "request" && panel.id === r.id}
                    onDetails={() => setPanel({ type: "request", id: r.id })}
                    onDecline={() => setDeclining(r)}
                    onAccept={() => accept(r)}
                  />
                ))
              )}
            </div>
          </div>

          <div className="mt-8">
            <SectionLabel count={calls.length}>Upcoming</SectionLabel>
            {calls.length === 0 ? (
              <div className="mt-3 grid h-[120px] place-items-center rounded-[14px] border border-dashed border-[#dcdce2] text-[13px] text-muted">
                No upcoming calls
              </div>
            ) : (
              <>
                <ul className="mt-3 overflow-hidden rounded-[14px] border border-[#e6e6ea]">
                  {calls.map((c, i) => (
                    <UpcomingRow
                      key={c.id}
                      c={c}
                      first={i === 0}
                      phase={phase}
                      onDetails={() => setPanel({ type: "call", id: c.id })}
                      onJoin={() => setLobby(true)}
                      onCancel={() => setCancelling(c)}
                    />
                  ))}
                </ul>
                <div className="mt-7 flex justify-center">
                  <button
                    onClick={() => setCancelling("all")}
                    className="h-10 rounded-lg bg-[#d4574f] px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#c04842]"
                  >
                    Cancel all upcoming calls
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ───────── right rail ───────── */}
        <aside className="flex flex-col gap-3">
          {handled && <Insights fans={requests.filter((r) => r.source === "fan").length} brands={requests.filter((r) => r.source === "brand").length} calls={calls} />}
          <NextCall phase={phase} call={calls[0]} onJoin={() => setLobby(true)} />
          <div className="flex items-center gap-2.5 rounded-[14px] border border-[#e6e6ea] px-3.5 py-3.5">
            <Sparkles size={16} strokeWidth={1.5} className="shrink-0 text-ink" />
            <p className="flex-1 text-[13px] font-medium leading-[18px] text-ink">
              Your AI agent spoke with 2 brands — Zomato and Lenskart
            </p>
            <button className="flex shrink-0 items-center gap-1 text-[13.5px] font-semibold text-ink hover:underline" onClick={() => showToast("AI agent conversations aren’t part of this build yet")}>
              View all <ChevronRight size={14} strokeWidth={1.8} />
            </button>
          </div>
          {!handled && <BookingLink username={creator.username} />}
        </aside>
      </div>

      {panelData && panel && (
        <SidePanel data={panelData} onClose={() => setPanel(null)} footer={panelFooter} />
      )}
      {declining && (
        <DeclineModal
          request={declining}
          onCancel={() => setDeclining(null)}
          onConfirm={() => confirmDecline(declining)}
        />
      )}
      {cancelling && (
        <ConfirmModal
          title={cancelling === "all" ? "Cancel all upcoming calls?" : `Cancel your call with ${cancelling.name.split(" ")[0]}?`}
          body={
            cancelling === "all" ? (
              <>
                This cancels all {calls.length} upcoming calls and refunds everyone automatically. They’ll get your booking
                link to pick another time.
              </>
            ) : (
              <>
                {cancelling.name.split(" ")[0]} is refunded {fmtRupees(cancelling.price)} automatically and gets your
                booking link to pick another time.
              </>
            )
          }
          confirmLabel={cancelling === "all" ? "Cancel all calls" : "Cancel call"}
          cancelLabel={cancelling === "all" ? "Keep calls" : "Keep call"}
          onCancel={() => setCancelling(null)}
          onConfirm={() => cancelCalls(cancelling)}
        />
      )}
      {lobby && <LobbyModal live={phase === "live"} onClose={() => setLobby(false)} />}
    </div>
  );
}

/* ───────────────────────── request card ───────────────────────── */

function RequestCard({
  r,
  selected,
  onDetails,
  onDecline,
  onAccept,
}: {
  r: CallRequest;
  selected: boolean;
  onDetails: () => void;
  onDecline: () => void;
  onAccept: () => void;
}) {
  return (
    <article
      className={cx(
        "rounded-[14px] bg-white px-5 pb-5 pt-[18px] transition",
        selected ? "border-[1.5px] border-ink" : "border border-[#e6e6ea]",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <Initial name={r.name} size={24} className="mt-0.5" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h3 className="text-[16px] font-semibold leading-5 tracking-[-0.005em] text-ink">{r.name}</h3>
              <span className="flex items-center gap-1.5 rounded-md bg-[#f5f5f8] px-2 py-0.5 text-[12px] text-[#55555d]">
                <KindIcon kind={r.kind} size={12} />
                {kindLabel(r.kind)} · {r.minutes} min
              </span>
            </div>
            <p className="mt-1.5 text-[13.5px] text-muted">
              {r.handle} · {r.note}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <p className="text-[19px] font-semibold leading-6 tracking-[-0.01em] text-ink">{fmtRupees(r.price)}</p>
          <Pill>
            <Clock size={12} strokeWidth={1.8} />
            {r.respondIn}
          </Pill>
        </div>
      </div>

      <p className="mt-3.5 flex items-center gap-2 text-[14px] font-medium text-[#34343a]">
        <CalendarDays size={14} strokeWidth={1.6} className="text-[#6b6b72]" />
        {r.when}
      </p>
      {r.conflict && (
        <p className="mt-2.5 inline-flex items-center gap-2 rounded-md border border-[#ececf0] bg-[#f7f7fa] px-2.5 py-1 text-[12.5px] text-[#4a4a52]">
          <Clock size={12} strokeWidth={1.6} className="text-[#6b6b72]" />
          {r.conflict}
        </p>
      )}
      {r.message && <p className="mt-3 text-[13.5px] text-[#55555d]">“{r.message}”</p>}

      <div className="mt-4 flex items-center justify-between">
        <button onClick={onDetails} className="flex items-center gap-1 text-[14px] font-medium text-ink hover:underline">
          View details <ChevronRight size={14} strokeWidth={1.8} />
        </button>
        <div className="flex gap-2.5">
          <OutlineBtn onClick={onDecline}>Decline</OutlineBtn>
          <SolidBtn onClick={onAccept}>
            <Check size={14} strokeWidth={2.4} className="-ml-0.5 hidden" />
            Accept
          </SolidBtn>
        </div>
      </div>
    </article>
  );
}

/* ───────────────────────── upcoming row ───────────────────────── */

function UpcomingRow({
  c,
  first,
  phase,
  onDetails,
  onJoin,
  onCancel,
}: {
  c: UpcomingCall;
  first: boolean;
  phase: Phase;
  onDetails: () => void;
  onJoin: () => void;
  onCancel: () => void;
}) {
  const isNext = first && c.weekday === "TODAY";
  const [menu, setMenu] = useState(false);

  return (
    <li className="flex items-center gap-4 border-t border-[#eeeef1] px-5 py-3.5 first:border-t-0">
      <span
        className={cx(
          "flex h-[54px] w-[54px] shrink-0 flex-col items-center justify-center rounded-[10px]",
          isNext ? "bg-ink text-white" : "bg-[#eceef3] text-[#55555d]",
        )}
      >
        <span className="text-[9.5px] font-medium uppercase leading-3 tracking-[0.06em] opacity-80">{c.weekday}</span>
        <span className="text-[20px] font-bold leading-6">{c.day}</span>
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
          <Initial name={c.name} size={20} />
          {c.name}
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-[13px] text-muted">
          <KindIcon kind={c.kind} size={12} />
          {c.time} · {kindLabel(c.kind)} · {c.minutes} min · {fmtRupees(c.price)}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {isNext && phase === "default" && (
          <span className="flex items-center gap-1.5 text-[13px] text-[#55555d]">
            <Clock size={13} strokeWidth={1.6} /> Starts in 2h 15m
          </span>
        )}
        {isNext && phase === "soon" && (
          <>
            <Pill tone="success" className="h-7">
              <Clock size={12} strokeWidth={1.8} /> Starts in 8 min
            </Pill>
            <button
              onClick={onJoin}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-ink px-3.5 text-[13.5px] font-semibold text-white transition hover:bg-black"
            >
              <Video size={14} strokeWidth={1.8} /> Join
            </button>
          </>
        )}
        {isNext && phase === "live" && (
          <>
            <Pill tone="danger" className="h-7">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d64541]" /> Live
            </Pill>
            <button
              onClick={onJoin}
              className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-[#c9544c] px-3.5 text-[13.5px] font-semibold text-white transition hover:bg-[#b8473f]"
            >
              <Video size={14} strokeWidth={1.8} /> Join now
            </button>
          </>
        )}
        {!isNext && (
          <OutlineBtn className="!h-[34px] !px-3.5 !text-[13px]" onClick={onDetails}>
            Details
          </OutlineBtn>
        )}

        <div className="relative">
          <button
            aria-label={`More options for ${c.name}`}
            aria-haspopup="menu"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#55555d] transition hover:bg-panel"
          >
            <MoreHorizontal size={17} />
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onMouseDown={() => setMenu(false)} />
              <div role="menu" className="anim-pop absolute right-0 top-9 z-20 w-[190px] overflow-hidden rounded-[10px] border border-line bg-white p-1 shadow-pop">
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenu(false);
                    onDetails();
                  }}
                  className="flex h-9 w-full items-center gap-2.5 rounded-md px-3 text-[13.5px] text-ink hover:bg-panel"
                >
                  <ArrowUpRight size={14} strokeWidth={1.6} /> View details
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenu(false);
                    onCancel();
                  }}
                  className="flex h-9 w-full items-center gap-2.5 rounded-md px-3 text-[13.5px] text-[#c0392b] hover:bg-[#fdf1ef]"
                >
                  <span className="grid h-3.5 w-3.5 place-items-center text-[15px] leading-none">×</span> Cancel call
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

/* ───────────────────────── right rail ───────────────────────── */

function NextCall({ phase, call, onJoin }: { phase: Phase; call?: UpcomingCall; onJoin: () => void }) {
  if (!call) {
    return (
      <div className="rounded-[14px] bg-ink p-[18px] text-white">
        <span className="rounded-full bg-[#2e2d33] px-2.5 py-[3px] text-[11px] text-[#cfcfd6]">Next call</span>
        <p className="mt-4 text-[14px] text-[#cfcfd6]">No calls scheduled.</p>
      </div>
    );
  }
  const first = call.name.split(" ")[0];
  const isToday = call.weekday === "TODAY";
  const live = isToday && phase === "live";
  const soon = isToday && phase === "soon";
  const dayLabel = isToday ? "Today" : `${call.weekday.charAt(0)}${call.weekday.slice(1).toLowerCase()}, Oct ${call.day}`;

  return (
    <div className="rounded-[14px] bg-ink p-[18px] text-white">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#2e2d33] px-2.5 py-[3px] text-[11px] text-[#cfcfd6]">
          {live ? "Live now" : "Next call"}
        </span>
        <span className="text-[12px] text-[#cfcfd6]">
          {live ? "Started 2 min ago" : isToday ? (soon ? "in 8 min" : "in 2h 15m") : ""}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Initial name={call.name} size={40} className="bg-[#2e2d33] text-[#fff]" />
        <div>
          <p className="text-[15px] font-semibold leading-5">{call.name}</p>
          <p className="mt-0.5 text-[12px] text-[#9d9da6]">
            {dayLabel} · {fmtTime(call.startMin)} · {kindLabel(call.kind)} ·{" "}
            {call.minutes} min
          </p>
        </div>
      </div>
      {live ? (
        <button
          onClick={onJoin}
          className="mt-4 h-10 w-full rounded-lg bg-[#c9544c] text-[14px] font-semibold text-white transition hover:bg-[#b8473f]"
        >
          Join now
        </button>
      ) : soon ? (
        <button
          onClick={onJoin}
          className="mt-4 h-10 w-full rounded-lg bg-white text-[14px] font-semibold text-ink transition hover:bg-[#f0f0f3]"
        >
          Join call
        </button>
      ) : (
        <button
          disabled
          className="mt-4 h-10 w-full rounded-lg bg-[#2e2d33] text-[14px] font-medium text-[#a2a2ab]"
        >
          Opens at 3:50 PM
        </button>
      )}
      <p className="mt-3.5 text-[11.5px] text-[#77777f]">
        {live
          ? `${first} is waiting for you.`
          : soon
            ? `Check your camera and mic in the lobby before ${first} joins.`
            : "You can join 10 minutes before the call."}
      </p>
    </div>
  );
}

function BookingLink({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const link = `creator.link/${username}`;
  return (
    <div className="rounded-[14px] border border-[#e6e6ea] p-[18px]">
      <h3 className="text-[14px] font-semibold text-ink">Your booking link</h3>
      <p className="mt-2 text-[12.5px] leading-[18px] text-muted">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who
        they are when booking.
      </p>
      <div className="mt-3.5 flex items-center gap-2.5 rounded-[10px] bg-[#f5f5f8] py-2 pl-3 pr-2">
        <Link2 size={14} strokeWidth={1.6} className="shrink-0 text-[#6b6b72]" />
        <span className="min-w-0 flex-1 truncate text-[13px] text-[#34343a]">{link}</span>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`https://${link}`);
            } catch {
              /* clipboard unavailable — still show feedback */
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="h-8 rounded-lg border border-[#e3e3e8] bg-white px-4 text-[13px] font-semibold text-ink transition hover:bg-panel"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <button
        onClick={() => showToast("Booking page preview isn’t part of this build yet")}
        className="mt-3.5 flex items-center gap-1.5 text-[12.5px] text-[#55555d] hover:text-ink"
      >
        <ArrowUpRight size={13} strokeWidth={1.6} /> Preview booking page
      </button>
    </div>
  );
}

function Insights({ fans, brands, calls }: { fans: number; brands: number; calls: UpcomingCall[] }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const next = sortCalls(calls)[0];
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[14px] border border-[#e6e6ea] p-4">
          <p className="flex items-start gap-2 text-[12.5px] leading-4 text-[#55555d]">
            <Bell size={13} strokeWidth={1.6} className="mt-px shrink-0" /> Needs your response
          </p>
          <p className="mt-3 text-[28px] font-semibold leading-8 tracking-[-0.02em] text-ink">{pad(fans + brands)}</p>
          <p className="mt-2 text-[11.5px] text-muted">
            {fans} from fans · {brands} from brands
          </p>
        </div>
        <div className="rounded-[14px] border border-[#e6e6ea] p-4">
          <p className="flex items-start gap-2 text-[12.5px] leading-4 text-[#55555d]">
            <CalendarDays size={13} strokeWidth={1.6} className="mt-px shrink-0" /> Upcoming this week
          </p>
          <p className="mt-3 text-[28px] font-semibold leading-8 tracking-[-0.02em] text-ink">{pad(calls.length)}</p>
          <p className="mt-2 text-[11.5px] text-muted">
            {next ? `Next: ${next.weekday === "TODAY" ? "Today" : `${next.weekday[0]}${next.weekday.slice(1).toLowerCase()}, Oct ${next.day}`}, ${fmtTime(next.startMin)}` : "Nothing booked yet"}
          </p>
        </div>
      </div>
      <div className="rounded-[14px] border border-[#e6e6ea] p-4">
        <p className="flex items-center gap-2 text-[12.5px] text-[#55555d]">
          <CalendarDays size={13} strokeWidth={1.6} /> Earned from calls · Oct
        </p>
        <p className="mt-3 text-[28px] font-semibold leading-8 tracking-[-0.02em] text-ink">₹24,300</p>
        <p className="mt-2 text-[11.5px] text-muted">+18% vs September</p>
      </div>
    </>
  );
}
