<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — NxtGen Academy Engineering Standards

## 1. Project Context

NxtGen Academy is an outcome-driven tech education and career transformation platform operated by **NxtGen Academy Private Limited**. It powers program discovery (AI Product Management, Business Analysis, Data Analytics, Forward Deployed Engineering), student enquiries, mentor applications, user authentication, learner dashboards, and course fee payments.

Established technology stack:
- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language & UI:** React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui (`base-nova` on `@base-ui/react`)
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers`)
- **Database & ORM:** PostgreSQL (Supabase) + Prisma ORM v7 (`@prisma/adapter-pg`)
- **Authentication:** Better Auth (`better-auth`) with Email/Password and Google OAuth
- **Payments:** Cashfree integration
- **Motion & Visuals:** `motion/react`, `lucide-react`, Three.js (WebGL hero shader)

Treat the existing repository, installed dependencies, and established architecture as the source of truth. Do not replace technologies or introduce new architectural patterns without a clear technical reason.

---

## 2. Core Engineering Principles

Follow these principles in every implementation:

1. **Modularity:** Every module and component must have one clear primary responsibility.
2. **Separation of concerns:** Keep UI, validation schemas, business logic, data access, and auth configuration cleanly separated.
3. **Reusability:** Extract shared functionality (e.g., `GoogleLoginButton`, `SectionHeading`, `ScrollReveal`) when multiple consumers genuinely benefit from it.
4. **Simplicity:** Prefer the simplest design that satisfies the requirements. Avoid premature abstraction.
5. **Type safety:** Use TypeScript to catch errors before runtime.
6. **Security by default:** Validate inputs on client and server, enforce authorization, and protect secrets.
7. **Consistency:** Follow established NxtGen Academy conventions and design tokens instead of introducing ad-hoc alternatives.
8. **Incremental development:** Implement small, verifiable changes rather than rewriting large parts of the application.

---

## 3. Modular Code and Component Design

### 3.1 Single responsibility
- Avoid components that combine database queries, complex business rules, unrelated state, and full-page rendering in one file.
- Separate form validation schemas, API calls, and UI presentation cleanly.
- Keep functions focused on one task with shallow nesting and early returns.

### 3.2 Component size & reuse
- Keep components concise and readable; treat ~200+ lines as a signal to check whether a section or form should be extracted.
- Create reusable components when a UI pattern or interaction appears in multiple places (e.g., `GoogleLoginButton`, `CoursePaymentModal`, `SignUpForm`).
- Do not create generic components overloaded with boolean props merely to force unrelated use cases together.

### 3.3 Avoid duplication
- Follow DRY for validation rules, formatting, API error handling, and shared UI patterns.
- Keep abstractions proportional to actual usage.

---

## 4. Folder Structure and Architecture

```text
app/
├── api/                    # Route Handlers (auth/[...all], enquiries, mentor-applications, etc.)
├── components/             # App-specific feature & section components (Nav, Hero, Footer, SignUpForm, etc.)
├── apply-mentor/           # Mentor application page
├── dashboard/              # Authenticated learner dashboard
├── intellectual-property/  # Legal: IP Notice
├── login/                  # Authentication page (Sign In / Create Account)
├── privacy/                # Legal: Privacy Policy
├── refund/                 # Legal: Refund Policy
├── roi/                    # ROI calculator / page
├── terms/                  # Legal: Terms & Conditions
├── globals.css             # Tailwind v4 theme tokens & custom utilities
├── layout.tsx              # Root layout, fonts, global IntroReveal & Toaster
└── page.tsx                # Landing page composition
components/
└── ui/                     # Reusable shadcn/ui primitives & visual components (button, card, form, dialog, etc.)
lib/
├── generated/prisma/       # Auto-generated Prisma client (do not edit manually)
├── auth.ts                 # Better Auth server configuration
├── auth-client.ts          # Better Auth React client
├── prisma.ts               # Singleton PostgreSQL/PrismaPg pool & client
└── utils.ts                # Shared className/utility helpers (`cn`)
prisma/
└── schema.prisma           # Database models & relations
public/                     # Static assets (logos, avatars, accreditations, illustrations)
```

Rules:
- Keep route files (`page.tsx`) focused on routing, metadata, and page-level composition.
- Reserve `components/ui/` for design-system primitives, shadcn/ui components, and standalone visual primitives.
- Keep database access behind `lib/prisma.ts` and server route handlers—never import Prisma in client components.
- Never manually edit `lib/generated/prisma/`.

---

## 5. TypeScript Standards

- Preserve strict TypeScript checking (`npx tsc --noEmit`).
- Avoid `any`; use `unknown` and narrow safely, or define explicit domain interfaces/Zod-inferred types.
- Do not silence type errors with `@ts-ignore` or unsafe casts without a documented reason.
- Validate untrusted external data (API bodies, query params, webhooks) at runtime using Zod; TypeScript types alone do not validate runtime payloads.

---

## 6. React and Next.js Best Practices

### 6.1 Server and client components
- Prefer React Server Components by default; add `"use client"` only when hooks, browser APIs, or interactive event handlers are required.
- Keep client boundaries as narrow as practical.
- Never pass non-serializable values across Server/Client boundaries.

### 6.2 Browser & Mobile Safari Resilience
- Always wrap `localStorage` and `sessionStorage` access in `try / catch` blocks so Safari Private Browsing or restricted WebViews do not throw unhandled `SecurityError` exceptions.
- Never leave full-screen overlays or `overflow: hidden` body locks without guaranteed cleanup and mobile fallbacks.
- Keep WebGL/Three.js shaders compatible with WebGL 1 (GLSL ES 1.00): avoid `fwidth()` without extensions, guard `pow()` bases with `max(0.0001, x)`, and clean up animation frames and WebGL contexts on unmount.

### 6.3 Performance & Assets
- Use `next/image` with appropriate `width`/`height` or `sizes` on `fill` images.
- Clean up event listeners, timers, `IntersectionObserver` instances, and animation frames in `useEffect` return handlers.

---

## 7. UI, Styling, and Design System

Maintain visual consistency across the entire NxtGen Academy platform:

- **Palette (`app/globals.css`):**
  - Background: Pure white (`--background: oklch(1 0 0)`)
  - Foreground: Deep slate-navy (`--foreground: oklch(0.16 0.03 255)`)
  - Primary: Vibrant Royal Blue (`--primary: oklch(0.50 0.20 258)` / `#005bd2`)
  - Accent / Highlights: Electric Cyan (`#38bdf8`) on dark hero surfaces; soft blue tint (`--accent`) on light surfaces
  - Borders & Surfaces: `--border`, `--card`, `--muted`
