"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  Layers,
  LogOut,
  MessageCircle,
  Wallet,
  Zap,
} from "lucide-react";
import { clearCreator, useCreator } from "@/lib/session";
import { interceptNavigation } from "@/lib/guard";
import { cx } from "@/components/auth/ui";

type Item = { label: string; href: string; icon: React.ReactNode; badge?: number };

const ic = { size: 17, strokeWidth: 1.6 } as const;

const OVERVIEW: Item[] = [
  { label: "Home", href: "/dashboard", icon: <Home {...ic} /> },
  { label: "Bookings", href: "/dashboard/bookings", icon: <CalendarClock {...ic} /> },
  { label: "Messages", href: "/dashboard/messages", icon: <MessageCircle {...ic} /> },
  { label: "Analytics", href: "/dashboard/analytics", icon: <BarChart3 {...ic} /> },
];
const MAIN: Item[] = [
  { label: "Brands & Work", href: "/dashboard/brands-work", icon: <Handshake {...ic} />, badge: 3 },
  { label: "DM Automation", href: "/dashboard/dm-automation", icon: <Zap {...ic} /> },
  { label: "Scheduling Posts", href: "/dashboard/scheduling-posts", icon: <Layers {...ic} /> },
];
const MORE: Item[] = [
  { label: "Wallet & Earnings", href: "/dashboard/wallet", icon: <Wallet {...ic} /> },
  { label: "Learn & Earn", href: "/dashboard/learn", icon: <BookOpen {...ic} /> },
];

export default function Sidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const creator = useCreator();
  const initials = ((creator.firstName[0] ?? "") + (creator.lastName[0] ?? "")).toUpperCase() || "AK";

  return (
    <aside
      className={cx(
        "h-screen w-[264px] shrink-0 flex-col border-r border-[#e8e8ec] bg-panel",
        mobile ? "fixed inset-y-0 left-0 z-[60] flex shadow-modal" : "sticky top-0 hidden lg:flex",
      )}
    >
      <div className="flex items-center gap-2 px-5 pb-[22px] pt-7">
        <span className="grid h-[18px] w-[18px] place-items-center rounded-[5px] bg-ink" />
        <span className="text-[16px] font-bold tracking-[-0.01em] text-ink">Creators.app</span>
      </div>

      <div className="px-5">
        <SectionLabel>Your website</SectionLabel>
        <a
          href={`/${creator.username}`}
          onClick={(e) => e.preventDefault()}
          className="mt-4 flex h-[53px] items-center gap-3 rounded-[10px] border border-[#e8e8ec] bg-white px-3 transition hover:border-[#d6d6dc]"
        >
          <Avatar initials={initials} src={creator.avatar} size={28} />
          <span className="min-w-0 flex-1 truncate text-[14px] text-ink">creators.app/{creator.username}</span>
          <ChevronRight size={15} className="text-muted" />
        </a>
      </div>

      <nav className="mt-[25px] flex-1 overflow-y-auto px-5 no-scrollbar" aria-label="Main">
        <Group label="Overview" items={OVERVIEW} pathname={pathname} onNavigate={onNavigate} />
        <Group label="Main" items={MAIN} pathname={pathname} onNavigate={onNavigate} />
        <Group label="More" items={MORE} pathname={pathname} onNavigate={onNavigate} />
      </nav>

      <div className="px-5 pb-6">
        <UserChip name={`${creator.firstName} ${creator.lastName}`} email={creator.email} initials={initials} src={creator.avatar} />
      </div>
    </aside>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="px-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#8a8a93]">{children}</p>;
}

function Group({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label: string;
  items: Item[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="mb-[22px]">
      <SectionLabel>{label}</SectionLabel>
      <ul className="mt-2 flex flex-col gap-[3px]">
        {items.map((it) => {
          const active =
            it.href === "/dashboard" ? pathname === "/dashboard" : pathname === it.href || pathname.startsWith(it.href + "/");
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                onClick={(e) => {
                  if (interceptNavigation(it.href)) e.preventDefault();
                  onNavigate?.();
                }}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-[42px] items-center gap-3 rounded-[9px] px-3 text-[15px] transition",
                  active
                    ? "border border-[#e8e8ec] bg-white font-medium text-ink shadow-card"
                    : "border border-transparent text-[#3b3b42] hover:bg-white/70",
                )}
              >
                <span className={active ? "text-ink" : "text-[#55555d]"}>{it.icon}</span>
                <span className="flex-1">{it.label}</span>
                {it.badge ? (
                  <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#dc3d3d] px-1 text-[10.5px] font-semibold text-white">
                    {it.badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Avatar({
  initials,
  src,
  size = 28,
}: {
  initials: string;
  src?: string | null;
  size?: number;
}) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className="grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-white"
    >
      {initials}
    </span>
  );
}

function UserChip({ name, email, initials, src }: { name: string; email: string; initials: string; src?: string | null }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {open && (
        <div className="anim-pop absolute bottom-[calc(100%+8px)] left-0 right-0 overflow-hidden rounded-[10px] border border-line bg-white p-1 shadow-pop">
          <button
            onClick={() => {
              clearCreator();
              router.push("/");
            }}
            className="flex h-9 w-full items-center gap-2.5 rounded-md px-3 text-[14px] text-ink transition hover:bg-panel"
          >
            <LogOut size={15} strokeWidth={1.6} /> Log out
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-[62px] w-full items-center gap-3 rounded-[10px] border border-[#e8e8ec] bg-white px-3 text-left transition hover:border-[#d6d6dc]"
      >
        <Avatar initials={initials} src={src} size={30} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium leading-[18px] text-ink">{name}</span>
          <span className="block truncate text-[11.5px] leading-[15px] text-muted">{email}</span>
        </span>
        <ChevronsUpDown size={15} className="text-muted" />
      </button>
    </div>
  );
}
