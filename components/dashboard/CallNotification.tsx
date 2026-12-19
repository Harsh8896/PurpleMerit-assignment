"use client";

import { useState } from "react";
import { Video, X } from "lucide-react";
import { bookings } from "@/lib/bookings";
import LobbyModal from "./LobbyModal";
import { Initial } from "./bookings/parts";
import { cx } from "@/components/auth/ui";

/** C51 / C51b — floating call reminder that shows on any dashboard page. */
export default function CallNotification() {
  const { phase, upcomingNotifDismissed, liveNotifDismissed } = bookings.use();
  const [lobby, setLobby] = useState(false);

  const live = phase === "live";
  const visible = (phase === "soon" && !upcomingNotifDismissed) || (live && !liveNotifDismissed);

  return (
    <>
      {visible && (
        <div
          role="alert"
          aria-live="assertive"
          className="anim-pop fixed right-6 top-6 z-[60] w-[360px] max-w-[calc(100vw-24px)] rounded-[16px] border border-[#ececef] bg-white p-4 shadow-pop"
        >
          <div className="flex gap-3">
            <Initial name="Kabir Singh" size={40} />
            <div className="min-w-0 flex-1 pr-5">
              <p
                className={cx(
                  "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em]",
                  live ? "text-[#c0392b]" : "text-[#55555d]",
                )}
              >
                {live ? (
                  <>
                    <span className="h-[7px] w-[7px] rounded-full bg-[#d64541]" /> Live now
                  </>
                ) : (
                  "Starts in 10 min"
                )}
              </p>
              <p className="mt-0.5 text-[16px] font-semibold leading-[21px] tracking-[-0.005em] text-ink">
                {live ? "Kabir is waiting — your call has started" : "Your call with Kabir is coming up"}
              </p>
              <p className="mt-1 text-[12px] text-muted">Kabir Singh · Video · 30 min</p>
            </div>
            <button
              aria-label="Close"
              onClick={() =>
                bookings.set(live ? { liveNotifDismissed: true } : { upcomingNotifDismissed: true })
              }
              className="absolute right-3.5 top-3.5 text-[#9a9aa1] transition hover:text-ink"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {live ? (
              <button
                onClick={() => bookings.set({ liveNotifDismissed: true })}
                className="h-10 rounded-[9px] border border-line bg-white text-[14px] font-semibold text-ink transition hover:bg-panel"
              >
                Dismiss
              </button>
            ) : (
              <button
                onClick={() => bookings.set({ upcomingNotifDismissed: true })}
                className="h-10 rounded-[9px] border border-line bg-white text-[14px] font-semibold text-ink transition hover:bg-panel"
              >
                Remind me in 5 min
              </button>
            )}
            <button
              onClick={() => setLobby(true)}
              className={cx(
                "flex h-10 items-center justify-center gap-2 rounded-[9px] text-[14px] font-semibold text-white transition",
                live ? "bg-[#c9544c] hover:bg-[#b8473f]" : "bg-ink hover:bg-black",
              )}
            >
              <Video size={15} strokeWidth={1.8} />
              {live ? "Join now" : "Open lobby"}
            </button>
          </div>
        </div>
      )}
      {lobby && <LobbyModal live={live} onClose={() => setLobby(false)} />}
    </>
  );
}
