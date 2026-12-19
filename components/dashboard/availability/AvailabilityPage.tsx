"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, CircleDollarSign, Globe } from "lucide-react";
import PageHeader from "../PageHeader";
import Select from "../Select";
import Modal from "../Modal";
import WeeklyHours from "./WeeklyHours";
import { AddUnavailableModal, UnavailableCard } from "./UnavailableDays";
import { BarterCard, RulesCard } from "./RulesCard";
import PricingTab from "./PricingTab";
import { Spinner, cx } from "@/components/auth/ui";
import { bookings, type Availability } from "@/lib/bookings";
import { guard, interceptNavigation } from "@/lib/guard";
import { showToast } from "@/lib/toast";
import { useCreator } from "@/lib/session";

type Tab = "availability" | "pricing";
type Leave = { kind: "href"; href: string } | { kind: "tab" } | null;

const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "Asia/Dubai (GST)",
  "Asia/Singapore (SGT)",
  "Europe/London (GMT)",
  "America/New_York (EST)",
  "America/Los_Angeles (PST)",
].map((v) => ({ value: v, label: v }));

export default function AvailabilityPage() {
  const router = useRouter();
  const creator = useCreator();
  const { availability: saved } = bookings.use();
  const { pendingHref } = guard.use();

  // `edits` is the unsaved working copy; while null, the page simply shows what's saved.
  const [edits, setEdits] = useState<Availability | null>(null);
  const [tab, setTab] = useState<Tab>("availability");
  const [saving, setSaving] = useState(false);
  const [tabPrompt, setTabPrompt] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const draft = edits ?? saved;
  const dirty = edits !== null && JSON.stringify(edits) !== JSON.stringify(saved);

  // which "unsaved changes" prompt (if any) is showing: tab switch, or a sidebar/back navigation
  const leave: Leave = tabPrompt ? { kind: "tab" } : pendingHref ? { kind: "href", href: pendingHref } : null;
  function closeLeave() {
    setTabPrompt(false);
    guard.set({ pendingHref: null });
  }

  /* ───── unsaved-changes guard ───── */
  useEffect(() => {
    guard.set({ dirty });
    return () => guard.set({ dirty: false, pendingHref: null });
  }, [dirty]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    if (!edits) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1100));
    bookings.set({ availability: edits, setupDone: true });
    setEdits(null);
    setSaving(false);
    showToast("Availability saved · Your booked calls stay as they are");
  }

  function proceed(l: NonNullable<Leave>) {
    closeLeave();
    if (l.kind === "href") router.push(l.href);
    else setTab("pricing");
  }

  const set = (patch: Partial<Availability>) => setEdits({ ...draft, ...patch });

  return (
    <div className="px-4 pb-32 pt-5 md:px-10 md:pt-7">
      <Link
        href="/dashboard/bookings"
        onClick={(e) => {
          if (interceptNavigation("/dashboard/bookings")) e.preventDefault();
        }}
        className="inline-flex items-center gap-1.5 text-[13px] text-[#55555d] transition hover:text-ink"
      >
        <ArrowLeft size={13} strokeWidth={1.8} /> Bookings
      </Link>

      <PageHeader
        className="mt-3"
        title="Availability &amp; pricing"
        subtitle="Set when people can book you, and what your calls cost."
        actions={
          <>
            <Select
              variant="outline"
              label="Timezone"
              value={draft.tz}
              options={TIMEZONES}
              onChange={(tz) => set({ tz })}
              icon={<Globe size={14} strokeWidth={1.6} className="text-[#55555d]" />}
            />
            <button
              onClick={save}
              disabled={!dirty || saving}
              className={cx(
                "flex h-10 min-w-[148px] items-center justify-center gap-2 rounded-[10px] px-5 text-[14px] font-semibold transition",
                saving
                  ? "bg-[#2b2a33] text-white"
                  : dirty
                    ? "bg-ink text-white hover:bg-black"
                    : "cursor-not-allowed bg-[#e9e9ec] text-[#9a9aa0]",
              )}
            >
              {saving && <Spinner size={13} />}
              {saving ? "Saving…" : "Save availability"}
            </button>
          </>
        }
      />

      {/* tabs */}
      <div role="tablist" aria-label="Availability and pricing" className="mt-6 inline-flex rounded-[10px] border border-[#e6e6ea] bg-[#f9f9fb] p-1">
        <TabButton active={tab === "availability"} icon={<CalendarDays size={14} strokeWidth={1.6} />} onClick={() => setTab("availability")}>
          Availability
        </TabButton>
        <TabButton
          active={tab === "pricing"}
          icon={<CircleDollarSign size={14} strokeWidth={1.6} />}
          onClick={() => (dirty ? setTabPrompt(true) : setTab("pricing"))}
        >
          Pricing
        </TabButton>
      </div>

      <div className="mt-6">
        {tab === "availability" ? (
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <WeeklyHours days={draft.days} onChange={(days) => set({ days })} />
            <div className="flex flex-col gap-4">
              <UnavailableCard
                items={draft.unavailable}
                onRemove={(id) => set({ unavailable: draft.unavailable.filter((u) => u.id !== id) })}
                onAdd={() => setAddOpen(true)}
              />
              <RulesCard rules={draft.rules} onChange={(rules) => set({ rules })} />
              <BarterCard />
            </div>
          </div>
        ) : (
          <PricingTab />
        )}
      </div>

      {addOpen && (
        <AddUnavailableModal
          existing={draft.unavailable}
          onClose={() => setAddOpen(false)}
          onAdd={(u) => {
            set({
              unavailable: [...draft.unavailable, { ...u, id: `u${Date.now()}` }].sort((a, b) => a.from.localeCompare(b.from)),
            });
            setAddOpen(false);
          }}
        />
      )}

      {leave && (
        <UnsavedModal
          kind={leave.kind}
          saving={saving}
          onKeep={closeLeave}
          onDiscard={() => {
            setEdits(null);
            proceed(leave);
          }}
          onSave={async () => {
            await save();
            proceed(leave);
          }}
        />
      )}

      <BookingPageBar username={creator.username} />
    </div>
  );
}

