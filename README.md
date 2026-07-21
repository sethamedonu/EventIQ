# EventIQ

A smart event management platform for registration, check-in, badge printing, and staff coordination. Built with:

- **Next.js 15** (App Router + Server Actions)
- **Neon** (Serverless PostgreSQL)
- **Drizzle ORM** (type-safe queries)
- **NextAuth.js v5** (JWT-based auth)
- **shadcn/ui + Tailwind CSS** (UI components)
- **TanStack Query** (client-side server state)

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Neon (free database)

1. Go to [neon.tech](https://neon.tech) and create a free account
2. Click **New Project**
3. Give it a name (e.g. `eventiq`)
4. Once created, click **Connection Details**
5. Copy the **Connection string** (starts with `postgresql://...`)

### 3. Configure environment variables

Open `.env.local` and replace the placeholder values:

```env
DATABASE_URL="postgresql://your-connection-string-from-neon"
NEXTAUTH_SECRET="any-long-random-string-at-least-32-chars"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

To generate a secure `NEXTAUTH_SECRET`, run:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Run database migrations

```bash
npm run db:generate
npm run db:migrate
```

### 5. Rename dynamic route directories

Due to a shell limitation during scaffolding, two directories need to be renamed:

- `app/badge/id` → `app/badge/[id]`
- `app/participants/id` → `app/participants/[id]`
- `app/api/participants/id` → `app/api/participants/[id]`  *(already correct)*
- `app/api/staff/id` → `app/api/staff/[id]`  *(already correct)*

In Windows Explorer, simply rename the `id` folders to `[id]`.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## First-time setup

1. Go to `/auth` and click **Sign Up**
2. The **first account** does not need a signup token — it becomes admin automatically
3. After signing in, go to **Settings** to configure your event and set a signup token for future staff accounts

---

## Project Structure

```
eventiq/
├── app/
│   ├── api/                  # API route handlers
│   │   ├── auth/             # NextAuth + signup
│   │   ├── participants/     # CRUD + check-in + badge
│   │   ├── dashboard/        # Stats + activity
│   │   ├── staff/            # Staff management
│   │   ├── settings/         # Event settings
│   │   ├── audit/            # Audit log
│   │   ├── reports/          # CSV/JSON export
│   │   └── check-in/         # Search for check-in
│   ├── auth/                 # Login/signup page
│   ├── register/             # Public registration
│   ├── dashboard/            # Staff dashboard
│   ├── participants/         # Participant list + detail
│   ├── check-in/             # Check-in console
│   ├── walk-in/              # Walk-in registration
│   ├── badge/[id]/           # Badge print page
│   ├── staff/                # Staff management
│   ├── settings/             # Event settings
│   ├── reports/              # Reports + export
│   └── audit/                # Audit log
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── layout/               # Sidebar, providers
│   ├── forms/                # Register, auth, walk-in forms
│   └── shared/               # Page-level client components
├── lib/
│   ├── db/                   # Drizzle + Neon client
│   ├── auth/                 # NextAuth config
│   ├── services/             # Business logic (participant, staff, audit, settings)
│   ├── validations/          # Zod schemas
│   └── utils.ts              # Helpers
├── drizzle/
│   └── schema.ts             # Database schema
└── middleware.ts             # Route protection
```

---

## Roles

| Role | Access |
|---|---|
| `admin` | Full access — all pages including staff management, settings, audit log |
| `registration_officer` | Participants, check-in, walk-in, reports |
| `checkin_officer` | Check-in only |

---

## Improvements over original app

- ✅ Server-side role enforcement on every API route (not just RLS)
- ✅ Soft deletes with restore capability
- ✅ Paginated participants list and audit log
- ✅ Secure alphanumeric signup token with expiry and max-uses
- ✅ Confirmation dialogs on all destructive actions
- ✅ `useEffect` for debounce (not `useMemo`)
- ✅ Per-route error handling
- ✅ URL-based search state (shareable, survives refresh)
- ✅ Server-side CSV export (not client-side)
- ✅ Explicit API layer decoupling frontend from database
- ✅ Business logic in service layer (not in page components)
- ✅ Environment variable validation at startup
