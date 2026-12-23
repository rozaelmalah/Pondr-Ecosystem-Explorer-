# Pondr 🐟

**Fish out your next partner.** Pondr turns Israel's healthtech ecosystem into a swipe game. Swipe through ~1,300 AI-tagged startups, catch the ones worth chasing, and build a shortlist with your innovation team. Now also for Smart City, Energy & Infrastructure.

> 🙏 **Built on [techmap](https://github.com/mluggy/techmap) by [Michael Lugassy](https://github.com/mluggy).** Pondr's company data comes from techmap, an open, carefully maintained map of Israeli tech companies. It made this project possible. Thank you, Michael! If you find Pondr useful, go give techmap a ⭐.

**Try it:** [pondr-koi.vercel.app](https://pondr-koi.vercel.app) · [Demo, no sign-up](https://pondr-koi.vercel.app/#demo) · [Smart City, Energy & Infrastructure pond](https://pondr-koi.vercel.app/#city)

![Pondr](docs/screenshots/hero.jpg)

## Why Pondr

Innovation teams scout startups from long spreadsheets: thousands of rows, inconsistent categories, and no easy way to agree as a team. First-round screening takes days, and most of it is reading.

Pondr makes that first pass fast and fun:

- **Swipe** right to catch, left to release, up for maybe. One company per card, with the essentials: what it does, who it serves, its clinical area, size, links and an AI-based flag.
- **Pick your waters.** Focus on the categories and clinical areas you care about, such as AI-native, digital health, medical devices, oncology or mental health.
- **Screen as a team.** Invite teammates, see who caught what, read their notes, and share a read-only shortlist link or an Excel export for the committee.
- **Fix the murky water.** Unclear companies come with an AI-suggested category; anyone can suggest a fix, and the data owner reviews it.
- **Two ponds, one app.** Healthtech at `/`, and Smart City, Energy & Infrastructure at `/#city`. Each pond's users and teams never see the other.

| Swipe | Pick your waters | Team view | Stats |
|---|---|---|---|
| ![Swipe](docs/screenshots/swipe.jpg) | ![Pick your waters](docs/screenshots/pick-your-waters.jpg) | ![Team view](docs/screenshots/team-view.jpg) | ![Stats](docs/screenshots/stats.jpg) |

## The data

- **Healthtech:** 1,367 Israeli health companies from [techmap](https://github.com/mluggy/techmap) (category "Health"), each tagged with AI: who it serves, clinical area, AI-based, and a suggested category for unclear ones.
- **Smart City, Energy & Infrastructure:** 488 companies, 389 from techmap and 99 from [startup-db](https://github.com/tensorspace-ai/startup-db), sorted into 4 groups and 19 subcategories and tagged with AI (who it serves, hardware or software, AI-based).
- Every company keeps a permanent ID, its Israeli company registration number, so picks, notes and fixes survive data refreshes.

See [Data sources and licenses](DATA-LICENSE.md).

## How it's built

A product case study by Roza Elmaleh: product vision, UX and every product decision are hers; AI coding agents (Claude) wrote the code. Idea to production in one day, then iterated with real users.

- **Front end:** plain JavaScript split into 19 focused modules (`app/js/`), one stylesheet (`app/css/`) and a small HTML shell. No framework and no build step; installable on a phone as a PWA. Animated koi pond, water sounds, swipe gestures.
- **Back end:** [Supabase](https://supabase.com): Postgres, email sign-in, row-level security on every table, and database functions for every sensitive action (sign-up, teams, invites, suggestions, admin).
- **Hosting:** [Vercel](https://vercel.com).

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). What's next: [docs/ROADMAP.md](docs/ROADMAP.md). What changed: [docs/CHANGELOG.md](docs/CHANGELOG.md).

## Repository

```
app/             the web app as deployed: index.html (markup), css/, js/ (modules), data/, icons/, PWA files
database/        Supabase SQL, numbered in the order it was run
data-pipeline/   scripts that built and tagged the Smart City data
docs/            architecture, roadmap, changelog, screenshots
tools/deploy.py  deploy app/ to Vercel with a token
```

## Want a pond for your domain?

Pondr is growing into more fields. Write to [rozaminov3@gmail.com](mailto:rozaminov3@gmail.com).
