# Project structure

```text
app/
  api/career-assessment/route.ts   # authenticated AI report endpoint
  assessment/                     # protected assessment UI
  auth/signout/route.ts            # sign-out handler
  dashboard/                      # protected report dashboard
  login/                           # sign-up and login UI
  layout.tsx                       # root metadata/layout
  page.tsx                         # branded product entry page
lib/
  ai/                              # provider adapter, prompts, output schema
  supabase/                        # browser and server clients
  validation/                      # Zod request validation
supabase/migrations/               # PostgreSQL schema and RLS policies
prompts/                           # versioned prompt pack
 docs/                             # API contract, build instructions, architecture
CLAUDE.md                          # persistent Claude Code project rules
```
