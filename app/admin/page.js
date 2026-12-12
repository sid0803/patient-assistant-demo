'use client';
import { useState } from 'react';

export default function Admin() {
  const [pw, setPw] = useState('');
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function load(e) {
    e?.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const r = await fetch('/api/admin', { headers: { 'x-admin-password': pw } });
      if (r.status === 401) {
        setErr('Wrong password.');
        setLoading(false);
        return;
      }
      if (!r.ok) {
        setErr('Could not load enquiries.');
        setLoading(false);
        return;
      }
      setRows((await r.json()).rows);
    } catch {
      setErr('Network error.');
    }
    setLoading(false);
  }

  if (!rows) {
    return (
      <div className="admin-auth-wrap">
        <div className="admin-card">
          <div className="rv-brand">
            <div className="rv-logo" aria-hidden="true">R</div>
            <span className="rv-pill">Team Portal</span>
          </div>
          <h1>Team enquiry list</h1>
          <p className="sub">Enter the admin password to view patient enquiries and handoff flags.</p>
          <form className="admin-login-form" onSubmit={load}>
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Admin password"
              aria-label="Admin password"
            />
            <button className="btn-primary" disabled={loading || !pw}>
              {loading ? '...' : 'Open'}
            </button>
          </form>
          {err && (
            <p className="admin-err" role="alert">
              {err}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="admin">
      <div className="admin-top">
        <div className="rv-brand">
          <div className="rv-logo" aria-hidden="true">R</div>
          <h1>Team enquiry list</h1>
        </div>
        <div className="admin-meta">
          <span>{rows.length} enquiries</span>
          <button className="btn-secondary" onClick={load} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="tw">
        <table>
          <thead>
            <tr>
              <th>Updated</th>
              <th>Name</th>
              <th>Country</th>
              <th>Phone / WhatsApp</th>
              <th>Treatment</th>
              <th>Reports</th>
              <th>Flags</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Updated">{new Date(r.updated_at).toLocaleString()}</td>
                <td data-label="Name">{r.name || '-'}</td>
                <td data-label="Country">{r.country || '-'}</td>
                <td data-label="Phone / WhatsApp">{r.phone || '-'}</td>
                <td data-label="Treatment">{r.treatment || '-'}</td>
                <td data-label="Reports">{r.reports || '-'}</td>
                <td data-label="Flags">
                  {r.urgency === 'urgent' && <span className="b urgent">Urgent</span>}
                  {r.needs_human && <span className="b human">Needs human</span>}
                  {r.is_sample && <span className="b sample">Sample data</span>}
                  {r.flag_reason && <div className="reason">{r.flag_reason}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
