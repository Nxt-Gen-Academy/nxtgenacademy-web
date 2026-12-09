# API contracts — MVP

All learner endpoints require a valid Supabase session cookie. The server must call `auth.getUser()` and must never trust a user_id supplied in the request body.

## POST /api/career-assessment
Request:
```json
{
  "fullName":"Asha Rao", "education":"BSc Nursing", "experienceYears":7,
  "currentRole":"Clinical Operations Associate", "industry":"Healthcare",
  "skills":["patient coordination","documentation","Excel"],
  "interests":["healthcare analytics","AI workflows"], "targetRole":"Healthcare Business Analyst",
  "targetTimelineMonths":6, "preferredLearningHoursPerWeek":6, "location":"Chennai, India"
}
```
Response 200:
```json
{"assessmentId":"uuid","reportId":"uuid","createdAt":"ISO-8601","report":{"summary":"...","readinessScore":52,"careerMatches":[],"transferableSkills":[],"skillGaps":[],"roadmap":[],"projectIdeas":[],"nextActions":[],"assumptions":[],"disclaimer":"..."}}
```
Errors: 401 unauthenticated; 400 invalid request; 502 AI/provider or persistence failure. Production hardening: rate limit per user, enforce body size, add request idempotency, record provider latency/token usage, and distinguish provider failure from DB failure.

## Supabase Auth
Use Supabase Auth email/password for MVP. Enable email confirmation in production. Password reset and OAuth are post-MVP.

## Planned endpoints
- `GET /api/career-reports` — list current user's reports, paginated.
- `GET /api/career-reports/:id` — fetch one report owned by current user.
- `POST /api/coach/chat` — career-coach conversation, with server-side ownership checks and conversation history limits.
- `POST /api/resume/analyze` — upload and analyze resume; private storage bucket and file scanning required before release.