function TabButton({
  active,
  icon,
  onClick,
  children,
}: {
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cx(
        "flex h-9 items-center gap-2.5 rounded-lg px-4 text-[13.5px] font-medium transition",
        active ? "bg-ink text-white" : "text-[#6b6b72] hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/* ───────────────────────── C41 / C42 ───────────────────────── */

function UnsavedModal({
  kind,
  saving,
  onKeep,
  onDiscard,
  onSave,
}: {
  kind: "href" | "tab";
  saving: boolean;
  onKeep: () => void;
  onDiscard: () => void;
  onSave: () => void;
}) {
  const tab = kind === "tab";
  return (
    <Modal label="Save changes to availability?" onClose={onKeep} width={441}>
      <div className="p-6">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Save changes to availability?</h2>
        <p className="mt-3 text-[14px] leading-[21px] text-[#55555d]">
          {tab
            ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
            : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={onDiscard}
            disabled={saving}
            className="h-11 rounded-[10px] border border-[#e3e3e8] bg-white text-[14px] font-semibold text-ink transition hover:bg-panel"
          >
            Discard
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-ink text-[14px] font-semibold text-white transition hover:bg-black disabled:opacity-80"
          >
            {saving && <Spinner size={13} />}
            {saving ? "Saving…" : tab ? "Save availability" : "Save and leave"}
          </button>
        </div>
        <button onClick={onKeep} className="mx-auto mt-4 block text-[13px] font-semibold text-ink hover:underline">
          {tab ? "Stay on Availability" : "Keep editing"}
        </button>
      </div>
    </Modal>
  );
}

/* ───────────────────────── floating booking page bar ───────────────────────── */

function BookingPageBar({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const url = `creators.app/${username}`;
  return (
    <div className="fixed bottom-4 right-4 z-30 hidden items-center gap-3 rounded-[14px] border border-[#e6e6ea] bg-white py-2 pl-3.5 pr-2 shadow-pop md:flex">
      <Globe size={15} strokeWidth={1.6} className="text-[#55555d]" />
      <div className="leading-tight">
        <p className="text-[11px] text-muted">Your booking page</p>
        <p className="text-[12.5px] font-medium text-ink">{url}</p>
      </div>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(`https://${url}`);
          } catch {
            /* ignore */
          }
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
        className="ml-1 h-9 rounded-lg border border-[#e3e3e8] bg-white px-4 text-[13px] font-semibold text-ink transition hover:bg-panel"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        onClick={() => showToast("Your public booking page isn’t part of this build yet")}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-ink px-4 text-[13px] font-semibold text-white transition hover:bg-black"
      >
        <ArrowUpRight size={13} strokeWidth={2} /> Open
      </button>
    </div>
  );
}
