# JEE Mains Mission Control Dashboard

## Overview

This is a futuristic, Tony Stark / JARVIS-inspired AI-powered study dashboard for a 42-day JEE Mains exam preparation plan. The app features a cyberpunk/sci-fi themed UI with a lock screen (passcode: "JARVIS"), a 42-day progress tracker with daily checklists (Physics, Chemistry, Math, DPP, Revision, Notes Review, Mock Tests), efficiency analytics, and an AI-powered analysis panel using OpenAI. The goal is to feel like a real JARVIS mission control interface for studying.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, built with Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state (fetching, caching, mutations)
- **UI Components**: shadcn/ui component library (New York style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming. Dark cyberpunk theme with cyan/electric blue/black color scheme. Fonts: Orbitron (headers), Rajdhani (body/UI)
- **Animations**: Framer Motion for HUD-style animations and transitions
- **Charts**: Recharts for efficiency/analytics visualizations, react-circular-progressbar for circular progress indicators
- **Key Components**:
  - `LockScreen` — Passcode entry gate (hardcoded "JARVIS" check on client side)
  - `Dashboard` — Main 42-day grid tracker with aggregate stats
  - `ChecklistModal` — Per-day task checklist (physics, chemistry, math, DPP, revision, notes, mock test)
  - `JarvisPanel` — AI analysis panel with audio visualization canvas
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Framework**: Express 5 on Node.js with TypeScript (run via tsx)
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Key Endpoints**:
  - `GET /api/stats` — List all daily stats
  - `POST /api/stats/:day` — Upsert daily stat for a given day (1-42)
  - `POST /api/stats/reset` — Reset all stats
  - `POST /api/ai/analyze` — AI-powered study analysis using OpenAI
- **Route Definitions**: Shared route contracts in `shared/routes.ts` with Zod schemas for input validation and response types
- **Dev Server**: Vite dev server middleware integrated into Express for HMR during development
- **Build**: esbuild bundles server code; Vite builds client to `dist/public`

### Database
- **Database**: PostgreSQL (required, via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod validation
- **Schema** (in `shared/schema.ts`):
  - `daily_stats` — Tracks per-day progress (day 1-42): boolean fields for each task type (physics, chemistry, math, DPP, revision, notes review, mock test), efficiency percentage, optional notes
  - `settings` — Key-value store for global app settings
- **Additional Schema** (in `shared/models/chat.ts`):
  - `conversations` and `messages` — For AI chat/conversation history (used by Replit integrations)
- **Migrations**: Drizzle Kit with `db:push` command for schema syncing
- **Storage Layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class using Drizzle queries

### Shared Code
- `shared/schema.ts` — Database table definitions, Zod schemas, TypeScript types
- `shared/routes.ts` — API route contracts with paths, methods, input/output Zod schemas
- `shared/models/chat.ts` — Chat-related table definitions

### Replit Integrations
The project includes pre-built Replit integration modules (not all may be actively used):
- `server/replit_integrations/audio/` — Voice chat with OpenAI (speech-to-text, text-to-speech, streaming)
- `server/replit_integrations/chat/` — Text chat conversations with OpenAI
- `server/replit_integrations/image/` — Image generation with OpenAI (gpt-image-1)
- `server/replit_integrations/batch/` — Batch processing utilities with rate limiting
- `client/replit_integrations/audio/` — Client-side voice recording and audio playback hooks

## External Dependencies

### Required Services
- **PostgreSQL Database**: Connected via `DATABASE_URL` environment variable. Used for all data persistence (daily stats, settings, conversations)
- **OpenAI API** (via Replit AI Integrations): Connected via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables. Used for AI study analysis and chat features

### Key NPM Packages
- **Server**: express, drizzle-orm, drizzle-zod, pg, openai, zod, connect-pg-simple
- **Client**: react, @tanstack/react-query, framer-motion, recharts, react-circular-progressbar, wouter, date-fns, shadcn/ui (radix-ui primitives), tailwindcss
- **Build**: vite, esbuild, tsx, typescript, drizzle-kit

### Browser APIs Used
- Web Speech API (SpeechSynthesis) for JARVIS-style voice greetings
- Canvas API for audio visualization animations
- MediaRecorder API for voice recording (via Replit audio integration)