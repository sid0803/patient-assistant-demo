'use client';
import { useEffect, useRef, useState } from 'react';

const GREETING = {
  role: 'assistant',
  content:
    "Hello, I'm an AI assistant for Rogveda (not a doctor or a human). I can explain how medical travel to India works and take your details for our team. How can I help?",
};

const QUICK_PROMPTS = [
  'How does medical travel work?',
  'Knee replacement cost (sample)',
  'Can you help with a medical visa?',
  'What documents do I need?',
];

function formatText(text) {
  return String(text || '')
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, idx) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
        <strong key={idx}>{part.slice(2, -2)}</strong>
      ) : (
        part
      )
    );
}

export default function Chat() {
  const [msgs, setMsgs] = useState([GREETING]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const sid = useRef('');
  const end = useRef(null);

  useEffect(() => {
    sid.current = crypto.randomUUID();
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, busy]);

  async function sendText(raw) {
    const t = raw.trim();
    if (!t || busy) return;
    const next = [...msgs, { role: 'user', content: t }];
    setMsgs(next);
    setText('');
    setBusy(true);
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid.current, messages: next.slice(1) }),
      });
      const d = await r.json();
      setMsgs([...next, { role: 'assistant', content: d.reply, emergency: d.emergency }]);
    } catch {
      setMsgs([...next, { role: 'assistant', content: 'Connection problem. Please try again.' }]);
    }
    setBusy(false);
  }

  function send(e) {
    e.preventDefault();
    sendText(text);
  }

  return (
    <div className="app">
      <header className="rv-head">
        <div className="rv-brand">
          <div className="rv-logo" aria-hidden="true">R</div>
          <div>
            <h1>RogVeda Patient Assistant</h1>
            <p>Medical travel guidance · India</p>
          </div>
        </div>
        <span className="rv-pill">AI · Demo</span>
      </header>

      <div className="banner">
        Demo: treatment details and prices shown are Sample data, not real offers.
      </div>

      <div className="msgs" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`m ${m.role}${m.emergency ? ' emergency' : ''}`}>
            {formatText(m.content)}
          </div>
        ))}
        {msgs.length === 1 && !busy && (
          <div className="chips" aria-label="Suggested questions">
            {QUICK_PROMPTS.map((q) => (
              <button key={q} type="button" className="chip" onClick={() => sendText(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {busy && (
          <div className="m assistant typing" aria-label="Typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
        <div ref={end} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about treatments, travel, visa..."
          aria-label="Message"
          maxLength={2000}
        />
        <button className="btn-primary" disabled={busy || !text.trim()}>
          Send
        </button>
      </form>

      <div className="foot">
        General information, not medical advice. Please don&apos;t share real medical records here.
      </div>
    </div>
  );
}
