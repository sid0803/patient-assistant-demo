import { listEnquiries } from '../../../lib/db';
export async function GET(req) {
  const pw = req.headers.get('x-admin-password');
  if (!process.env.ADMIN_PASSWORD || pw !== process.env.ADMIN_PASSWORD) return Response.json({ error: 'unauthorized' }, { status: 401 });
  try { return Response.json({ rows: await listEnquiries() }); } catch { return Response.json({ error: 'db error' }, { status: 500 }); }
}
