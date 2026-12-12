# Secure Student Invitation Feature — Step-by-Step Implementation Guide

This guide explains step by step how to implement and harden the **invitation-only student onboarding system** used in **NexAi (NxtGen Academy)** on Next.js (App Router) + Supabase (Auth, PostgreSQL, Row Level Security).

> **Important Context for This Repository:**
> This guide documents both the **existing baseline** implemented in this repository and the **critical security hardenings** you should apply before production launch (such as invite-link token verification, password setup, rate limiting, and atomic rollback). Every distinction is called out explicitly below.

---

## Architecture & Security Model

A secure invitation system **cannot** rely on hiding UI buttons or checking roles only in the browser. It requires **defense-in-depth** across five independent boundaries:

1. **Supabase Auth Configuration:** Public self-registration disabled; custom SMTP and strict redirect allowlists configured.
2. **PostgreSQL Row Level Security (RLS):** Role table (`user_roles`) is read-only to browsers; privilege escalation from client queries is impossible at the database layer.
3. **Next.js Middleware:** Redirects unauthenticated, inactive, or non-admin users away from protected page routes.
4. **Server-Only API Routes (`POST /api/admin/invite`):** Re-authenticates the caller server-side, verifies active admin status, validates inputs, uses `SUPABASE_SERVICE_ROLE_KEY` solely on the server, and records an audit log.
5. **Invite Acceptance & Password Setup:** Safely verifies one-time invite tokens without letting email security scanners consume them, and requires the student to set a password.

```
[Admin Browser (/admin)]
        │  POST /api/admin/invite { email, full_name }
        ▼
[Next.js API Route] ──1. requireAdmin() via cookie session (auth.getUser + user_roles)
        │
        ├──2. Validate & sanitize inputs + rate limit + Origin check
        │
        ├──3. Service-Role Client (SUPABASE_SERVICE_ROLE_KEY, server-only)
        │       ├── auth.admin.inviteUserByEmail(...)  ──► Sends invite email
        │       ├── insert public.user_roles (student, active=true)
        │       ├── upsert public.profiles (full_name)
        │       └── insert public.admin_audit_log ('student_invited')
        ▼
[Student Email] ──► Clicks invite link ──► Verifies token_hash ──► Sets password ──► /dashboard
```

---

## Step 1: Lock Down Environment Variables & Supabase Auth Settings

### 1.1 Environment Variables (`.env.local` / Hosting Provider)