- **Typography:**
  - `Plus Jakarta Sans` (`--font-sans` / `--font-heading`) for UI & headings (prefer `font-medium` on section headings for consistency)
  - `Outfit` (`--font-display`) and `JetBrains Mono` (`--font-mono`) for eyebrow labels & metadata
- **Components:**
  - Always use installed shadcn/ui components (`Button`, `Card`, `Dialog`, `Form`, `Input`, `Label`, `Select`, etc.) from `components/ui/`.
  - For forms, use shadcn `<Form>` primitives with `react-hook-form` and `zod` schemas.
  - Reuse established patterns such as `.card-hover-primary` for feature/perk cards and consistent `rounded-xl` / `rounded-2xl` / `rounded-3xl` radii.
  - Use `lucide-react` as the primary icon library (with `react-icons` only where already established, e.g. social icons in `Footer.tsx`).

### 7.1 Inspiration and Reference Design Policy (Mandatory)

Whenever an external inspiration screenshot, mockup, or reference UI is provided:

1. **Do NOT blindly copy:** Never copy external color palettes, foreign font stacks, unwanted background gradients, or unaligned card shells verbatim. Treat external visuals strictly as layout/UX inspiration.
2. **Enforce NxtGen Academy's design system:** Translate layouts into our established tokens (`bg-background`, `bg-card`, `bg-primary`, `border-border`, `font-heading`, `font-sans`).
3. **Contextualize copy for NxtGen Academy:** Replace all placeholder or third-party text with authentic NxtGen Academy branding, programs, and real alumni/learner outcomes.

---

## 8. Backend, Database, and Security

- Validate all API route inputs on the server with Zod before querying Prisma.
- Return clean, consistent JSON error responses without exposing stack traces, secrets, or raw database errors.
- Authenticate protected routes on the server via Better Auth (`auth.api.getSession`)—never trust client-supplied user IDs or roles.
- Keep `trustedOrigins` in `lib/auth.ts` aligned with local development and production domains (`nxtgenacademy.co.in`).
- Store all secrets (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, payment keys) in `.env` and never commit or log them.
- Never expose server secrets via `NEXT_PUBLIC_` variables.
- When modifying `prisma/schema.prisma`, keep relations and indexes explicit and run `prisma generate` / migrations as needed.

---

## 9. Legal & Compliance Consistency

- Ensure corporate attribution (`Operated by: NxtGen Academy Private Limited`) and governing law/jurisdiction (Gurugram, Haryana, India) remain consistent across Footer, Terms & Conditions, Privacy Policy, Refund Policy, and Contact sections.

---

## 10. Git and Change Management

- Inspect `git status` before making changes and preserve unrelated user modifications.
- Keep changes focused, clean, and reviewable; avoid broad unrelated refactors.
- **User-Controlled Commits:** Do **not** run `git commit` or `git push` automatically after edits unless explicitly instructed by the user.

---

## 11. Verification & Definition of Done

Before finishing any task:
- [ ] Requested behavior and UI requirements are met cleanly.
- [ ] `npx tsc --noEmit` passes with zero errors (using Node `>=20.9.0`).
- [ ] Affected routes/pages are verified (e.g., HTTP 200 on local dev server or build check).
- [ ] No unused imports, dead code, or exposed secrets remain.
- [ ] Final response accurately reports only files, symbols, and checks directly observed.
