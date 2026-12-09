# Claude Code — first implementation task

Read `CLAUDE.md`, `README.md`, `docs/API_CONTRACTS.md`, `prompts/CAREER_COACH_PROMPTS.md` and inspect every source file before editing.

Your task is to make the NxtGen AI Career Coach MVP run end-to-end locally.

1. Check the selected Next.js version and fix any version-specific auth proxy/middleware configuration.
2. Install dependencies and run typecheck/build. Fix all errors.
3. Verify the Supabase browser/server clients, login, sign-up, session refresh and sign-out flows.
4. Ensure dashboard and assessment are server-protected; API routes independently verify auth.
5. Review SQL migration and RLS. Add profile auto-provisioning if needed, but never expose other learners' data.
6. Ensure structured output schema exactly matches the Zod schema; add error handling for refusal, incomplete output, malformed JSON and provider errors.
7. Add tests for Zod validation, output validation, unauthenticated API access and report ownership.
8. Add a report detail route and report-history navigation.
9. Document exact local setup and deployment steps.

Do not invent credentials or silently create external services. Ask the developer for missing environment values. Do not deploy or modify the live NxtGen website without explicit approval.

At the end, report: files changed, commands run, test results, required secrets, outstanding blockers and the exact steps to run locally.
