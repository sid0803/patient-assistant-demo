'use client';
import { useState } from 'react';
export default function Admin() {
  const [pw, setPw] = useState(''); const [rows, setRows] = useState(null); const [err, setErr] = useState('');
  async function load(e) {
    e?.preventDefault(); setErr('');
    const r = await fetch('/api/admin', { headers: { 'x-admin-password': pw } });
    if (r.status === 401) return setErr('Wrong password.');
    if (!r.ok) return setErr('Could not load enquiries.');
    setRows((await r.json()).rows);
  }
  if (!rows) return (
    <div className="admin"><h1>Team enquiry list</h1>
      <form onSubmit={load} style={{ border: 0, padding: 0, background: 'none' }}>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Admin password" aria-label="Admin password" />
        <button>Open</button></form>{err && <p role="alert">{err}</p>}</div>);
  return (
    <div className="admin"><h1>Team enquiry list</h1>
      <p><button onClick={load}>Refresh</button> {rows.length} enquiries</p>
      <div className="tw"><table><thead><tr><th>Updated</th><th>Name</th><th>Country</th><th>Phone / WhatsApp</th><th>Treatment</th><th>Reports</th><th>Flags</th></tr></thead>
        <tbody>{rows.map((r) => (<tr key={r.id}>
          <td>{new Date(r.updated_at).toLocaleString()}</td><td>{r.name || '-'}</td><td>{r.country || '-'}</td><td>{r.phone || '-'}</td><td>{r.treatment || '-'}</td><td>{r.reports || '-'}</td>
          <td>{r.urgency === 'urgent' && <span className="b urgent">Urgent</span>}{r.needs_human && <span className="b human">Needs human</span>}{r.is_sample && <span className="b sample">Sample data</span>}{r.flag_reason && <div>{r.flag_reason}</div>}</td></tr>))}</tbody></table></div></div>);
}
