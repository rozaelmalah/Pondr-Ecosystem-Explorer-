# Changelog

## V3.2 · 2026-12-23 · Real code structure
- The single 141 KB page is now a proper project: an HTML shell, `css/styles.css`, and 19 JavaScript modules in `js/` (pond, sound, ponds, backend, sign-in, teams, suggestions, admin, shortlist, swipe, catch, stats, search, tour…). Same app, same behavior.

## V3.1 · 2026-12-23 · Credit and security
- About: a thank-you to [techmap](https://github.com/mluggy/techmap) by Michael Lugassy, the source of Pondr's company data, with links. The city pond also credits [startup-db](https://github.com/tensorspace-ai/startup-db).
- Database: `07-hardening.sql` applied. Internal helper functions can no longer be called by signed-out visitors, and `my_email()` has a fixed search path.
- Account security: two-factor sign-in on the hosting, database and code accounts.

## V3.0 · 2026-11-26 · A second pond
- New pond for **Smart City, Energy & Infrastructure** at `/#city`, with its own welcome line, 488 companies, 4 groups and 19 subcategories, and a demo at `/#city-demo`.
- Accounts, teams, invites, suggestions and funnel counts belong to one pond; the two ponds never see each other.
- Welcome screen: the startup count line is now easier to read on the water.
- About: "Pondr is growing into more fields."

## V2.2 · 2026-11-25 · New welcome screen
- "Fish out your next healthtech partner." with Get started, I already have an account, and a small demo link.
- Anonymous funnel counts (welcome, demo, get started, sign-up, sign-in) for the owner.

## V2.1 · 2026-11-25 · Teams
- Permanent company IDs (Israeli registration numbers).
- Open sign-up with a clean pond; create a team, invite, accept, leave; one team per person.
- Team view with per-person chips; suggest a fix or a company, reviewed by the owner.
- Admin: review queue, people, teams. Public read-only shortlist link with Excel download.

## V2.0 · 2026-11-25 · Quick wins
- Show / hide password, bigger card text, sound choice remembered and quieter, reopen on the same card after checking a company's website.

## V1 · 2026-11-19 · Launch
- Swipe to catch, release or maybe; notes; Fix-it for unclear companies; Pick your waters; My catch with Excel export; stats; koi pond theme with water sounds; demo pond.
- Live on Vercel + Supabase the same day, with a team of four reviewers.
