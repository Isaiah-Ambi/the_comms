# Commons — Community Management App

Express + Sequelize + PostgreSQL + EJS + HTMX.

## Stack

- **Express** — server & routing
- **Sequelize + PostgreSQL** — models, migrations, seeders
- **EJS** (`express-ejs-layouts`) — server-rendered views
- **HTMX** — partial page updates without a JS framework (join/leave community, create/edit/delete posts)
- **express-session** — cookie session auth, passwords hashed with **bcryptjs**
- **connect-flash** — one-time flash messages

## Features

- Register / log in / log out (session-based)
- Create, view, edit, delete communities
- Join / leave a community (HTMX swap, no page reload)
- Roles per community: `owner`, `admin`, `member` (via the `memberships` join table)
- Create, edit, delete posts within a community (HTMX for create/delete without reload)
- Flash messages, 404/500 error pages

## Project layout

```
community-app/
├── src/
│   ├── config/         # Sequelize connection (database.js) + CLI config (config.js)
│   ├── models/          # User, Community, Membership, Post + associations (index.js)
│   ├── controllers/      # authController, communityController, postController
│   ├── routes/          # authRoutes, communityRoutes, postRoutes (nested under communities)
│   ├── middleware/       # auth.js (session guards), errorHandler.js
│   ├── views/           # layouts/, partials/, auth/, communities/, posts/, errors/
│   └── app.js           # express app wiring
├── migrations/           # sequelize-cli migrations
├── seeders/              # demo data seeder
├── public/css/style.css
└── server.js             # entry point
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your local Postgres credentials.

3. **Create the database and run migrations**

   ```bash
   npm run db:create
   npm run db:migrate
   npm run db:seed      # optional: adds a demo user + community + post
   ```

   Demo login (if seeded): `demo@example.com` / `password123`

4. **Run the app**

   ```bash
   npm run dev     # nodemon, auto-restarts
   # or
   npm start
   ```

   Visit `http://localhost:3000`.

## How HTMX is used

- **Join / leave community** — the button posts to `/communities/:slug/join` or `/leave` and swaps itself (`hx-target="#membership-button"`, `hx-swap="outerHTML"`) with the server-rendered `partials/membership-button.ejs`.
- **Create a post** — the "New Post" form posts to `/communities/:slug/posts` with `hx-swap="afterbegin"` into `#posts-list`, so the new post appears instantly without a reload; the server responds with just the `partials/post.ejs` fragment (`layout: false`).
- **Edit a post** — same fragment response, swapped with `hx-swap="outerHTML"` onto the existing post element.
- **Delete a post** — `hx-delete` + `hx-confirm`, server returns an empty 200, and the element is removed via `outerHTML` swap.
- Full-page fallback routes (`/posts/new`, `/posts/:id/edit`) still exist for non-JS / direct navigation.

## Data model

- `User` — has many `Community` (as owner), belongs to many `Community` through `Membership`, has many `Post`.
- `Community` — belongs to `User` (owner), belongs to many `User` through `Membership`, has many `Post`.
- `Membership` — join table with a `role` enum (`owner` / `admin` / `member`), unique on `(userId, communityId)`.
- `Post` — belongs to `Community` and to `User` (author).

## Next steps you may want

- Pagination on communities/posts lists
- Comments on posts
- Community-level member management UI (promote/demote/remove members)
- Image uploads (avatars, community banners)
- Rate limiting / CSRF protection for production
