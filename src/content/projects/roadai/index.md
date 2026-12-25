---
title: RoadAI
summary: "Dispatch system for airport-to-hotel transfers: a driver app, an operator dashboard with a live map, and AI that reads paper vouchers. Demo-ready, looking for the first pilot company."
order: 3
featured: false
stats: [["945", "automated tests and checks"], ["5 s", "to resume tracking after an OS kill (real phone)"]]
tags: [FastAPI, Flutter, React, PostgreSQL]
repo: https://github.com/diyor-ai/roadai-case-study
repoLabel: Case study (app code is private)
---
<figure class="video-fig video-fig--capped">
<video controls preload="none" playsinline width="1280" height="720" poster="/media/roadai-demo-poster.webp" aria-label="RoadAI demo: voucher photo, trip and delivery in the driver app, then the operator dashboard and live map">
<source src="/media/roadai-demo.mp4" type="video/mp4">
</video>
<figcaption>Demo video, 2 min 32 s, Turkish captions, no sound.</figcaption>
</figure>

The app and dashboard are in Turkish. The company and all data shown here are made up.

## The problem
Transfer companies on the Turkish coast drive passengers between airports and hotels. Three things hurt every day:

- **Paper vouchers.** Drivers retype the passenger name, hotel and phone on the road.
- **No delivery proof.** "Delivered" is a phone call, not a record.
- **Untracked vehicles.** The company cannot tell where a vehicle was outside working hours.

## What I built
- **Driver app** (Flutter, Android): voucher photo, trips, navigation, delivery and no-show, plus background tracking with an offline queue.
- **Operator dashboard** (React 19): trips, vehicles, drivers and a live Leaflet map, updated over a WebSocket.
- **Backend** (FastAPI) on PostgreSQL, using the PostGIS image.
- **Voucher reading** (Claude Haiku 4.5): the model reads three fields from the photo: passenger name, hotel and phone. It is told never to guess, and returns `null` instead.

![Operator dashboard with four vehicles on a map, one open popup and a vehicle list](./dashboard-live-map.webp)
*Live map: last signal, position age and active trip.*

**AI suggests, the driver decides.** No trip is created until the driver confirms the three fields.

![Driver app review screen with passenger name, hotel and phone filled in and a confirm button](./app-voucher-review.webp)
*The AI fills three fields; the driver checks them before a trip is created.*

I tested voucher reading on 40 synthetic vouchers that I made myself, ignoring case and accents:

| Passenger name | Hotel | Phone | Median time |
|---|---|---|---|
| 39/40 | 40/40 | 40/40 | 2.3 s |

Treat this as an upper bound. Real vouchers are not tested yet.

A delivery is a record, not a phone call. The server stores the distance to the destination and flags a suspicious one for the operator, but location never blocks a delivery. Database triggers block changes to closed trips.

![Driver app showing a completed trip and the distance to the destination](./app-trip-delivered.webp)
*A completed trip, with the distance to the destination.*

![Operator dashboard with today's trip counts above a table of trips](./dashboard-trips-today.webp)
*Today's counts and the trips list.*

## The hard part: a phone that turns GPS off
The first overnight test on a real Xiaomi/Redmi phone (HyperOS, Android 16) looked fine: the app stayed alive. But it had recorded almost nothing.

The phone's own logs showed why. The power manager had switched GPS off for about 6 hours while the phone lay still. My app asked for a position, got none, and skipped its heartbeat silently.

I changed three things:

- A heartbeat no longer needs a fresh GPS fix. It can carry the last known position, **with its age**.
- Every ping goes into a queue on the phone before it is sent.
- Tracking starts at once, even when the server is unreachable.

Results on the real phone, over two test nights and the days around them:

| Check | Result |
|---|---|
| Heartbeat | about every 5 minutes; longest gap 5 min 41 s on the second night |
| After an OS kill | back in 5 s |
| After a reboot | back in about 95 s, without opening the app |
| Server unreachable | 85 offline pings delivered later with their original times |

The app also warns the driver when battery optimization can stop tracking.

![Driver app with a red battery optimization warning and a button to open battery settings](./app-battery-warning.webp)
*The app warns when battery optimization can stop tracking.*

One limit remains: if someone force-stops the app, Android will not restart it. The server has to notice the silence; that alert is not built yet.

## How I worked
I built RoadAI alone between 15 September and 25 December 2026 by directing AI coding agents (Claude Code). The agents wrote most of the code. The specs, acceptance checks, design decisions and real-phone tests are mine. I verified every change against evidence: test output, database rows and phone logs.

**945 automated tests and checks** pass:

- 679 backend checks, in 22 scripts on a real PostgreSQL database
- 190 driver app tests
- 76 dashboard tests

## Where it stands
RoadAI is **demo-ready, looking for the first pilot company**. It has not run in a real fleet, and it is not pilot-ready yet. Before a pilot it still needs:

- a real-phone test of the latest tracking changes
- an alert when a phone stops reporting
- the paperwork for KVKK, the Turkish data protection law
- a release signing key
- production hosting

## Lessons
- Talk to more customers before building. Code was the fast part.
- Test on the target phone from week one. The emulator never showed the GPS problem.

Demo on request: hi@diyor.dev

Map data © OpenStreetMap contributors.
