'use client';
import { useEffect, useRef, useState } from 'react';
const GREETING = { role: 'assistant', content: "Hello, I'm an AI assistant for Rogveda (not a doctor or a human). I can explain how medical travel to India works and take your details for our team. How can I help?" };
export default function Chat() {
  const [msgs, setMsgs] = useState([GREETING]); const [text, setText] = useState(''); const [busy, setBusy] = useState(false);
  const sid = useRef(''); const end = useRef(null);
  useEffect(() => { sid.current = crypto.randomUUID(); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);
  async function send(e) {
    e.preventDefault(); const t = text.trim(); if (!t || busy) return;
    const next = [...msgs, { role: 'user', content: t }]; setMsgs(next); setText(''); setBusy(true);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid.current, messages: next.slice(1) }) });
      const d = await r.json(); setMsgs([...next, { role: 'assistant', content: d.reply, emergency: d.emergency }]);
    } catch { setMsgs([...next, { role: 'assistant', content: 'Connection problem. Please try again.' }]); }
    setBusy(false);
  }
  return (
    <div className="app">
      <header><h1>Rogveda patient assistant</h1><p>AI assistant, demo build</p></header>
      <div className="banner">Demo: treatment details and prices shown are Sample data, not real offers.</div>
      <div className="msgs" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`m ${m.role}${m.emergency ? ' emergency' : ''}`}>{m.content}</div>)}
        {busy && <div className="m assistant">Typing…</div>}<div ref={end} />
      </div>
      <form onSubmit={send}>
        <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your message" aria-label="Message" maxLength={2000} />
        <button disabled={busy || !text.trim()}>Send</button>
      </form>
      <div className="foot">General information, not medical advice. Please don't share real medical records here.</div>
    </div>
  );
}
