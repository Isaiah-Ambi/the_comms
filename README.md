# Commons — Community Management App

A full-featured community platform: communities, posts, events with RSVPs, and admin-only announcements. Built with Express, Sequelize, PostgreSQL, EJS, and HTMX.

**Live app:** _the-comms.onrender.com_

## Stack

- **Express** — server & routing
- **Sequelize + PostgreSQL** — models, migrations, seeders
- **EJS** (`express-ejs-layouts`) — server-rendered views
- **HTMX** — partial page updates without a JS framework (join/leave, RSVP, create/edit/delete posts)
- **express-session** + **connect-pg-simple** — cookie sessions persisted in Postgres (survive restarts/deploys)
- **bcryptjs** — password hashing
- **connect-flash** — one-time flash messages

## Features

- **Auth** — register/login/logout, hashed passwords, persistent sessions
- **Communities** — create/list/view/edit/delete, join/leave, search by name, paginated
- **Roles & ownership** — `owner` / `admin` / `member` per community (via `memberships`), plus a full ownership transfer flow (old owner is demoted to `admin`, not removed)
- **Posts** — create/edit/delete within a community, HTMX live updates, search by title/body, paginated
- **Events** — create events with a date/time, RSVP / cancel RSVP with live attendee counts (HTMX), search, paginated
- **Announcements** — owner/admin-only create/delete, visually distinct from posts, search, paginated
- **Permissions enforced server-side** at every write route, not just hidden in the UI
- Flash messages, 404/500 error handling

## Project layout

```
community_app/
├── src/
│   ├── config/            # database.js (Sequelize connection), config.js (CLI config)
│   ├── models/             # User, Community, Membership, Post, Event, EventRsvp,
│   │                       # Announcement + associations (index.js)
│   ├── controllers/        # auth, community, post, event, announcement controllers
│   ├── routes/             # authRoutes, communityRoutes (mounts post/event/announcement
│   │                       # routes nested under /:slug)
│   ├── middleware/         # auth.js (requireAuth, requireMembership,
│   │                       # requireCommunityAdmin, requireCommunityOwner)
│   ├── utils/              # paginate.js — shared pagination helper
│   ├── views/              # layouts/, partials/, auth/, communities/, posts/,
│   │                       # events/, announcements/, errors/
│   └── app.js               # express app wiring
├── migrations/              # sequelize-cli migrations
├── seeders/                 # demo + mock data seeders
├── public/css/style.css
└── server.js                 # entry point
```

## Local setup

1. **Install dependencies**

```bash
   npm install
```

2. **Configure environment**

```bash
   cp .env.example .env
```

   Edit `.env` with your local Postgres credentials and a `SESSION_SECRET`.

3. **Create the database and run migrations**

```bash
   npx sequelize-cli db:create
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all      # optional: adds mock users/communities/posts/events
```

   Mock users (if seeded) all use the password `password123` — see `seeders/` for usernames.

4. **Run the app**

```bash
   npm run dev     # nodemon, auto-restarts on file changes
   # or
   npm start
```

   Visit `http://localhost:3000`.

## Permissions model

| Action | Who |
|---|---|
| View communities, posts, events, announcements | Anyone |
| Create a community | Any logged-in user (becomes `owner`) |
| Create a post, RSVP to an event | Any community `member` |
| Edit/delete a community, create/delete announcements | `owner` or `admin` |
| Transfer community ownership | `owner` only |
| Edit/delete a post | The post's author only |

## How HTMX is used

- **Join / leave a community** and **RSVP / cancel RSVP** — the button posts and swaps itself in place (`hx-swap="outerHTML"`) with a server-rendered partial (`membership-button.ejs`, `rsvp-button.ejs`), including a live updated count.
- **Create a post** — posts with `hx-swap="afterbegin"` into `#posts-list`; the server responds with just the `partials/post.ejs` fragment (`layout: false`).
- **Edit a post** — same fragment response, swapped with `hx-swap="outerHTML"`.
- **Delete a post** — `hx-delete` + `hx-confirm`; server returns an empty `200`, element removed via `outerHTML` swap.
- Full-page fallback routes still exist for non-JS / direct navigation.

## Pagination & search

All four listing pages (Communities, Posts, Events, Announcements) share one pagination helper (`src/utils/paginate.js`, 10 items/page) and one partial (`partials/pagination.ejs`). Each also supports `?q=` search (case-insensitive, Postgres `ILIKE`) against relevant fields, and the search term is preserved across page navigation.

## Data model

- `User` — has many owned `Community`, belongs to many `Community` through `Membership`, has many `Post`/`Event`/`Announcement`.
- `Community` — belongs to `User` (owner), belongs to many `User` through `Membership`, has many `Post`/`Event`/`Announcement`.
- `Membership` — join table with a `role` enum (`owner` / `admin` / `member`), unique on `(userId, communityId)`.
- `Post` — belongs to `Community` and to `User` (author).
- `Event` — belongs to `Community` and to `User` (organizer), belongs to many `User` through `EventRsvp` (as attendees).
- `EventRsvp` — join table, unique on `(userId, eventId)`.
- `Announcement` — belongs to `Community` and to `User` (author).

## Deployment (Render)

This app is configured to deploy on [Render](https://render.com) with a free Postgres instance and free web service.

- `src/config/database.js` and `src/config/config.js` auto-detect a `DATABASE_URL` environment variable and switch to SSL — no code changes needed between local and production.
- **Build command:** `npm install && npx sequelize-cli db:migrate` — runs migrations on every deploy (safe to re-run; already-applied migrations are skipped).
- **Start command:** `npm start`
- **Required environment variables:**
  - `DATABASE_URL` — Render Postgres **Internal** connection string
  - `SESSION_SECRET` — a long random string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
  - `NODE_ENV` — `production`

## Next steps you may want

- Comments on posts
- Image uploads (avatars, event banners)
- Rate limiting / CSRF protection
- Email notifications for new posts/events in your communities
- A "maybe" RSVP status, beyond the current going/not-going
