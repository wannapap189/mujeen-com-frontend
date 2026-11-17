# MUJEEN community — Next.js frontend and backend

Private source for the selected **B pink** MUJEEN community experience. Thai, English and Traditional Chinese are supported at `/`, `/en/` and `/zh/`.

The repository contains two Next.js applications, shared editorial content and the source of the static design preview. Publishing this repository does not deploy either application or change the existing MUJEEN websites.

## Run locally

Use Node.js 24 or newer and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm prepare
cp .env.example .env
pnpm dev
```

On Windows, use `Copy-Item .env.example .env` instead of `cp`.

Frontend: http://127.0.0.1:3000  
Backend: http://127.0.0.1:3101

`pnpm build` prepares the content and builds both applications. `pnpm start` starts both production servers. The runner binds to loopback; place a trusted HTTPS reverse proxy in front for deployment.

## Repository structure

| Directory | Purpose |
| --- | --- |
| `apps/frontend` | Next.js pages, account UI, server proxy, interactive reading and community tools |
| `apps/backend` | Next.js API, authenticated sessions, SQLite storage, LINE Login and content endpoints |
| `packages/content` | Generated multilingual content, public tarot metadata and server-only interpretations |
| `legacy` | Editorial source modules and static design assets used by the importer |
| `scripts` | Content preparation, import, development and build commands |
| `tests` | API authorization, persistence, LINE protocol mocks, content and HTTP integration checks |

Keep the CSS, JavaScript and image assets in `legacy/dist` in the repository. HTML pages and generated content JSON are ignored and rebuilt by `pnpm prepare`. `apps/frontend/public` is also generated. A fresh clone can build the complete site from the checked-in source and assets.

## Implemented

- 241 source-linked magazine articles in three languages, with editorial artwork, category/source filters and sharing.
- 45 travel destinations (24 in Thailand and 21 abroad), a Muntra Siam temple hub with six dedicated chapters, a reading room and original printable starter guides.
- 51 authorised teacher-video excerpts connected to 74 articles, with Thai, English and Traditional Chinese subtitle tracks.
- Twenty-two Major Arcana cards and a MUJEEN back, one- or three-card selection, shuffle/reveal animation, image export and reading history.
- In the Next.js application, full tarot interpretations are served only through the authenticated backend. They are removed from frontend HTML and public JSON during preparation.
- Password hashing, HttpOnly sessions, account-owned bookmarks, private saved tarot history and explicit marketing preferences.
- Thirty quiz questions, daily rotation and replay without extra first-answer points. These are learning points, not spendable rewards.
- Booking requests with idempotency. Requests are not confirmed appointments or payments.
- LINE authorization with PKCE, state, nonce and verified ID tokens. Connecting an account and following the Official Account are distinct actions.
- Symbolic online offerings, downloadable greeting cards, a daily Chinese almanac and date-filtered public event data.
- Monthly calendars for 2026–2027 with separate Chinese worship-day, Thai observance and festival filters. Chinese dates are checked against 730 Hong Kong Observatory table entries. The 99 Thai observance dates use foreign-published traditional calendars; source tables live in `legacy/calendar-data-v30`.

The static design preview keeps browser-local activity and clearly identifies preview behavior. It is not the deployed Next.js member database. Tarot interpretations remain locked when a real member-session and protected-reading endpoint are not connected; the selected cards are preserved for the sign-in return.

## Checks

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm test:integration
```

LINE protocol tests use controlled mock responses. They do not certify the owner's live LINE channel configuration.

## Production setup still required

1. Choose a Node.js hosting environment and configure HTTPS, `APP_ORIGIN`, `BACKEND_URL`, `SITE_URL` and secure cookies.
2. Set `DATABASE_PATH` to persistent storage, restrict backend network access and configure tested backups. This SQLite setup is not for disposable serverless filesystems or several independent database replicas.
3. Set `REGISTRATION_ENABLED` deliberately. Email verification and password recovery need an email provider and their completion before a broad public password-based launch.
4. Add backend-only LINE credentials. Register the callback `https://YOUR-ORIGIN/api/v1/auth/line/callback`. Link the intended Official Account before enabling the add-friend option.
5. Supply the owner's existing lottery, tarot-provider and eBook integrations where required. Original eBook files, payments, physical ritual fulfilment, NFC verification and blockchain registration are not fabricated by this project.
6. Review the public privacy notice, retention policy, event-source terms and multilingual editorial content before the production domain cutover.
7. Keep `SITE_INDEXABLE=false` for previews. Enable indexing only for the canonical production domain and submit its sitemap after checks.

Taiwan event coverage is limited to the connected source. Old or unavailable data is hidden, not represented as current. Chinese almanac interpretations are cultural calendar information, distinct from Hong Kong Observatory date data and from personal teachings by Ajarn Khaek Muntra Siam.

## Secrets and ownership

The public [`llms.txt`](llms.txt) is a curated guide to MUJEEN's editorial pages. Its source is `legacy/llms.txt`; `pnpm prepare` validates its internal routes and copies it into the generated public website. The design import also updates the repository-root copy for review. It follows the [llms.txt proposal](https://llmstxt.org/) and does not control crawler access or guarantee search rankings. The separate workspace `LLMS.txt` is a private project handoff and is excluded from this repository and the website.

Never commit live credentials, member databases, private customer data or the owner's commercial planning notes. Use `.env.example` only as a blank configuration reference.

Code, logos, artwork, editorial content and source-video rights are retained for the MUJEEN project. This private repository does not grant an open-source licence or permission to reuse third-party media.

