# Submission note (DRAFT: fill the bracketed parts after you test the live deployment)

**Model and tools:** Anthropic Claude (Haiku class, set by `ANTHROPIC_MODEL`) via tool calling; Next.js on Vercel; Supabase Postgres. Haiku was chosen for speed and cost on a short-reply chat; the knowledge base is small enough to sit in the system prompt, so there is no vector database.
I also used AI tools to help write and review code and the knowledge files.

**Safety design:** rule-based emergency check before the model; system-prompt rules against invented prices, visa promises and medication advice; model errors fall back to a human handoff; "not medical advice" and AI disclosure in the chat; no real patient data.

**Assumptions:** at build time the public Medical marketplace showed no listings, so treatments, prices, the documents checklist and India travel basics are **Sample data** written by me (confirmed as allowed by the team). The website describes self-serve booking, while the brief describes enquiry, quote and visa letter; I followed the brief's journey.

**Known weak points:** the emergency rule is deliberately cautious, so it can raise a false alarm on genuine enquiries (for example a relative who had a stroke and needs rehab gets the emergency reply, and the team sees an urgent flag), and as a keyword list it can still miss unusual phrasings; English-first (other languages [tested / not tested]); no real pricing or hospital data, so quotes always go to the team; the model can still make mistakes; rate limiting is basic (per server instance); the admin page is a single shared password with no roles; the enquiry list has no status editing.

**Not done:** voice; WhatsApp integration; [add anything else you did not finish].

**Test results:** [paste your real replies to the 5 messages here, and note any that were weak].
