import { notFound } from "next/navigation";

const TITLES: Record<string, string> = {
  messages: "Messages",
  analytics: "Analytics",
  "brands-work": "Brands & Work",
  "dm-automation": "DM Automation",
  "scheduling-posts": "Scheduling Posts",
  wallet: "Wallet & Earnings",
  learn: "Learn & Earn",
};

export function generateStaticParams() {
  return Object.keys(TITLES).map((section) => ({ section }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const title = TITLES[section];
  if (!title) notFound();
  return (
    <div className="px-10 py-9">
      <h1 className="text-[28px] font-semibold tracking-[-0.015em] text-ink">{title}</h1>
      <p className="mt-1 text-[14px] text-muted">This section isn’t part of the current build — head back to Bookings.</p>
    </div>
  );
}
