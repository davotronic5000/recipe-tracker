# Omnomnomicon

A cutesy-cartoony-Lovecraftian recipe box, built with Next.js and deployed on Vercel. Recipes have
an ingredients list (ordered by when they're used), a step-by-step method (with optional photos per
step), and an optional header image of the finished dish. Claude can post recipes directly into the
app during a chat, via a built-in remote MCP server.

## Stack

- **Next.js (App Router)** on Vercel
- **Vercel Postgres (Neon)** via Drizzle ORM — `src/db/schema.ts`
- **Vercel Blob** for images
- **`/api/mcp`** — a remote MCP server (using `mcp-handler`) exposing recipe tools to Claude

## 1. Local setup

```bash
npm install
cp .env.example .env.local
```

You'll need a `DATABASE_URL` to run anything that touches the database locally. Easiest path: create
the Vercel Postgres database first (step 2 below), pull its env vars locally with `vercel env pull
.env.local --environment=production`, then come back here.

Apply the schema to whichever database `DATABASE_URL` points at:

```bash
npm run db:migrate
```

(`db:migrate` applies the versioned SQL files in `./drizzle` and is safe to re-run. `db:push` also
works for quick local iteration, but its interactive confirmation prompt can hang in some terminals
— prefer `db:migrate` whenever you're not actively iterating on the schema.)

**Changing the schema:** edit `src/db/schema.ts`, then run `npm run db:generate` to create a new
versioned SQL file under `./drizzle`, and commit it. That's it — no manual apply step needed
against production; see below.

Run the dev server:

```bash
npm run dev
```

## 2. Deploy to Vercel

1. Push this repo to GitHub and [import it into Vercel](https://vercel.com/new).
2. In the Vercel project, go to **Storage** and add:
   - **Postgres** (Neon) — this sets `DATABASE_URL` automatically.
   - **Blob** — this sets `BLOB_READ_WRITE_TOKEN` automatically.
3. Add the remaining environment variables under **Settings → Environment Variables**:
   - `MCP_API_KEY` — a random secret, e.g. generate one with `openssl rand -hex 32`. This is what
     authenticates Claude's connector — treat it like a password.
   - `SITE_URL` — `https://omnomnomicon.co.uk` (used in the text Claude's tools return).
   - `ADMIN_PASSWORD` — the password required to log in at `/login` and create/edit/delete recipes on
     the website. Browsing is public; writing is not. Changing this value instantly invalidates any
     existing login session (see `src/lib/auth.ts`).
4. Redeploy. The build itself applies any pending migrations from `./drizzle` before running
   `next build` (see `scripts/migrate.mjs`, wired into the `build` script in `package.json`) — so the
   schema is always in sync with the deployed code, with no manual step. A build fails loudly if
   migrations fail, rather than deploying against a mismatched schema.

   (Committing a new migration file, per the "Changing the schema" note above, is the only thing you
   ever need to do — the next deploy applies it automatically.)

## 3. Connect the domain

In the Vercel project, go to **Settings → Domains** and add `omnomnomicon.co.uk`. Vercel will show
you either nameservers to point the domain at, or an A/CNAME record to add at your registrar —
follow whichever it gives you.

## 4. Connect Claude to your recipe box

The app exposes a remote MCP server at `https://omnomnomicon.co.uk/api/mcp` with these tools:

| Tool | What it does |
|---|---|
| `list_recipes` | List all recipes (title, slug, tags) |
| `get_recipe` | Fetch one recipe's full detail by slug |
| `create_recipe` | Post a new recipe |
| `update_recipe` | Update an existing recipe by slug |
| `delete_recipe` | Delete a recipe by slug |
| `set_header_image` | Attach/replace a recipe's header image from a URL |
| `set_step_image` | Attach/replace a specific method step's photo from a URL |

To add it as a custom connector in claude.ai:

1. Go to **Settings → Connectors → Add custom connector**.
2. URL: `https://omnomnomicon.co.uk/api/mcp?key=YOUR_MCP_API_KEY` (substitute the `MCP_API_KEY`
   value you set in step 2).

claude.ai's custom connector UI currently only offers OAuth for header-based auth, so the server
also accepts the key as a `?key=` query param on the connector URL itself — no separate auth step
needed. A request with a missing or wrong key gets a plain 401.

Once connected, while you're developing a recipe with Claude in chat, just ask Claude to post it —
it'll call `create_recipe` directly and give you the live link.

Image URLs passed to any tool (header or step images) must be publicly reachable — the server
downloads and stores them permanently in Vercel Blob rather than linking out.

## Access control

Browsing (`/`, `/recipes/[slug]`) is fully public — no login needed. Creating, editing, and deleting
recipes on the website requires logging in at `/login` with `ADMIN_PASSWORD`; this is enforced both
in `src/middleware.ts` (redirects unauthenticated visitors away from `/recipes/new`,
`/recipes/[slug]/edit`, and `/api/upload`) and again inside each server action / route handler via
`requireAdmin()` in `src/lib/auth-server.ts`, so the checks don't rely on the UI alone. The MCP
server is separately gated by `MCP_API_KEY` (see below) and requires it for every tool, including
reads — it's for your own Claude sessions, not public browsing.

## Data model

- `recipes` — title, slug, description, header image, servings/prep/cook time, tags
- `ingredients` — belongs to a recipe, ordered, `amount` / `unit` / `name` / `notes`
- `steps` — belongs to a recipe, ordered, `instruction` / optional `imageUrl`

See `src/db/schema.ts` for the full Drizzle schema and `src/lib/recipes.ts` for the shared
data-access layer used by both the web UI and the MCP tools.
