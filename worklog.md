# TaskFlow — Worklog & Handover

> A full-stack task management web app styled as a mechanical split-flap
> (Solari) departure board. Built on the Next.js 16 sandbox stack.

---
Task ID: 1–6
Agent: Z.ai Code (main)
Task: Build the complete TaskFlow full-stack app (backend + frontend + Solari UI) and verify end-to-end.

Work Log:
- Explored the scaffold: Next.js 16 App Router, Tailwind CSS v4 (`@theme inline` in `globals.css`), shadcn/ui (new-york), Prisma + SQLite, `src/lib/db.ts` exporting `db`.
- Adapted the requested MERN stack to the sandbox constraints:
  - Express.js → Next.js Route Handlers (`src/app/api/...`)
  - MongoDB + Mongoose → Prisma + SQLite (`prisma/schema.prisma`)
  - React Router → client-side view state via `NavContext` (only the `/` page route is exposed by the sandbox; protected-route semantics implemented in `AppShell`)
  - Kept: JWT (`jsonwebtoken`) + `bcryptjs`, React Context API (`AuthContext`), Axios (`src/lib/api.ts`).
- Installed `jsonwebtoken`, `bcryptjs`, `axios` (+ dev types).
- **Backend** (`src/lib/auth.ts`, `src/lib/types.ts`, `src/app/api/...`):
  - `POST /api/auth/register` — validates name/email/password, bcrypt-hashes password, creates user, returns `{ token, user }`.
  - `POST /api/auth/login` — verifies credentials, returns JWT.
  - `GET /api/tasks` — `verifyAuth` middleware reads Bearer token, verifies JWT, attaches user; returns tasks filtered by `userId`.
  - `POST /api/tasks` — create (title required, description/dueDate optional, priority Low/Medium/High).
  - `PUT /api/tasks/:id` — update (ownership-checked).
  - `DELETE /api/tasks/:id` — delete (ownership-checked).
  - `verifyAuth()` is the auth middleware applied to all `/api/tasks` routes.
- **Prisma schema**: `User { id, name, email, password(hashed), createdAt }` and `Task { id, title, description, dueDate, priority, done, userId(ref User, cascade), createdAt }`. Pushed with `bun run db:push`.
- **Solari theme** (`src/app/globals.css` + `src/app/layout.tsx`):
  - Forced-dark charcoal palette (`#1a1a1a` bg, `#e8a840` amber text, `#8a6a28` muted, `#333` borders) overriding shadcn `:root`/`.dark` tokens so every shadcn component inherits the look.
  - `.solari-bg` (repeating-linear-gradient 1px grooves every 4px + radial amber ambient glow), `.solari-panel` (recessed housing: 1px `#333` border + inset box-shadow + vent lines), `.solari-cell`, `.groove-divider` (machined groove: light top / dark bottom), `.digit-housing`, `.flap-btn` (+ primary/danger variants), `.solari-input`.
  - Keyframes: `solari-blink`, `solari-glow-pulse`.
  - `Share_Tech_Mono` via `next/font/google` (variable `--font-sharetech`).
- **Split-flap primitives** (`src/components/solari/`):
  - `SplitFlapText` — char-by-char X-axis flip-in with stagger (hero headings).
  - `SplitFlapDigit` — single char in a digit housing, flips on change (`AnimatePresence` rotateX).
  - `SplitFlapCounter` — count-up tween over digit housings (stat numbers).
  - `SplitFlapLoader` — row of flaps cycling random chars then settling, one cell at a time (the requested "loading demo").
  - `FlapButton`, `DisplayPanel`, `GrooveDivider`, `GrooveBackground`.
- **Auth + Nav contexts** (`src/context/`): `AuthContext` (login/register/logout, JWT + user in `localStorage`, `initialized` hydration flag); `NavContext` (view state: landing/login/register/dashboard/notfound).
- **Views** (`src/views/`):
  - `LandingView` — hero with housed `SplitFlapText("TaskFlow")`, tagline, live `SplitFlapLoader` demo ("SHIP IT TODAY", repeating), Login/Register + Create Account CTAs, 3 feature cards, sticky footer.
  - `RegisterView` / `LoginView` — housed flip titles, Solari inputs, validation, error display, link to the other.
  - `DashboardView` — `SummaryCards` (Total/Active/Completed as `SplitFlapCounter`s in digit housings), `FilterBar` (status All/Active/Done + priority All/Low/Medium/High), `TaskRow` flap rows with done-toggle/edit/delete, `TaskModal` (create/edit), `ConfirmDeleteDialog`, logout, refresh, loading skeleton + empty states.
  - `NotFoundView` — `SplitFlapLoader("404")` + "Wrong Platform".
- **Shell** (`src/app/page.tsx`): `AuthProvider` → `NavProvider` → `AppShell`. Enforces protected routes (dashboard requires auth → login; login/register redirect to dashboard when authenticated). Boot screen with `SplitFlapLoader` while hydrating.
- **Fix**: dev server was serving a stale CSS chunk (started before edits); killed the process, cleared `.next`, restarted — Solari palette + Share Tech Mono then applied (verified via computed styles: `rgb(26,26,26)` bg, `rgb(232,168,64)` fg).
- **Lint**: `bun run lint` → 0 errors / 0 warnings (removed two unused `eslint-disable` directives).

Stage Summary (verification via agent-browser + VLM):
- Landing renders correctly; VLM confirmed: dark charcoal bg, warm amber text, Solari look, title letters in individual digit-housing boxes, glow/cycling animation.
- Register → POST `/api/auth/register` 201 → dashboard loads ("Hi, Ada"), filters + empty state visible.
- Create task → POST `/api/tasks` 201 → row appears, counters 001/001/000.
- Toggle complete → PUT 200 → counters 001/000/001, button label flips to "Mark as active".
- Status filter Active → "NO MATCHING DEPARTURES"; Done → shows task; All → shows task. (Priority filter wired identically.)
- Edit → modal prefilled, PUT 200 with updated title + priority (HIGH).
- Delete → confirm dialog → DELETE 200 → board clears to 0 records, "BOARD IS CLEAR".
- Logout → `localStorage` token/user cleared (null), redirect to login.
- Login with registered account → GET `/api/tasks` 200 (userId-filtered) → dashboard.
- Sticky footer: short content (login, 1440×900) footerBottom = 900 = vpH (sticks); overflow (mobile dashboard, 390×844) bodyH 1312, footer pushed to 1241 (natural). ✓
- No page errors / no console errors / no hydration warnings.

Unresolved issues / risks:
- First toggle click occasionally had to be retried because the success toast briefly overlapped the action button on small viewports. Minor UX; not a blocker. (Consider moving toasts top-center or adding `pointer-events-none` to the toast layer, or repositioning task action buttons.)
- The "Open issues overlay" / dev-tools badges visible in the snapshot are Next.js dev overlay, not app bugs.
- SQLite is file-based (`db/custom.db`); fine for the sandbox, not for real concurrency.
- `JWT_SECRET` falls back to a hardcoded dev value when `JWT_SECRET` env var is unset.

Priority recommendations for the next phase:
1. Polish: reposition toasts so they never cover task action buttons; add keyboard shortcuts (e.g. `n` for new task, `/` to focus filters).
2. More features: due-date reminders / overdue sort, task search, bulk complete/delete, drag-to-reorder, task tags/categories, CSV export.
3. More Solari detail: a per-task "departure time" flip clock, a board-wide clock header, sound effects on flip (opt-in), animated board "scanline".
4. Hardening: input rate-limiting, stronger password policy, JWT refresh, per-user task count limits.
