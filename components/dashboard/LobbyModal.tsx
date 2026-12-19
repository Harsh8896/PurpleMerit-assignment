"use client";

import { useState } from "react";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import Modal from "./Modal";
import { cx } from "@/components/auth/ui";
import { showToast } from "@/lib/toast";

/** Lightweight pre-call lobby (not in the Figma file — keeps "Join" / "Open lobby" from being dead buttons). */
export default function LobbyModal({ live, onClose }: { live: boolean; onClose: () => void }) {
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);

  return (
    <Modal label="Call lobby" onClose={onClose} width={460}>
      <div className="p-7">
        <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">Call lobby</h2>
        <p className="mt-1 text-[14px] text-muted">
          {live ? "Kabir is waiting for you." : "Check your camera and mic before Kabir joins."}
        </p>

        <div className="mt-5 grid h-[210px] place-items-center rounded-[14px] bg-ink text-white">
          {cam ? (
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/10 text-[22px] font-medium">AK</span>
          ) : (
            <span className="text-[13px] text-white/60">Camera is off</span>
          )}
        </div>

        <div className="mt-4 flex justify-center gap-3">
          <button
            onClick={() => setMic((m) => !m)}
            aria-pressed={mic}
            aria-label={mic ? "Mute microphone" : "Unmute microphone"}
            className={cx(
              "grid h-11 w-11 place-items-center rounded-full border transition",
              mic ? "border-line bg-white text-ink hover:bg-panel" : "border-transparent bg-[#fdecea] text-danger",
            )}
          >
            {mic ? <Mic size={18} strokeWidth={1.6} /> : <MicOff size={18} strokeWidth={1.6} />}
          </button>
          <button
            onClick={() => setCam((c) => !c)}
            aria-pressed={cam}
            aria-label={cam ? "Turn camera off" : "Turn camera on"}
            className={cx(
              "grid h-11 w-11 place-items-center rounded-full border transition",
              cam ? "border-line bg-white text-ink hover:bg-panel" : "border-transparent bg-[#fdecea] text-danger",
            )}
          >
            {cam ? <Video size={18} strokeWidth={1.6} /> : <VideoOff size={18} strokeWidth={1.6} />}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="h-11 rounded-[10px] border border-line text-[14px] font-semibold text-ink transition hover:bg-panel"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onClose();
              showToast("Joining your call with Kabir…");
            }}
            className={cx(
              "h-11 rounded-[10px] text-[14px] font-semibold text-white transition",
              live ? "bg-[#c9544c] hover:bg-[#b8473f]" : "bg-ink hover:bg-black",
            )}
          >
            {live ? "Join now" : "Join call"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
