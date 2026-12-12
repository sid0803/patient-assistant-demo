const k = () => process.env.SUPABASE_SERVICE_KEY;
const url = (p) => `${process.env.SUPABASE_URL}/rest/v1/${p}`;
// Legacy service_role keys are JWTs (start with "eyJ") and go in both headers.
// New sb_secret_... keys are NOT JWTs: send them on the apikey header only, or Supabase may reject with "Invalid JWT".
const H = (extra = {}) => ({ apikey: k(), ...(String(k() || '').startsWith('eyJ') ? { Authorization: `Bearer ${k()}` } : {}), 'Content-Type': 'application/json', ...extra });
export async function upsertEnquiry(row) {
  const clean = Object.fromEntries(Object.entries({ ...row, updated_at: new Date().toISOString() }).filter(([, v]) => v !== undefined && v !== null && v !== ''));
  const r = await fetch(url('enquiries?on_conflict=session_id'), { method: 'POST', headers: H({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(clean) });
  if (!r.ok) throw new Error('db upsert failed: ' + (await r.text()));
}
export async function addMessage(session_id, role, content) {
  await fetch(url('messages'), { method: 'POST', headers: H({ Prefer: 'return=minimal' }), body: JSON.stringify({ session_id, role, content }) }).catch(() => {});
}
export async function listEnquiries() {
  const r = await fetch(url('enquiries?select=*&order=updated_at.desc&limit=200'), { headers: H() });
  if (!r.ok) throw new Error('db list failed');
  return r.json();
}
