# Creators.app — Login & Bookings flows

A pixel-focused implementation of the **Login** and **Bookings** flows from the Figma assignment, built with
Next.js (App Router), React, TypeScript and Tailwind CSS 4. There is no backend: authentication and bookings are
mocked and persisted in `localStorage`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## What's built

**Login** (`/`)
- Email sign-in → existing account (password) or new account (create password)
- Mobile number → 6-digit OTP, with paste support, resend countdown and error state
- Forgot password → "check your inbox" state
- Google / Apple buttons (mocked)
- Complete profile: photo upload with real crop/zoom modal, validation, taken-username suggestions, upload-failure modal
- "Here's your website" preview with colour and font pickers

**Dashboard shell** (`/dashboard`) — sidebar, user menu, global toast, call notifications.

**Bookings** (`/dashboard/bookings`)
- First-time intro state and the working calls page
- Fan / brand request cards, request side panel, Accept, Decline (reason modal + Undo), cancel a call / cancel all
- Upcoming list with "starts in…", join window and live states, plus the "call starting" / "live now" notifications

**Availability & pricing** (`/dashboard/bookings/availability`)
- Weekly hours with inline add/edit (greyed-out "in use" times), copy-hours popover, timezone, booking rules, barter card
- Add-unavailable-days calendar with range selection and a booked-calls warning
- Save with loading → success toast, plus both unsaved-changes prompts (leaving the page / switching to Pricing)
- Pricing tab (video & voice × 15/30/60 min)

## Mock rules (for reviewers)

| Thing | Value |
| --- | --- |
| Existing account | any valid email **not** starting with `new` — password `Aanya@123` |
| New account | email starting with `new` (e.g. `new.you@example.com`); password needs 8+ chars with a letter, number and symbol |
| OTP | `482916` |
| Taken username | `aanya`, `admin`, `creator`, `creators`, `test`, `kapoor` |
| Upload failure | upload a file with `fail` in its name |

The floating **Demo hints** (login) and **Demo controls** (dashboard) pills are reviewer aids, not part of the design.
Demo controls let you jump the "today's call" between *2h 15m before*, *10 min before* and *live*, switch the Bookings
page between first-time / set-up states, and restore the seeded requests.

The mock "today" is fixed at Mon 5 Oct 2026 so the dates in the design stay consistent.

## Notes

- Out of scope (not in the Figma flows): Messages, Analytics, Brands & Work, DM Automation, Scheduling, Wallet and
  Learn show a placeholder page.
- State lives in `lib/` (tiny `useSyncExternalStore` stores); UI is in `components/auth` and `components/dashboard`.
