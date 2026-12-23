# Accessify AI

Point it at a website or a GitHub repo and it tells you where people using keyboards, screen readers or zoom will get stuck, mapped to WCAG and EN 301 549. Then it drafts fixes.

It's a Next.js app with accounts, plans and billing, not a command-line tool.

## How a scan works

**Websites.** Playwright opens the page and runs axe-core. A second pass tries things static rules miss: keyboard traps, focus order, visible focus, reflow at 320px, 200% text resize, orientation. A few judgement calls, such as whether link text makes sense, go to Gemini. If the browser can't start, a lighter HTML-only scan runs instead.

**Repos.** Nothing is cloned or executed. It reads files through the GitHub API (up to 200 files, 500KB each) and checks them with pattern rules and a syntax-tree pass over JSX and TSX. Later scans only look at files changed since the last one.

**Output.** A score, the violations with file and line for repo scans, suggested fixes from Gemini, a manual checklist for what software can't judge, and PDF or VPAT export.

An automated scan only finds part of what's wrong. A clean result does not mean a site is compliant.

## Running it locally

You need Node 20.9 or newer, a PostgreSQL database, a Clerk app, a Gemini API key and, for repo scans, a GitHub OAuth app.

```bash
git clone https://github.com/sid-vj/accessibility-scanner.git
cd accessibility-scanner
npm install        # also generates the Prisma client and downloads Chromium
```

Create `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/accessify"
DIRECT_URL="postgresql://user:password@localhost:5432/accessify"

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

GEMINI_API_KEY=

# OAuth callback: http://localhost:3000/api/auth/callback/github
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_EMAILS="you@example.com"

# Only for billing
NEXT_PUBLIC_PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_WEBHOOK_ID=
PAYPAL_PLAN_ID_STARTER=
PAYPAL_PLAN_ID_STARTER_ANNUAL=
PAYPAL_PLAN_ID_PRO=
PAYPAL_PLAN_ID_PRO_ANNUAL=
```

Use `.env`, not `.env.local`, because the Prisma CLI ignores the latter. Then:

```bash
npx prisma db push
npm run dev
```

and open http://localhost:3000.

## Where things are

| Path | What's there |
|---|---|
| `lib/workers/scan-worker.ts` | Website scans |
| `lib/workers/repo-worker.ts` | Repo scans |
| `lib/heuristics/` | Behaviour checks beyond axe-core |
| `lib/ast/`, `lib/source-analyzer.ts` | Source checks |
| `lib/en-301-549/` | EN 301 549 mapping |
| `app/api/generate-fix/` | Fix suggestions |
| `benchmark/`, `tests/` | Pages with planted failures, and scripts |

## Known limits

- The Gemini model names are written into the code, and some are old 1.5 models that Google has been retiring. Update them in `lib/ai-client.ts`, `lib/heuristics/ai-checks.ts` and `app/api/generate-fix/route.ts` if AI calls fail.
- Repo scans don't use AI yet. `lib/semantic-auditor.ts` is written but not connected.
- Scans run inside the web server process with no job queue, so a restart or a serverless timeout can leave one stuck in "Queued".
- The GitHub connection asks for the full `repo` scope, and the token is stored in your database. Treat that database accordingly.

## License

MIT
