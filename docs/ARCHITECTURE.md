# How Pondr works

## Overview

```
Phone / browser ──► Vercel (static files)        app/index.html, app/data/*.json, icons, PWA files
       │
       └────────► Supabase                       Postgres + Auth + row-level security + SQL functions
```

There is no custom server. The page runs entirely in the browser; everything shared or saved goes to Supabase, where access rules decide who can read or change what.

## Front end (`app/`)

- `index.html`: the whole app in one file. Plain JavaScript, no framework, no build step.
- `data/companies.json` (healthtech) and `data/city.json` (Smart City, Energy & Infrastructure): the company lists, loaded by the pond the visitor is in.
- `config.js`: the Supabase project URL and its **publishable** key. This key is meant to be public; it only lets a visitor do what the database's access rules allow.
- `manifest.webmanifest`, `sw.js`, `icons/`: install to the home screen (PWA).
- Demo mode (`/#demo`, `/#city-demo`) runs fully in memory with sample teammates and saves nothing.

## Ponds (domains)

One app, one entry link per pond: `/` for healthtech and `/#city` for Smart City, Energy & Infrastructure. Every account, team, suggestion and added company belongs to one pond, so the two never see each other. The owner can switch ponds from Profile.

## Back end (Supabase, `database/`)

- **Tables:** members, swipes (catch / release / maybe + note per person and company), company_edits (shared fixes), teams, invites, suggestions, companies_extra (approved additions), pondr_events (anonymous funnel counts).
- **Row-level security on every table:** you see your own picks and notes, plus your team's; company fixes are written only by the data-owner team; suggestions are read only by their author and the owner.
- **SQL functions** handle every sensitive action and check permissions inside: sign-up into a pond, create / leave a team, invite and accept, approve suggestions, owner admin views, and the public read-only shortlist link (`/#list=<token>`).
- The scripts in `database/` are numbered in the order they were run, and each one is safe to run again.

## Backups

Supabase's free plan has no automatic backups, so the owner keeps private snapshots of the database (people, picks, notes, teams) **off GitHub**.
Backups contain email addresses and private notes: they must never be committed to this public repository, and `.gitignore` blocks the usual file names (`PRIVATE*`, `*pondr-backup*`).

## Company IDs

Every company's permanent ID is its Israeli company registration number, so picks, notes and fixes survive data refreshes. Companies without one get a temporary `u…` ID until it is found; a refresh never overwrites or removes them.

## Shipping a change

1. Edit `app/`, test headless (Chrome and iPhone Safari), and check both demo ponds.
2. Database changes: add the next numbered SQL file, rehearse it on a local Postgres copy, run it in Supabase → SQL Editor.
3. Deploy `app/` to Vercel (`tools/deploy.py` with a short-lived token), then check that the live files match.
4. Commit with a short message and update `docs/CHANGELOG.md` and `docs/ROADMAP.md`.
