"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import CallNotification from "./CallNotification";
import DemoPanel from "./DemoPanel";
import { hideToast, useToast } from "@/lib/toast";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const [drawer, setDrawer] = useState(false);
  // the "Next call" card already covers this on the Bookings landing
  const showNotification = pathname !== "/dashboard/bookings";

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />

      {/* below lg the sidebar becomes a drawer */}
      {drawer && (
        <>
          <div className="anim-fade fixed inset-0 z-[55] bg-[rgba(18,18,24,0.42)] lg:hidden" onClick={() => setDrawer(false)} />
          <div className="lg:hidden">
            <Sidebar mobile onNavigate={() => setDrawer(false)} />
          </div>
        </>
      )}

      <main className="min-w-0 flex-1">
        <div className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-[#e8e8ec] bg-white/90 px-4 backdrop-blur lg:hidden">
          <button
            aria-label="Open menu"
            onClick={() => setDrawer(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-[#e3e3e8] text-ink"
          >
            <Menu size={18} strokeWidth={1.7} />
          </button>
          <span className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.01em] text-ink">
            <span className="h-4 w-4 rounded-[4px] bg-ink" /> Creators.app
          </span>
        </div>
        {children}
      </main>

      {showNotification && <CallNotification />}
      <DemoPanel />

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="anim-toast fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-lg bg-[#2f9560] px-4 py-2.5 text-[13.5px] font-medium text-white shadow-pop"
        >
          <Check size={15} strokeWidth={2.5} />
          <span>{toast.text}</span>
          {toast.action && (
            <button
              onClick={() => {
                toast.action?.onClick();
                hideToast();
              }}
              className="ml-1 font-semibold underline underline-offset-2"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
