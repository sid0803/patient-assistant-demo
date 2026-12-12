# Patient assistant demo

A mobile-first chat assistant for international medical-travel enquiries, with a password-protected team enquiry list.
Built as a demo. All treatment, price and checklist content is **Sample data**. No real patient data is used anywhere.

## How it works
- `app/page.js`: chat UI (works on a phone, shows an AI disclosure and a "not medical advice" line).
- `app/api/chat/route.js`: (1) a rule-based emergency check (`lib/emergency.js`) that returns a fixed reply without calling the model; (2) otherwise the LLM, using tool calling with `save_enquiry` and `flag_for_human`; (3) any model error becomes a human handoff.
- `knowledge/`: `site_knowledge.md` (facts from the public website, to be re-verified), `sample_data.md` (invented, labelled), `system_prompt.md`.
- `app/admin/page.js` + `/api/admin`: team list with Urgent / Needs human / Sample data badges. Checked server-side against `ADMIN_PASSWORD`.
- `supabase/schema.sql` and `seed.sql`: tables, row-level security, and fake seed rows tagged `is_sample`.

## Run it
1. Create a Supabase project and run `supabase/schema.sql` (optionally `seed.sql`).
2. Copy `.env.example` to `.env.local` and fill in the values. Never commit it.
3. `npm install && npm run dev`. `npm test` runs the emergency-rule check.
4. Deploy to Vercel and add the same variables as environment variables.

## Limits
See NOTE.md.
