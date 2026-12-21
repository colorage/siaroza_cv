---
type: case-study
slug: sunsethunters-club
order: -2
needs_translation: false
locale: en
title: Sunset Hunters Club
subtitle: From a golden-hour camera ritual to iOS release, Play Store beta, and automated social ops
cover: sunsethunters-club/cover.jpg
summary: >-
  Solo-built mobile community and operating stack for one live sunset a day: React Native app with native countdown
  widgets, Supabase moderation and GDPR publishing workflows for Instagram and Threads, and a zero-SDK first-party
  analytics dashboard.
stack:
  - React Native
  - Expo
  - TypeScript
  - Swift
  - Supabase
  - OpenAI API
  - MapLibre
  - Meta Graph & Threads API
---

## One live sunset a day

Sunset Hunters Club turns daily golden hour into a single shared ritual: step outside, take one live photo while your local sunset window is open (about an hour around sunset), and leave camera-roll uploads behind. Every approved shot joins a 24-hour community feed, an interactive world map, personal streaks, regional leaderboards, and the daily Photo of the Day contest.

Live links: [sunsethunters.club](https://sunsethunters.club/) · [App Store (iOS)](https://apps.apple.com/app/sunset-hunters/id6755496827) · [Google Play (Android beta)](https://play.google.com/apps/testing/club.sunsethunters.app) · [@sunsethunters.club on Instagram](https://www.instagram.com/sunsethunters.club/).

![Sunset Hunters Club web globe with live day–night terminator and local countdown](sunsethunters-club/web-globe.jpg)

*The companion web portal at sunsethunters.club renders a Canvas 2D dot globe from Natural Earth data with a live geometric terminator powered by NOAA solar equations.*

## Context

Turning a quiet daily habit into a cross-platform social product requires more than a camera screen. The app had to compute sunset windows accurately across latitudes, surface countdowns outside the app, screen every user upload before publication, pass both App Store and Google Play user-generated content reviews, obtain verifiable consent before resharing member photos on Instagram, run consistent editorial conversations on Threads, and measure retention without adding third-party tracking SDKs.

## Effort

**Duration.** ~14 months (October 2025 – December 2026; 238 app commits, 36 site commits, 53 database migrations, 19 Edge Functions, 156 test files)

**Role.** Founder, Design Engineer & Full-Stack Developer

**Team.** Solo

### Constraints

- Camera locked outside the local sunset window, requiring clear reviewer instructions and 24/7 access to feed, map, and profile screens
- User-generated photos governed by App Store Guideline 1.2, Google Play UGC/CSAE rules, and EU/Polish GDPR
- Zero third-party analytics or crash SDKs — every product metric computed from first-party database signals
- Strict Meta platform limits: no Instagram member OAuth, no automated likes on Threads, and gated `threads_keyword_search` App Review

### What was hard

- Keeping legal Terms and Privacy versions (`TOU-2026-12-17` / `PP-2026-12-19`), server-side consent timestamps, and publishing jobs aligned so no photo can ever be reposted without active, explicit permission
- Shipping reliable native countdown widgets across iOS Live Activities (APNs push-to-start) and Android alarms without storing precise user coordinates
- Clearing App Store review and Google Play's closed-testing track for a live-camera social app built solo

```mermaid
flowchart TD
  mobile["Mobile app (iOS & Android + native widgets)"]
  backend["Supabase backend (Auth, Storage, 19 Edge Functions)"]
  mod["OpenAI pre-publication moderation"]
  feed["Community feed, map & leaderboards"]
  insta["Instagram ops (/insta + Graph API)"]
  threads["Threads ops (/threads + Chrome extension)"]
  stats["First-party analytics (/stats)"]
  mobile --> backend
  backend --> mod
  backend --> feed
  backend --> insta
  backend --> threads
  backend --> stats
```

## Mobile app, iOS release, and Google Play

```gallery
- src: sunsethunters-club/screen-home.jpg
  alt: Home screen with live sunset window countdown, streak counter, country rank, and tonight's global sky
- src: sunsethunters-club/screen-feed.jpg
  alt: Live 24-hour community feed showing sunset photos from around the world and Ray counts
- src: sunsethunters-club/screen-map.jpg
  alt: Interactive world map with 24H and All Time toggles on OpenFreeMap and OpenStreetMap tiles
- src: sunsethunters-club/screen-journal.jpg
  alt: Monthly sunset journal grid tracking captured skies day by day
- src: sunsethunters-club/screen-leaderboard.jpg
  alt: World, Country, and City leaderboards ranking Rays, captures, and best sunset
```

### Core mechanics and native countdown widgets

The mobile client is built with Expo, React Native, and TypeScript in eight languages (`en`, `be`, `pl`, `uk`, `ru`, `de`, `fr`, `es`). Maps use MapLibre over OpenFreeMap tiles with Nominatim reverse geocoding (coordinates rounded server-side to ~1 km) and public-domain Natural Earth sea and ocean names.

A custom native module (`SunsetCountdown`) bridges both platforms to surface the golden hour before the app is opened:

- **iOS:** ActivityKit Live Activities on the Lock Screen and Dynamic Island, driven by a minute-level `sunset-live` Edge Function using APNs push-to-start with up to 366 days of precomputed solar times and no precise coordinates stored.
- **Android:** Home Screen widget pairing non-waking minute alarms with wakeup phase-boundary alarms so countdowns never tick below zero and survive reboot or clock changes.

### Safety, privacy, and moderation

Every capture passes through a two-phase `moderate-photo` Edge Function: immutable JPEGs stage in a private bucket, OpenAI `omni-moderation-latest` screens both full frame and thumbnail, and only approved files promote to public storage. Photos automatically enter quarantine after reports from three distinct accounts, feeding a private `/moderate` 24-hour review queue. Users can export a machine-readable JSON copy of their data or delete their account in-app — triggering Sign in with Apple token revocation (Guideline 5.1.1(v)) and hourly storage cleanup retries.

### iOS App Store release and Google Play closed testing

- **iOS App Store (`id6755496827`):** Released v1.17.1 in December 2026 across 174 territories (excluding mainland China) after TestFlight validation. Ships localized metadata and screenshots, native Sign in with Apple with deletion revocation, an explicit Privacy Manifest, and **Tracking: No**.
- **Google Play (`club.sunsethunters.app`):** Automated `.aab` builds via EAS Build with excess permissions stripped from the merged release manifest (keeping only `CAMERA`, foreground `ACCESS_COARSE_LOCATION`, and optional `POST_NOTIFICATIONS`), Play Data Safety and CSAE declarations, an external account-deletion web flow, and a live closed-testing beta track.

![Afterglow Collection — geometric achievement stickers for streaks, countries, and Photo of the Day](sunsethunters-club/stickers.png)

*The Afterglow Collection: geometric achievement stickers awarded for capture milestones, streaks, countries visited, Rays given and received, and Photo of the Day wins.*

## Instagram Photo of the Day publishing system

Photo of the Day competes by UTC upload day, counting Rays from other members during a photo's first 24 hours. Resharing winning community images on `@sunsethunters.club` required a strict copyright and GDPR workflow rather than a blind repost script.

Under `TOU-2026-12-17`, winners choose from three non-preselected options — **Yes, with my nickname**, **Yes, without my name** (credited as “Sunset Hunters Club member”), or **Don't publish** — stored via RPC with a `chosen_at` consent timestamp. Instagram collaboration invites (`collab_invite`, `collab_username`) require a separate opt-in and never collect passwords or OAuth logins.

```mermaid
flowchart TD
  win["Settled Photo of the Day (UTC day)"]
  consent["Verify TOU-2026-12-17 consent & byline"]
  strip["Re-encode JPEG without EXIF or GPS"]
  people["OpenAI vision people-check"]
  crop["4:5 center crop & 5-min signed URL"]
  reserve["Final recheck & atomic DB reservation"]
  publish["Meta Graph API v26.0 publish"]
  withdraw["Removal queue on opt-out or delete"]
  win --> consent --> strip --> people --> crop --> reserve --> publish
  publish --> withdraw
```

Publishing runs through the private `/insta` moderation dashboard backed by `admin-insta` and `potd/publish.ts` on Facebook Graph API v26.0:

- Re-encodes pixel data only (stripping EXIF and GPS), center-crops tall images to 4:5, and stages files behind a 5-minute signed URL.
- Runs an OpenAI vision check (storage disabled, no face templates saved) to skip any frame containing a recognizable person or uncertain result.
- Rechecks live consent right before calling Meta, reserves each contest date atomically via `reserve_club_winner`, and cleans up staging objects afterward.
- Automatically queues published links with `removal_requested_at` if a member opts out, deletes or replaces the photo, or moderation hides it.

## Threads automation and Chrome extension

The private `/threads` dashboard (with an instant Belarusian / English toggle) manages a rolling 7-day text-only editorial schedule through the `threads` Edge Function and an hourly `threads-tick` cron job. Because posts contain no member photos, Instagram media consent rules do not apply. Tokens auto-refresh two weeks before expiry, and `dry_run` test mode guards scheduling until reviewed.

### Rolling 7-day editorial calendar

- **Monday:** Next-feature community prompt with an optional 2–4 option Threads poll.
- **Tuesday:** Most populous UN member state with zero visible club photos (refreshed at publish time and tagged with a Threads `topic_tag`).
- **Wednesday:** Best sunset memory prompt inviting replies.
- **Thursday:** Non-repeating fact rotating across four tags (`🌅 sunset`, `☀️ sun`, `🌿 habits`, `📍 spots`).
- **Friday:** Most populous GeoNames city (top 211 outside mainland China) with no visible photo within 25 km, enforcing a 5-week per-country cooldown and `topic_tag`.
- **Saturday:** “New this week” changelog drafted from the last 7 days of GitHub commits via `gpt-4.1-mini` (**manual Publish only**).
- **Sunday:** Aggregate weekly community update (new photos, hunters, country flags, and new city count).

### Human-in-the-loop compliments and Manifest V3 extension

Server-side `keyword_search` prepares up to 10 daily preview cards with a 30-day per-author cooldown and click-to-send confirmation — automatically pausing on permission errors while `threads_keyword_search` awaits Meta App Review.

To support natural engagement in the browser, a companion **Manifest V3 Chrome extension** (`threads-extension/`) brings the same 50-phrase library and 30-day author cooldown directly into the Threads web feed. It renders a compact 3-phrase bar under each post, refuses to auto-send on the club's own posts or cooled-down authors, and adds toggles to hide replied posts and restrict custom feeds to the last 24 hours.

![Private /threads dashboard showing the rolling 7-day editorial schedule and draft controls](sunsethunters-club/threads-dashboard.jpg)

*The private `/threads` dashboard rendered here with illustrative sample data (live credentials and drafts stay behind bearer-token admin auth).*

## First-party stats to analyze

Because the mobile app ships zero third-party analytics or crash-reporting SDKs, all product telemetry is computed directly inside Postgres (`public.admin_stats(from, to, tz)`). The `admin-stats` Edge Function returns aggregates only — no user IDs, emails, or names — to a zero-dependency `/stats` dashboard featuring custom interactive SVG charts, keyboard navigation, and CSV export.

The dashboard tracks four groups of metrics to analyze product health:

- **Audience & activity:** DAU, WAU, MAU, Stickiness (DAU/MAU), and period-over-period deltas, derived from `auth.audit_log_entries` (logins, session refreshes, sign-ups), uploads/publishes, and Rays given in the viewer's time zone, excluding deleted accounts.
- **Growth, retention & churn:** New users, growth rate, rolling D1 / D7 / D30 retention (only eligible cohorts), weekly sign-up cohort retention heatmap, churn rate, and resurrected users.
- **Engagement:** Active days per user, share of active users posting photos, share giving Rays, Rays per active user, and photos per poster.
- **Acquisition & content funnel:** Platform (first session user-agent: iOS, Android, Web), sign-up provider (Apple, Google, Email), top countries (merging ISO codes and name fallbacks), plus the moderation funnel (uploads → published → rejected / failed) and country breakdown of published skies. Store search and ad attribution stay cleanly in App Store Connect and Play Console.

![Private /stats analytics dashboard with custom SVG DAU/WAU/MAU charts and KPI tiles](sunsethunters-club/stats-dashboard.jpg)

*The private `/stats` dashboard rendered here with illustrative sample data — production figures remain gated behind admin authentication.*

## Outcome

- Shipped the live web terminator globe (`sunsethunters.club`), **iOS App Store v1.17.1** across 174 territories in 8 languages, and the **Google Play closed-testing beta** for Android.
- Built the complete supporting platform solo: 53 Supabase migrations, 19 Edge Functions, 156 automated test files, native iOS Live Activities, and an Android Home Screen countdown widget.
- Put repeatable, compliant operations in place: human-verified Instagram Photo of the Day publishing (`/insta`), a 7-day Threads editorial engine (`/threads`) plus Manifest V3 Chrome extension, a 24-hour moderation queue (`/moderate`), and zero-SDK first-party product analytics (`/stats`).
