"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Clock, CreditCard, Video, Phone, X } from "lucide-react";
import { OutlineBtn, Initial, Pill, SolidBtn } from "./parts";
import { fmtRupees } from "@/lib/bookings";

export type PanelData = {
  name: string;
  subtitle: string;
  chips: Array<{ label: string; tone: "neutral" | "warn" | "success" }>;
  kind: "video" | "voice";
  minutes: number;
  whenLong: string;
  conflict?: string;
  priceLabel: string;
  paymentNote: string;
  messageFrom?: string;
  message?: string;
};

/** C23 — right-hand detail panel for a fan request (also used for upcoming call details). */
export default function SidePanel({
  data,
  onClose,
  footer,
}: {
  data: PanelData;
  onClose: () => void;
  footer: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[75]">
      <div className="anim-fade absolute inset-0 bg-[rgba(24,23,29,0.22)]" onMouseDown={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${data.name} details`}
        className="anim-slide absolute inset-y-0 right-0 flex w-[497px] max-w-full flex-col bg-white shadow-modal"
      >
        <div className="px-7 pt-7">
          <div className="flex items-start gap-3">
            <Initial name={data.name} size={38} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[17px] font-semibold leading-5 tracking-[-0.01em] text-ink">{data.name}</h2>
              <p className="mt-1 text-[12.5px] text-muted">{data.subtitle}</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {data.chips.map((c) => (
                  <Pill key={c.label} tone={c.tone} className="h-6 text-[11.5px]">
                    {c.tone === "warn" && <Clock size={11} strokeWidth={1.8} />}
                    {c.label}
                  </Pill>
                ))}
              </div>
            </div>
            <button
              aria-label="Close"
              onClick={onClose}
              className="-mr-2 -mt-1 grid h-8 w-8 place-items-center rounded-full text-[#55555d] transition hover:bg-panel"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto border-t border-[#eeeef1] px-7 py-6">
          <dl className="flex flex-col gap-6">
            <Row icon={data.kind === "video" ? <Video size={15} strokeWidth={1.5} /> : <Phone size={15} strokeWidth={1.5} />} label="Call">
              <p className="text-[14px] font-semibold text-ink">
                {data.kind === "video" ? "Video" : "Voice"} call · {data.minutes} min
              </p>
            </Row>
            <Row icon={<CalendarDays size={15} strokeWidth={1.5} />} label="When">
              <p className="text-[14px] font-semibold text-ink">{data.whenLong}</p>
              {data.conflict && <p className="mt-1 text-[12px] text-muted">{data.conflict.replace(" · ", " — ")}</p>}
            </Row>
            <Row icon={<CreditCard size={15} strokeWidth={1.5} />} label="Payment">
              <p className="text-[14px] font-semibold text-ink">{data.priceLabel}</p>
              <p className="mt-1 max-w-[340px] text-[12px] leading-[17px] text-muted">{data.paymentNote}</p>
            </Row>
          </dl>

          {data.message && (
            <div className="mt-7 rounded-xl bg-[#f5f5f8] px-4 py-3.5">
              <p className="text-[11.5px] text-muted">{data.messageFrom}</p>
              <p className="mt-1.5 text-[13.5px] leading-[20px] text-ink">“{data.message}”</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-[#eeeef1] px-7 py-5">{footer}</div>
      </aside>
    </div>,
    document.body,
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f5f5f8] text-[#55555d]">{icon}</span>
      <div>
        <dt className="text-[12px] text-muted">{label}</dt>
        <dd className="mt-0.5">{children}</dd>
      </div>
    </div>
  );
}

export { OutlineBtn, SolidBtn, fmtRupees };