Configure these variables (matching `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_APP_URL=https://your-production-domain.com

# SERVER-ONLY SECRETS — NEVER prefix with NEXT_PUBLIC_
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
OPENAI_MODEL=gpt-4o-mini
```

**Security Rules:**
- **NEVER** prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`. That key bypasses all PostgreSQL RLS policies and gives full admin control over `auth.users`.
- **NEVER** import or reference `SUPABASE_SERVICE_ROLE_KEY` inside `'use client'` files.
- Install and import `'server-only'` (`npm install server-only`) in server helper modules that use the service-role key so Next.js fails the build if a client component ever imports them.

### 1.2 Supabase Dashboard Security Configuration

Even if your `/login` UI has no sign-up button, attackers can still call Supabase's public `/auth/v1/signup` endpoint directly using `NEXT_PUBLIC_SUPABASE_ANON_KEY` unless you disable public signups in Supabase:

1. **Disable Public Signups:** In Supabase Dashboard → **Authentication → Sign In / Providers** (or **Auth Settings**), **disable "Allow new users to sign up"** (enable invite-only / manual user creation).
2. **Set Strict Redirect URLs:** In **Authentication → URL Configuration**:
   - Set **Site URL** to your exact production origin (e.g., `https://app.yourdomain.com`).
   - Add **only exact callback URLs** to **Redirect URLs** (e.g., `https://app.yourdomain.com/auth/confirm`, `http://localhost:3000/auth/confirm` for dev). **Avoid wildcards** (`*`) to prevent open-redirect token theft.
3. **Configure Custom SMTP:** In **Authentication → Email (SMTP Settings)**, configure a verified domain SMTP provider (Postmark, Resend, SES, etc.) with SPF, DKIM, and DMARC so invite emails do not hit rate limits or spam folders.
4. **Protect Admin Accounts:** Require strong passwords and enable **MFA (TOTP)** on every administrator account in Supabase Auth.

---

## Step 2: Create Database Tables, Role Function & RLS Policies

Run the schema in `supabase/schema.sql` via the Supabase SQL Editor.

### 2.1 Core Tables

```sql
create extension if not exists pgcrypto;

-- 1. Role & activation state (source of truth for authorization)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Student/admin profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  experience text,
  domain text,
  target_role text,
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Immutable admin audit trail
create table if not exists public.admin_audit_log (
  id bigint generated by default as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_user_id uuid references auth.users(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
```

### 2.2 `is_admin()` Helper Function

Use a `SECURITY DEFINER` function with an explicit `search_path` so RLS policies on other tables (and `user_roles` itself) can check admin status without infinite recursion or search-path hijacking:

```sql
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and role = 'admin'
      and active = true
  );
$$;
```

> **Why `set search_path = public` matters:** Without pinning `search_path` on a `SECURITY DEFINER` function, a malicious search path could shadow `public.user_roles`.
> **Why `revoke execute` (optional extra hardening):** Keep `is_admin()` simple and non-side-effecting as above; it only returns a boolean for the current `auth.uid()`.

### 2.3 Enable RLS & Lock Down Policies

```sql
alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_audit_log enable row level security;

-- user_roles: READ-ONLY from browser.
-- No INSERT, UPDATE, or DELETE policies exist -> students CANNOT self-promote or reactivate themselves.
drop policy if exists "Read own role or admin" on public.user_roles;
create policy "Read own role or admin"
  on public.user_roles
  for select
  using (auth.uid() = user_id or public.is_admin());

-- profiles: Owner can read/create/edit own profile; active admins can read/update any profile.
drop policy if exists "Profile owner or admin read" on public.profiles;
create policy "Profile owner or admin read"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Profile owner insert" on public.profiles;
create policy "Profile owner insert"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Profile owner update" on public.profiles;
create policy "Profile owner update"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Admin update profiles" on public.profiles;
create policy "Admin update profiles"
  on public.profiles
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- admin_audit_log: Readable only by active admins; written ONLY by server-side service role.
drop policy if exists "Admin audit read" on public.admin_audit_log;
create policy "Admin audit read"
  on public.admin_audit_log
  for select
  using (public.is_admin());
```

### 2.4 Bootstrap the First Admin Safely

Never create a public `/api/bootstrap-admin` endpoint or hardcode admin emails in frontend code. Provision the first admin manually:

1. In **Supabase Dashboard → Authentication → Users**, invite or create your own administrator email.
2. Copy that user's UUID (`id`).
3. Run this in **Supabase SQL Editor**:

```sql
insert into public.user_roles (user_id, role, active)
values ('YOUR-AUTH-USER-UUID', 'admin', true)
on conflict (user_id)
do update set role = 'admin', active = true;
```

---

## Step 3: Build Server-Side Auth & Admin Verification (`lib/`)

### 3.1 Server Supabase Client (`lib/supabase-server.ts`)

Create a cookie-backed server client using `@supabase/ssr` so Server Components and API Route Handlers read the caller's session securely from HTTP cookies:

```ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function supabaseServer() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase environment variables are missing.');

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Components cannot write cookies; middleware refreshes sessions.
        }
      },
    },
  });
}
```

### 3.2 `requireUser()` and `requireAdmin()` Guards (`lib/auth.ts`)

```ts
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

export async function requireUser() {
  const supabase = await supabaseServer();
  // IMPORTANT: Always use getUser(), NEVER getSession(), on the server.
  // getUser() verifies the JWT signature and revocation state with Supabase Auth.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      response: NextResponse.json({ error: 'Please sign in.' }, { status: 401 }),
    };
  }

  const { data: membership, error: roleError } = await supabase
    .from('user_roles')
    .select('role, active')
    .eq('user_id', user.id)
    .maybeSingle();

  if (roleError || !membership?.active) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: 'Your NxtGen access is not active. Contact the academy administrator.' },
        { status: 403 }
      ),
    };
  }

  return {
    supabase,
    user,
    role: membership.role as 'student' | 'admin',
    response: null,
  };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.response) return result;
  if (result.role !== 'admin') {
    return {
      ...result,
      response: NextResponse.json(
        { error: 'Administrator access required.' },
        { status: 403 }
      ),
    };
  }
  return result;
}
```

**Why `getUser()` instead of `getSession()`?**
`getSession()` only parses the cookie locally without contacting Supabase Auth to validate the token or check if the session was revoked. On the server, always call `supabase.auth.getUser()`.

---

## Step 4: Protect Page Routes with Middleware (`middleware.ts`)

`middleware.ts` refreshes auth cookies and prevents unauthorized page navigation:

```ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard', '/chat', '/onboarding', '/admin'];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((p) => path.startsWith(p));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed on protected routes if env vars are missing
  if (!url || !key) {
    if (isProtected) return NextResponse.redirect(new URL('/login', request.url));
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (user && isProtected) {
    const { data: role } = await supabase
      .from('user_roles')
      .select('role, active')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!role?.active) {
      return NextResponse.redirect(new URL('/login?access=pending', request.url));
    }
    if (path.startsWith('/admin') && role.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  if (
    user &&
    (path === '/' ||
      (path === '/login' && request.nextUrl.searchParams.get('access') !== 'pending'))
  ) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
```

> **Critical Security Rule:** Treat middleware as **UX routing + defense-in-depth**, NEVER as your sole authentication check. Every `/api/*` route (including `/api/admin/invite`) must call `requireAdmin()` directly inside the handler.

---

## Step 5: Implement & Harden the Server Invitation Endpoint (`app/api/admin/invite/route.ts`)

### 5.1 What the Current Baseline Does
In `app/api/admin/invite/route.ts`, the baseline implementation:
- Calls `requireAdmin()`.
- Validates `email` and `full_name`.
- Creates a service-role Supabase client.
- Calls `admin.auth.admin.inviteUserByEmail(...)`.
- Upserts `user_roles` (`role: 'student', active: true`) and `profiles`.
- Inserts `'student_invited'` into `admin_audit_log`.

### 5.2 Hardened Production Implementation
For a mission-critical production system, add these protections to `app/api/admin/invite/route.ts`:

1. **Strict Origin / CSRF check** alongside cookie auth.
2. **Safe JSON parsing** (`try/catch` returning `400`, never crashing with `500`).
3. **Length limits & control-character sanitization** on `email` and `full_name`.
4. **Rate limiting** per admin user ID (prevents compromised admin sessions or rapid clicks from exhausting email quotas).
5. **Prevent accidental role downgrade or silent reactivation:** Check whether a `user_roles` row already exists before upserting—never overwrite an `'admin'` role to `'student'`, and require an explicit "Reactivate" action rather than silently reactivating suspended accounts.
6. **Pinned `redirectTo`:** Construct `redirectTo` exclusively from server-side `NEXT_PUBLIC_APP_URL` (never read `redirectTo` from the request body).
7. **Compensating rollback & audit verification:** If writing `user_roles` or `profiles` fails after creating the Auth user, roll back (`admin.auth.admin.deleteUser(data.user.id)`) so no orphaned auth users exist without roles, and check `auditError`!

Here is a hardened implementation (first add a tiny server-only helper `lib/supabase-admin.ts` after installing `server-only`, or keep the admin client creation scoped on the server):

**`lib/supabase-admin.ts`** (recommended):
```ts
import 'server-only';
import { createClient } from '@supabase/supabase-js';

export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
```

**`app/api/admin/invite/route.ts`** (hardened):
```ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LEN = 254;
const MAX_NAME_LEN = 120;

// NOTE: In multi-instance/serverless production (e.g. Vercel), replace this
// in-memory limiter with Redis / Upstash Ratelimit for cross-instance enforcement.
const inviteHits = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(actorId: string, limit = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = inviteHits.get(actorId);
  if (!entry || now > entry.resetAt) {
    inviteHits.set(actorId, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function isSameOrigin(req: NextRequest): boolean {
  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site') return false;

  const origin = req.headers.get('origin');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const expectedOrigin = (() => {
    if (appUrl) {
      try {
        return new URL(appUrl).origin;
      } catch {
        return null;
      }
    }
    return req.nextUrl.origin;
  })();

  if (!expectedOrigin) return false;
  if (origin) return origin === expectedOrigin;

  const referer = req.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }
  return true;
}

export async function POST(req: NextRequest) {
  // 1. CSRF / Origin & Content-Type checks
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
  }
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json({ error: 'Content-Type must be application/json.' }, { status: 415 });
  }

  // 2. Authenticate & authorize active admin
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  // 3. Rate limit admin invite calls
  if (!checkRateLimit(auth.user.id)) {
    return NextResponse.json(
      { error: 'Too many invitations sent. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  // 4. Safe JSON parsing & strict validation
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const rawEmail = (body as Record<string, unknown>)?.email;
  const rawName = (body as Record<string, unknown>)?.full_name;

  if (typeof rawEmail !== 'string' || typeof rawName !== 'string') {
    return NextResponse.json({ error: 'Enter a valid student name and email.' }, { status: 400 });
  }

  const email = rawEmail.trim().toLowerCase();
  // Strip ASCII control characters from display name
  const fullName = rawName.replace(/[\u0000-\u001F\u007F]/g, '').trim();

  if (
    !email ||
    email.length > MAX_EMAIL_LEN ||
    !EMAIL_RE.test(email) ||
    !fullName ||
    fullName.length > MAX_NAME_LEN
  ) {
    return NextResponse.json(
      { error: 'Enter a valid student name (max 120 chars) and email.' },
      { status: 400 }
    );
  }

  // 5. Ensure server secrets & build pinned redirect URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  let admin;
  try {
    admin = supabaseAdmin();
  } catch {
    return NextResponse.json(
      { error: 'Student invitations are not configured. Contact system administrator.' },
      { status: 503 }
    );
  }

  const redirectTo = `${appUrl.replace(/\/$/, '')}/auth/confirm`;

  // 6. Optional pre-check (recommended): check via a service-role-only SQL function
  // whether the email already belongs to an admin or suspended user BEFORE sending an email.

  // 7. Send invite via Supabase Auth Admin API
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo,
  });

  if (error || !data.user) {
    // Log raw Supabase error server-side; avoid exposing internal details unnecessarily
    console.error('inviteUserByEmail failed', { actorId: auth.user.id, message: error?.message });
    return NextResponse.json(
      { error: error?.message || 'Could not invite student.' },
      { status: 400 }
    );
  }

  // 8. Guard against overwriting an existing admin role or reactivating a suspended account
  const { data: existingRole } = await admin
    .from('user_roles')
    .select('role, active')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (existingRole?.role === 'admin') {
    return NextResponse.json(
      { error: 'This email belongs to an administrator account.' },
      { status: 409 }
    );
  }

  if (existingRole && !existingRole.active) {
    return NextResponse.json(
      { error: 'This account is suspended. Reactivate it explicitly instead of inviting.' },
      { status: 409 }
    );
  }

  // 9. Provision student role (if new) and profile; rollback Auth user if provisioning fails
  let roleError: { message: string } | null = null;
  if (!existingRole) {
    const res = await admin
      .from('user_roles')
      .insert({ user_id: data.user.id, role: 'student', active: true });
    roleError = res.error;
  }

  const { error: profileError } = await admin
    .from('profiles')
    .upsert({ id: data.user.id, full_name: fullName });

  if (roleError || profileError) {
    console.error('Student provisioning failed, rolling back auth user', {
      userId: data.user.id,
      roleError: roleError?.message,
      profileError: profileError?.message,
    });
    if (!existingRole) {
      await admin.auth.admin.deleteUser(data.user.id);
    }
    return NextResponse.json(
      { error: 'Could not complete student setup. Please try again.' },
      { status: 500 }
    );
  }

  // 10. Write immutable audit log
  const { error: auditError } = await admin.from('admin_audit_log').insert({
    actor_id: auth.user.id,
    action: 'student_invited',
    target_user_id: data.user.id,
    details: { email },
  });

  if (auditError) {
    console.error('Audit log insert failed', {
      actorId: auth.user.id,
      targetUserId: data.user.id,
      message: auditError.message,
    });
  }

  return NextResponse.json({ ok: true, message: `Invitation sent to ${email}.` });
}
```

---

## Step 6: Secure Invite Acceptance & Password Setup (Important Gap to Close)

> **Current Repository Note:** Currently, this repository has `/login` (password login only) and does not yet include `/auth/confirm` or `/set-password`. Implementing this step ensures invited students can actually complete onboarding securely!

### Why Email Scanners Break Naive Invite Links
Corporate email gateways (Microsoft Defender Safe Links, Proofpoint, etc.) automatically prefetch URLs in emails. If clicking an invite URL immediately verifies the one-time token on `GET`, the scanner consumes the token before the student clicks it!

### Recommended Secure Flow (`token_hash` + Explicit User Click + Mandatory Password Setup)

1. **Customize the Supabase Invite Email Template** (in **Supabase Dashboard → Authentication → Email Templates → Invite user**):
   Link to your confirmation page with `token_hash` and `type=invite` instead of auto-verifying on Supabase's endpoint:
   ```html
   <p>You have been invited to NexAi by NxtGen Academy.</p>
   <p>
     <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">
       Accept Invitation & Set Password
     </a>
   </p>
   ```

2. **Create `app/auth/confirm/page.tsx`** (User-triggered verification so bots/scanners do not consume the token on page load):
   - Reads `token_hash` and `type` from `searchParams`.
   - Renders an **"Accept Invitation"** button (`POST`/click handler) that calls:
     ```ts
     const { error } = await supabaseBrowser().auth.verifyOtp({
       token_hash,
       type: 'invite',
     });
     ```
   - Once verified, redirects to `/set-password`.

3. **Create `app/set-password/page.tsx`**:
   - Verifies the user is authenticated (`supabase.auth.getUser()`).
   - Prompts the student for a strong password (e.g., minimum 10–12 characters, confirmed twice) and calls:
     ```ts
     const { error } = await supabaseBrowser().auth.updateUser({ password });
     ```
   - Redirects to `/onboarding` so the student completes their career profile.

4. **Update `middleware.ts` route protection**:
   - Keep `/auth/confirm` publicly reachable so unauthenticated invitees can complete `verifyOtp`.
   - Add `/set-password` to `PROTECTED_PREFIXES` so only verified, active users can access the password setup page.

---

## Step 7: Admin UI (`app/admin/page.tsx`)

The admin interface should:
1. Check `auth.getUser()` and `user_roles` (`active === true && role === 'admin'`) on mount and redirect unauthorized users to `/login` or `/dashboard`.
2. Load the student directory via Supabase (`profiles`), which works strictly because RLS policy `"Profile owner or admin read"` grants `SELECT` only when `public.is_admin()` returns `true`.
3. Submit `{ email, full_name }` to `POST /api/admin/invite`, handle non-2xx JSON errors, disable the submit button while busy, and refresh the student list upon success.

### Recommended Next Admin Controls
To complete full lifecycle management in `app/admin/page.tsx` and new `/api/admin/*` endpoints:
- **Suspend / Reactivate Student:** Add a server-side endpoint guarded by `requireAdmin()` that updates `user_roles.active = false`, records an audit log entry (`student_suspended`), **and** revokes active Auth sessions (`admin.auth.admin.updateUserById(targetId, { ban_duration: '876000h' })` or `admin.auth.admin.signOut(targetId)`) so the user cannot even use an existing short-lived JWT.
- **Audit Log Viewer:** Read `admin_audit_log` on `/admin` (already protected by `"Admin audit read"` RLS).

---

## Step 8: Security Verification Checklist (Test Before Go-Live)

Run every check below after implementing the feature:

| # | Security Test | Expected Result |
|---|---|---|
| 1 | `POST /api/admin/invite` with **no cookies** | HTTP `401 Unauthorized`; no user created in `auth.users`. |
| 2 | `POST /api/admin/invite` logged in as an **active student** | HTTP `403 Forbidden`; no user created; no audit log written. |
| 3 | `POST /api/admin/invite` logged in as a **deactivated admin** (`active = false`) | HTTP `403 Forbidden` and redirected to `/login?access=pending`. |
| 4 | Student visits `/admin` in browser | Middleware redirects to `/dashboard`; `profiles` directory query cannot return other students via RLS. |
| 5 | Student runs `supabase.from('user_roles').update({ role: 'admin' }).eq('user_id', myId)` in browser DevTools | Rejected by PostgreSQL RLS (0 rows updated / permission denied). |
| 6 | Student runs `supabase.from('admin_audit_log').insert(...)` in browser DevTools | Rejected by PostgreSQL RLS. |
| 7 | Attacker calls `supabase.auth.signUp({ email, password })` directly against Supabase URL | Rejected by Supabase Auth (public signups disabled); even if an Auth user existed without `user_roles`, `requireUser()` and middleware block access. |
| 8 | Inspect production build client bundle (`npm run build` / `.next/static`) | `SUPABASE_SERVICE_ROLE_KEY` **never** appears in any client JS chunk. |
| 9 | Re-inviting an existing admin email | Blocked (`409` or Auth error); existing `'admin'` role is **never** downgraded to `'student'`. |
| 10 | End-to-end invite flow | Admin invites student → email received → link not broken by scanner → student sets password → completes `/onboarding` → accesses `/dashboard` and `/chat`. |
