"use client";

import CallsPage from "@/components/dashboard/bookings/CallsPage";
import FirstTimeIntro from "@/components/dashboard/bookings/FirstTimeIntro";
import { bookings } from "@/lib/bookings";

export default function BookingsPage() {
  const { setupDone } = bookings.use();
  return setupDone ? <CallsPage /> : <FirstTimeIntro />;
}
