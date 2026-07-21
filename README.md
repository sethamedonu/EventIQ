# EventIQ

A smart event management platform for participant registration, check-in, badge printing, and staff coordination.

Built with:

- **Next.js 15** (App Router)
- **Neon** (Serverless PostgreSQL)
- **Drizzle ORM** (type-safe queries)
- **NextAuth.js v5** (JWT-based credentials auth)
- **shadcn/ui + Tailwind CSS** (UI components)
- **TanStack Query** (client-side data fetching)

---

## Features

- Public participant registration with confirmation and registration number
- Staff check-in console with live search (searchable by name, email, organisation, or registration number)
- QR code on badges links directly to the check-in page pre-filled with the participant's registration number
- Walk-in registration for on-site delegates
- Badge printing with customisable layout, colours, and font size
- Role-based access control (admin, registration officer, check-in officer)
- Staff management — create, disable, and change roles
- Token-gated staff signup with expiry and max-uses
- Event settings — name, venue, badge appearance, registration toggle
- Reports and CSV/PDF export
- Audit log for all actions
- Soft delete with restore for participants

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd EventIQ
npm install
```

### 2. Set up Neon database

The fastest way is to use the Neon CLI:

```bash
npx neonctl@latest auth        # log in to your Neon account
npx neonctl@latest init        # creates a project and pulls env vars
```

This will create a `.env.local` file with `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and `NEON_BRANCH` already set.

Alternatively, go to [neon.tech](https://neon.tech), create a project, and copy the connection string manually.

### 3. Configure environment variables

Your `.env.local` should contain:

```env
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."
NEON_BRANCH="production"
AUTH_SECRET="your-32-char-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

To generate `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Before deploying to production, update `NEXT_PUBLIC_APP_URL` to your real domain. This is used to generate QR code URLs on badges.

### 4. Run database migrations

```bash
npm run db:generate
npm run db:migrate
```

### 5. Create the first admin account

The first staff account bypasses the signup token and is automatically assigned the `admin` role. You can seed one via script or sign up at `/auth`.

To seed via script (one-time):

```bash
# create a file seed.mjs and run:
node --experimental-strip-types seed.mjs
```

Or simply go to `http://localhost:3000/auth`, click **Sign Up**, and fill in your details — no token required for the first account.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Usage

### For Participants
- Visit `http://localhost:3000` — you will see the registration page
- Fill in your details and submit
- Save your registration number — you will need it at check-in

### For Staff / Admin
- Click **Staff Sign In** in the top navigation bar, or go to `/auth`
- Sign in with your credentials
- You will be redirected to the dashboard

---

## Project Structure

```
EventIQ/
├── app/
│   ├── (console)/            # All authenticated staff pages (shared sidebar layout)
│   │   ├── layout.tsx        # Sidebar + auth guard shared by all staff pages
│   │   ├── dashboard/        # Live event dashboard
│   │   ├── participants/     # Participant list + detail
│   │   ├── check-in/         # Check-in console
│   │   ├── walk-in/          # Walk-in registration
│   │   ├── reports/          # Reports + export
│   │   ├── audit/            # Audit log
│   │   ├── staff/            # Staff management
│   │   └── settings/         # Event settings
│   ├── api/                  # API route handlers
│   │   ├── auth/             # NextAuth + signup
│   │   ├── participants/     # CRUD + check-in + badge
│   │   ├── dashboard/        # Stats + activity feed
│   │   ├── staff/            # Staff management
│   │   ├── settings/         # Event + signup token settings
│   │   ├── audit/            # Audit log
│   │   ├── reports/          # Export
│   │   └── check-in/         # Search
│   ├── auth/                 # Staff login page
│   ├── register/             # Public participant registration
│   └── badge/[id]/           # Badge print page
├── components/
│   ├── ui/                   # shadcn/ui primitives
│   ├── layout/               # Sidebar, PublicNav, Providers
│   ├── forms/                # RegisterForm, AuthForm, WalkInForm
│   └── shared/               # Page-level client components
├── lib/
│   ├── db/                   # Drizzle + Neon client
│   ├── auth/                 # NextAuth config
│   ├── services/             # Business logic (participant, staff, audit, settings)
│   ├── validations/          # Zod schemas
│   └── utils.ts              # Helpers
├── drizzle/
│   ├── schema.ts             # Database schema
│   └── migrations/           # Generated SQL migrations
├── drizzle.config.ts
└── middleware.ts             # Route protection
```

---

## Roles

| Role | Access |
|---|---|
| `admin` | Full access — dashboard, participants, check-in, walk-in, reports, audit log, staff management, settings |
| `registration_officer` | Dashboard, participants, check-in, walk-in, reports |
| `checkin_officer` | Check-in only |

---

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate SQL migrations from schema
npm run db:migrate   # Apply migrations to the database
npm run db:studio    # Open Drizzle Studio (database GUI)
```

---

## Deployment

EventIQ is designed to deploy on **Vercel** with **Neon** as the database.

1. Push your code to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add the following environment variables in Vercel project settings:
   - `DATABASE_URL`
   - `DATABASE_URL_UNPOOLED`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL` — set this to your production domain (e.g. `https://eventiq.yourdomain.com`)
4. Deploy

> Make sure `.env.local` is in `.gitignore` and never committed to version control.

---

## License

MIT
