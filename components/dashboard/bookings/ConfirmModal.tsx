"use client";

import { useState } from "react";
import Modal from "../Modal";

/** Generic destructive confirmation (cancel a call / cancel all upcoming calls). */
export default function ConfirmModal({
  title,
  body,
  confirmLabel,
  cancelLabel = "Keep calls",
  onCancel,
  onConfirm,
}: {
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal label={title} onClose={onCancel} width={460}>
      <div className="p-7">
        <h2 className="text-[19px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <div className="mt-2 text-[14px] leading-[21px] text-muted">{body}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="h-[42px] rounded-[9px] border border-[#e3e3e8] bg-white px-5 text-[14px] font-semibold text-ink transition hover:bg-panel"
          >
            {cancelLabel}
          </button>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await new Promise((r) => setTimeout(r, 400));
              onConfirm();
            }}
            className="h-[42px] rounded-[9px] bg-[#c9544c] px-5 text-[14px] font-semibold text-white transition hover:bg-[#b8473f] disabled:opacity-70"
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
