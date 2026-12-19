"use client";

import { useCreator } from "@/lib/session";

/** Dashboard home — a skeleton page in the design; its job in this flow is to host the "any page" call notifications. */
export default function DashboardHome() {
  const creator = useCreator();

  return (
    <div className="px-[34px] pb-16 pt-8 pr-10">
      <h1 className="text-[26px] font-semibold leading-8 tracking-[-0.015em] text-ink">
        Good afternoon, {creator.firstName}
      </h1>
      <p className="mt-3 text-[14px] text-muted">Here&rsquo;s what&rsquo;s happening with your page today.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[110px] rounded-[14px] border border-[#ececef] px-5 py-5">
            <div className="h-2 w-[90px] rounded-full bg-[#dcd8d0]" />
            <div className="mt-3 h-[18px] w-[60px] rounded-[5px] bg-[#e3e2e6]" />
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-hidden>
        {[0, 1].map((i) => (
          <div key={i} className="h-[380px] rounded-[14px] border border-[#ececef] px-5 py-5">
            <div className="h-2 w-[320px] max-w-full rounded-full bg-[#dcd8d0]" />
            <div className="mt-3.5 flex flex-col gap-3.5">
              {[220, 320, 220, 320, 220].map((w, k) => (
                <div key={k} style={{ width: w }} className="h-2 max-w-full rounded-full bg-[#e8e8eb]" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
