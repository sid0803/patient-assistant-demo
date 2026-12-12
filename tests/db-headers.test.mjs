// Checks which auth headers lib/db.js sends for each Supabase key style (no network needed).
process.env.SUPABASE_URL = 'http://x.local';
const seen = []; globalThis.fetch = async (u, o) => { seen.push(o.headers); return { ok: true, json: async () => [] , text: async () => '' }; };
const { listEnquiries } = await import('../lib/db.js');
let bad = 0;
process.env.SUPABASE_SERVICE_KEY = 'sb_secret_abc123'; await listEnquiries();
if (seen[0].Authorization || seen[0].apikey !== 'sb_secret_abc123') { console.log('FAIL: sb_secret_ key must go on apikey only'); bad++; }
process.env.SUPABASE_SERVICE_KEY = 'eyJhbGciOi.legacy.jwt'; await listEnquiries();
if (seen[1].Authorization !== 'Bearer eyJhbGciOi.legacy.jwt') { console.log('FAIL: legacy JWT key must also be sent as Bearer'); bad++; }
console.log(bad ? 'FAIL' : 'db header tests passed (sb_secret_ -> apikey only; legacy JWT -> apikey + Bearer)'); process.exit(bad ? 1 : 0);
