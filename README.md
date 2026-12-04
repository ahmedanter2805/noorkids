# NoorKids v3 — Gamified Islamic Learning Platform for Children

> 🌐 **Live Production App:** [https://noorkids-sable.vercel.app/](https://noorkids-sable.vercel.app/)
> 📂 **GitHub Repository:** [https://github.com/ahmedanter2805/noorkids](https://github.com/ahmedanter2805/noorkids)

A modern, production-grade, decoupled full-stack web application designed for interactive Islamic learning for young children (ages 5–12), parents, and teachers.

Built around the sacred learning cycle: **Learn → Interact → Practice → Earn → Progress**.

---

## 🏛️ Architecture Overview

NoorKids v3 adopts a strictly decoupled **Client-Server Architecture**:

```
                                  +-----------------------------+
                                  |      Vercel Deployment      |
                                  |   /frontend (Next.js 14)    |
                                  |   TypeScript + Tailwind CSS |
                                  +--------------+--------------+
                                                 |
                                         REST JSON APIs
                                   (Bearer Sanctum Tokens)
                                                 |
                                                 v
                                  +-----------------------------+
                                  |   Render / Railway Server   |
                                  |    /backend (Laravel 11)    |
                                  |  PHP 8.2+ REST API Engine   |
                                  +--------------+--------------+
                                                 |
                             +-------------------+-------------------+
                             |                                       |
                             v                                       v
               +---------------------------+           +---------------------------+
               |    Supabase PostgreSQL    |           |  Supabase Private Storage |
               | (10 Eloquent Models & DB) |           |       (Child Photos)      |
               +---------------------------+           +---------------------------+
```

---

## 🌟 Key Features

1. **Warm, Child-Safe Visual Design System:**
   - Background: Warm Cream (`#FFF8E7`)
   - Primary: Deep Teal (`#0F766E` / hover: `#115E59`)
   - Gamification: Warm Gold (`#F5B301` / `#FEF3C7`)
   - Typography: English in *Nunito*, authentic vocalized Arabic in *Cairo* / *Amiri* (`dir="rtl"`, line-height `2.1`)
   - **Zero Harsh Red:** Never uses harsh red (`#EF4444`) in child feedback; uses warm gold and gentle encouraging copy.

2. **Role-Based Access Control (RBAC):**
   - 3 distinct roles: `CHILD`, `PARENT`, `ADMIN`
   - Fast demo role switcher dropdown in top Navbar
   - Zero header flash on reload (hydrates cached state from `localStorage` immediately)
   - Mobile-first bottom navigation bar for children (`My Island`, `Paths`, `Trophies`, `NoorBot`)
   - Friendly `RoleGuard` card prevents redirect loops or blank screens

3. **Curriculum & Gamification:**
   - **5 Learning Paths:**
     1. Noble Quran & Recitation (`QURAN`)
     2. Daily Prayer & Connection (`SALAH`)
     3. Ramadan, Fasting & Eid (`RAMADAN`)
     4. Prophets & Wisdom (`ISLAMIC_STORIES`)
     5. Muslim Character & Akhlaq (`MUSLIM_CHARACTER`)
   - 20 Lessons with authentic Tashkeel, transliteration, English explanations, and daily hero challenges
   - 20 Quizzes & 100 Multiple-Choice Questions (5 per lesson)
   - Real-time XP, level calculation, and daily streaks

4. **Interactive Quran Recitation Coach (`/recitation-coach` & Quran Lessons):**
   - Pick short Surahs (Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas) with interactive word-by-word chips
   - Listen mode: `speechSynthesis` audio playback for full Surah or individual words (`ar-SA`)
   - Recite mode: Web Speech API microphone recognition (`ar-SA`) with Arabic normalization (tashkeel, alef/hamza, ta marbuta)
   - Word-by-word feedback (Mint Green `#CFF3EA` for matched, Warm Gold `#FEF3C7` for practice), 1–3 star rating, encouraging Arabic feedback, and +30 XP reward
   - "Try without microphone" fallback simulation for universal compatibility

5. **NoorBot AI Islamic Teacher (`/child/chat` & `/api/noorbot`):**
   - Connected to `/api/noorbot` with Gemini / OpenAI support + built-in authentic Islamic fallback responses
   - Kid-safe teacher persona (simple Arabic, 2–4 short sentences, warm tone, suggested question chips, conversation history)

5. **Noor Companion Mascot:**
   - Visual evolution based on child level:
     - Level 1-2: Little Star
     - Level 3-4: Glowing Star (pulsing aura)
     - Level 5+: Crowned Star with celebration sparkles
   - Interactive speech bubbles with encouraging Islamic greetings

6. **Parental Dashboard & Consented Photo Storage:**
   - Family progress overview and detailed per-child analytics
   - Child photo upload with mandatory parental consent checkbox
   - 12% blurred photo backdrop under `#FFF8E7`/85 overlay

7. **Smart Next Lesson Recommendation:**
   - Prioritizes retrying any failed quiz first (`quiz_failed_pending = true`)
   - Otherwise suggests next uncompleted lesson in lowest completion % path

---

## 🔑 Demo Accounts (All passwords: `noorkids123`)

| Role | Email | Password | Initial State |
|---|---|---|---|
| **Child (Omar)** | `omar@noorkids.com` | `noorkids123` | Age 9, Level 3, 235 XP, Streak 5, 6 lessons complete |
| **Child (Sara)** | `sara@noorkids.com` | `noorkids123` | Age 7, Level 1, 40 XP, Streak 2 (40/50 XP towards First Spark) |
| **Parent** | `parent@noorkids.com` | `noorkids123` | Dr. Fatima Al-Hassan (Guardian of Omar & Sara) |
| **Admin** | `admin@noorkids.com` | `noorkids123` | Ustadh Zayd (Curriculum & User Manager) |

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js 18+ & npm
- PHP 8.2+ with `pdo_pgsql`, `pgsql`, `zip`, `mbstring`, `curl` extensions
- Composer 2+

### 1. Backend Setup (`/backend`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --port=8000
```
Backend runs at `http://localhost:8000` (API at `http://localhost:8000/api`).

### 2. Frontend Setup (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.

---

## 🧪 Running Automated Tests

Run backend PHPUnit tests against in-memory SQLite:
```bash
cd backend
php artisan test
```

Expected result:
```
PASS Tests\Feature\NoorKidsApiTest
✓ unauthenticated access returns 401
✓ child cannot access parent routes
✓ parent cannot access admin routes
✓ child dashboard returns profile and stats
✓ child can complete lesson and earn xp
✓ child can submit quiz
✓ child can submit recitation
✓ child badges shows accurate progress
```

---

## ☁️ Production Deployment

### Backend (Render or Railway)
- Deploy using the included production `backend/Dockerfile`
- Set environment variables:
  - `APP_KEY`, `APP_ENV=production`, `APP_URL`
  - `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT=5432`, `DB_DATABASE=postgres`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSLMODE=require`
  - `FRONTEND_URL=https://your-frontend.vercel.app`

### Frontend (Vercel)
- Root Directory: `frontend`
- Framework Preset: `Next.js`
- Environment Variables:
  - `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`

---

## 📜 License & Acknowledgments
Built with sincerity and care for Islamic education and young Muslim minds.
Learn → Interact → Practice → Earn → Progress.
