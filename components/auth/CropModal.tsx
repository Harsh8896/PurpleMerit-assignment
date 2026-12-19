"use client";

import { useCallback, useRef, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { AuthCard, PrimaryButton } from "./ui";

const BOX = 376; // crop viewport (px)
const R = 140; // crop circle radius (px)

export default function CropModal({
  src,
  width,
  height,
  onCancel,
  onSave,
}: {
  src: string;
  width: number;
  height: number;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [rawPos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const base = Math.max((2 * R) / width, (2 * R) / height);
  const scale = base * zoom;
  const dispW = width * scale;
  const dispH = height * scale;

  const clamp = useCallback(
    (x: number, y: number, dw = dispW, dh = dispH) => ({
      x: Math.max(-(dw / 2 - R), Math.min(dw / 2 - R, x)),
      y: Math.max(-(dh / 2 - R), Math.min(dh / 2 - R, y)),
    }),
    [dispW, dispH],
  );

  // keep the image covering the circle whenever zoom changes (derived, so no effect needed)
  const pos = clamp(rawPos.x, rawPos.y);

  function onPointerDown(e: React.PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const { sx, sy, ox, oy } = drag.current;
    setPos(clamp(ox + e.clientX - sx, oy + e.clientY - sy));
  }
  function onPointerUp() {
    drag.current = null;
  }

  function save() {
    const img = imgRef.current;
    if (!img) return;
    const OUT = 480;
    const canvas = document.createElement("canvas");
    canvas.width = OUT;
    canvas.height = OUT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sx = (dispW / 2 - R - pos.x) / scale;
    const sy = (dispH / 2 - R - pos.y) / scale;
    const sw = (2 * R) / scale;
    ctx.drawImage(img, sx, sy, sw, sw, 0, 0, OUT, OUT);
    onSave(canvas.toDataURL("image/jpeg", 0.88));
  }

  return (
    <AuthCard width={440}>
      <div className="px-8 pb-8 pt-8">
        <h3 className="text-center text-[20px] font-bold tracking-[-0.01em] text-ink">Crop your photo</h3>
        <p className="mx-auto mt-2 max-w-[300px] text-center text-[12px] leading-[17px] text-muted">
          For best results, use a PNG or JPG image at least 300 × 300px.
        </p>

        <div
          className="relative mt-5 cursor-grab touch-none select-none overflow-hidden rounded-lg bg-[#222] active:cursor-grabbing"
          style={{ width: BOX, height: BOX, maxWidth: "100%" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={src}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: BOX / 2 + pos.x - dispW / 2,
              top: BOX / 2 + pos.y - dispH / 2,
              width: dispW,
              height: dispH,
              maxWidth: "none",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute rounded-full border border-white/90"
            style={{ width: R * 2, height: R * 2, left: BOX / 2 - R, top: BOX / 2 - R }}
          />
        </div>

        <div className="mt-4 flex items-center gap-3 text-[#8a8a8f]">
          <ImageIcon size={12} strokeWidth={1.5} />
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            aria-label="Zoom"
            className="h-[3px] flex-1 cursor-pointer appearance-none rounded-full bg-[#e2e2e5] accent-[#8f8f94] [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#c4c4c8]"
          />
          <ImageIcon size={16} strokeWidth={1.5} />
        </div>

        <div className="mt-5 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 text-[13px] font-medium text-muted transition hover:text-ink"
          >
            Cancel
          </button>
          <PrimaryButton type="button" onClick={save} className="!h-12 !w-[205px] !rounded-lg">
            Save Photo
          </PrimaryButton>
        </div>
      </div>
    </AuthCard>
  );
}
