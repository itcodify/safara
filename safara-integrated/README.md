# Safara — India Tourism Platform

A full-stack India tourism platform with:
- **Landing page** — the updated Safara marketing UI (integrated into the React frontend)
- **Tourist PWA** — the main React app (auth, personal ID, trip planning, SOS, maps, chatbot)
- **Authority dashboard** — separate admin web app for government/tourism authorities
- **Backend API** — Express + Prisma REST API
- **Chatbot server** — AI support bot (Hugging Face / local fallback)
- **React Native app** — mobile app (`Safara-RN/`)

---

## Project structure

```
safara/
├── Safara-4.0/
│   ├── apps/
│   │   ├── frontend/       Tourist PWA (React + Vite + Tailwind + shadcn/ui)
│   │   │   └── src/
│   │   │       ├── components/LandingPage.tsx   ← New: integrated landing UI
│   │   │       ├── landing.css                  ← New: scoped landing styles
│   │   │       └── App.tsx                      ← Updated: / → landing, rest unchanged
│   │   ├── authority/      Admin dashboard (React + Vite, separate site)
│   │   ├── backend/        Express API (port 3000)
│   │   └── chatbot/        AI chatbot server (port 3001)  ← New
│   └── package.json        npm workspaces root
└── Safara-RN/              Expo / React Native mobile app
```

---

## One-time setup

### 1. Install all dependencies

```bash
cd Safara-4.0
npm install
```

This installs dependencies for all workspaces (frontend, authority, backend, chatbot).

### 2. Configure environment variables

**Backend** (`apps/backend/`):
```bash
cp apps/backend/.env.example apps/backend/.env
# Fill in: DATABASE_URL, FIREBASE credentials, CLOUDINARY keys, etc.
```

**Frontend** (`apps/frontend/`):
```bash
cp apps/frontend/.env.example apps/frontend/.env.local
# VITE_CHATBOT_ORIGIN=http://localhost:3001   (default, no change needed for local dev)
```

**Chatbot** (`apps/chatbot/`):
```bash
cp apps/chatbot/.env.example apps/chatbot/.env.local
# HF_TOKEN=   (optional — leave blank for local fallback mode)
# PORT=3001
```

### 3. Set up the database

```bash
cd apps/backend
npx prisma db push
```

---

## Development — run all services

```bash
cd Safara-4.0
npm run dev
```

This starts all four apps concurrently:

| Service | URL | Notes |
|---|---|---|
| Frontend (Tourist PWA) | http://localhost:5173 | Landing page at `/`, app at `/language-select` |
| Authority dashboard | http://localhost:5174 | Separate admin site |
| Backend API | http://localhost:3000 | Express REST API |
| Chatbot server | http://localhost:3001 | `/api/chat`, `/api/status`, `/chat` |

### Run individual services

```bash
npm run dev:frontend    # Tourist PWA only
npm run dev:authority   # Authority dashboard only
npm run dev:backend     # Backend API only
npm run dev:chatbot     # Chatbot server only
```

---

## What the landing page does

The route `/` renders `LandingPage.tsx` — the full updated Safara marketing UI:

- **Namaste preloader** with animated hands image and India flag gradient
- **Sidebar navigation** (desktop) / hamburger menu (mobile)
- **Hero section** with floating destination cards (Taj Mahal, Hawa Mahal, Kerala)
- **18 Features grid** with live search filter
- **Destination finder** with region filter
- **Smart Trip Planner** — itinerary builder, budget calculator, currency converter
- **Travel Utilities** — packing checklist (localStorage), festival calendar, phrase assistant
- **Testimonials carousel** (auto-rotates)
- **FAQ accordion**
- **Embedded chatbot** — talks to `apps/chatbot/` at port 3001
- **Lead capture form**
- **Dark/light theme toggle** (persisted to localStorage)
- **"Launch App" button** → navigates into the React tourist app flow

The landing page CSS is fully scoped under `.lp-` prefixes so it cannot conflict with Tailwind or shadcn/ui styles used in the rest of the app.

---

## Authority dashboard

The authority dashboard is a **completely separate Vite app** at `apps/authority/`. It runs on its own port (5174 in dev) and has its own build output. It shares only the backend API.

To build for production:
```bash
npm run build
# authority builds to: apps/authority/dist/
# frontend builds to:  apps/frontend/dist/public/
```

Deploy the authority `dist/` folder to a different subdomain (e.g. `admin.safara.in`) and the frontend `dist/public/` to the main domain (`safara.in`).

---

## Chatbot server

`apps/chatbot/chatbot-server.mjs` is a standalone Node.js HTTP server (no framework). It:
- Serves `/api/chat` (POST) — sends message to Hugging Face or local fallback
- Serves `/api/status` (GET) — reports current AI provider mode
- Serves `/chat` — a standalone chat page (for "Open Full Chat" link)

It reads `.env.local` automatically. No restart needed after changing `.env.local`.

### Chatbot modes
| Mode | Condition | Behaviour |
|---|---|---|
| Hugging Face | `HF_TOKEN` is set | Uses `katanemo/Arch-Router-1.5B` model |
| Local fallback | `HF_TOKEN` is empty | Rule-based answers, no API key needed |

---

## React Native (Safara-RN)

```bash
cd Safara-RN
npm install
npx expo start
```

The RN app is independent — it connects to the same backend API.

---

## Production deployment checklist

- [ ] Set all `VITE_*` env vars before `npm run build`
- [ ] Set `VITE_CHATBOT_ORIGIN` to the production chatbot URL
- [ ] Deploy `apps/frontend/dist/public/` → main domain
- [ ] Deploy `apps/authority/dist/` → admin subdomain  
- [ ] Run `apps/backend/` on your Node server (port 3000 or behind reverse proxy)
- [ ] Run `apps/chatbot/chatbot-server.mjs` on port 3001 (or behind reverse proxy)
- [ ] Set `HF_TOKEN` in chatbot production environment for live AI responses
