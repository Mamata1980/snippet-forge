# SnippetForge 🔥

> A SaaS code snippet manager with a free tier, Pro upgrades, and public sharing — built with Next.js 14, SQLite, and Stripe.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

---

## ✨ Features

| Feature | Free | Pro |
|---------|------|-----|
| Snippets | Up to 10 | Unlimited |
| Public sharing links | ✅ | ✅ |
| Syntax highlighting | ✅ | ✅ |
| Tags & filtering | ✅ | ✅ |
| View & copy analytics | ✅ | ✅ |
| Priority support | — | ✅ |

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 20+
- npm 10+

### Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd snippet-forge

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env — at minimum set JWT_SECRET

# 4. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and register an account.

---

## 🌐 Deployment

### Option A — Render (Recommended, 1-click)

1. **Push this repo to GitHub.**
2. Go to [render.com](https://render.com) → **New** → **Blueprint**.
3. Connect your GitHub repo — Render will auto-detect `render.yaml`.
4. Fill in the required env vars in the Render dashboard:
   - `JWT_SECRET` — auto-generated ✅
   - `NEXT_PUBLIC_APP_URL` — your Render URL (e.g. `https://snippet-forge.onrender.com`)
   - `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` — optional (simulation mode if blank)
5. Click **Apply** → Render provisions the web service + 1 GB SQLite disk automatically.

> **Free plan note**: Render free-tier services spin down after inactivity. Upgrade to Starter ($7/mo) for always-on.

---

### Option B — Railway

1. **Push this repo to GitHub.**
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
3. Railway auto-detects `railway.json` and builds with Docker.
4. Add environment variables in **Variables** tab:
   ```
   NODE_ENV=production
   DATABASE_PATH=/var/data/database.db
   JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
   NEXT_PUBLIC_APP_URL=https://<your-railway-domain>
   ```
5. Add a persistent volume: **Settings → Volumes → Add Volume** → mount at `/var/data`.

---

### Option C — Fly.io

```bash
# Install flyctl: https://fly.io/docs/hands-on/install-flyctl/
fly auth login
fly launch          # Creates fly.toml automatically
fly secrets set JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
fly secrets set DATABASE_PATH=/var/data/database.db
fly volumes create snippet_data --region lax --size 1
fly deploy
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | ✅ | Secret key for signing JWT tokens |
| `DATABASE_PATH` | Production | Absolute path to SQLite file on persistent disk |
| `NEXT_PUBLIC_APP_URL` | ✅ | Public URL of your deployment |
| `STRIPE_SECRET_KEY` | Optional | Stripe secret key (runs in simulation mode if blank) |
| `STRIPE_WEBHOOK_SECRET` | Optional | Stripe webhook signing secret |

---

## 🧪 Stripe Simulation

If `STRIPE_SECRET_KEY` is not set, SnippetForge runs in **simulation mode**:
- The checkout button immediately calls the webhook internally to upgrade the user to Pro.
- No real charges occur.
- Ideal for demos and hackathons.

---

## 🏗️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: SQLite via `better-sqlite3`
- **Auth**: JWT (HTTP-only cookies)
- **Payments**: Stripe Checkout (with simulation fallback)
- **Deployment**: Docker + Render / Railway / Fly.io

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/         # register, login, logout, me
│   │   ├── snippets/     # CRUD + public sharing
│   │   ├── checkout/     # Stripe checkout session
│   │   ├── webhook/      # Stripe webhook handler
│   │   ├── billing/      # cancel subscription
│   │   └── health/       # health check for deployments
│   ├── auth/             # Login / Register page
│   ├── dashboard/        # Main app console
│   ├── s/[id]/           # Public snippet viewer
│   └── page.tsx          # Landing page
├── lib/
│   └── db.ts             # SQLite connection + schema
└── middleware.ts          # Route protection (optional)
```

---

## 📄 License

MIT — Built for RB Tech Hackathon 2026.
