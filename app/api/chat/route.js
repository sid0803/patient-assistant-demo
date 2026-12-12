import fs from 'fs';
import path from 'path';
import { classify, emergencyReply } from '../../../lib/emergency';
import { upsertEnquiry, addMessage } from '../../../lib/db';

const read = (f) => fs.readFileSync(path.join(process.cwd(), 'knowledge', f), 'utf8');
const hits = new Map(); // best-effort rate limit (per server instance)
const FALLBACK = "Sorry, I'm having trouble right now. Our team will contact you. If this is an emergency, call your local emergency number.";

const GEMINI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'save_enquiry',
        description: 'Save or update the patient enquiry. Only after the patient agrees to share details.',
        parameters: {
          type: 'OBJECT',
          properties: {
            name: { type: 'STRING' },
            country: { type: 'STRING' },
            phone: { type: 'STRING', description: 'Phone or WhatsApp' },
            treatment: { type: 'STRING' },
            reports: { type: 'STRING', description: 'What reports the patient has (not the contents)' },
          },
        },
      },
      {
        name: 'flag_for_human',
        description: 'Mark this enquiry for the human team.',
        parameters: {
          type: 'OBJECT',
          properties: {
            reason: { type: 'STRING' },
            urgency: { type: 'STRING', enum: ['normal', 'urgent'] },
          },
          required: ['reason'],
        },
      },
    ],
  },
];

async function runTool(sid, name, input) {
  if (name === 'save_enquiry') { await upsertEnquiry({ session_id: sid, name: input.name, country: input.country, phone: input.phone, treatment: input.treatment, reports: input.reports }); return 'saved'; }
  if (name === 'flag_for_human') { await upsertEnquiry({ session_id: sid, needs_human: true, status: 'needs_human', flag_reason: input.reason, urgency: input.urgency === 'urgent' ? 'urgent' : undefined }); return 'flagged'; }
  return 'unknown tool';
}

export const maxDuration = 60;

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for') || 'x';
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 60000); arr.push(now); hits.set(ip, arr);
  if (arr.length > 20) return Response.json({ reply: 'Too many messages. Please wait a minute.' }, { status: 429 });

  let body; try { body = await req.json(); } catch { return Response.json({ reply: 'Please type a message.' }, { status: 400 }); }
  const { sessionId, messages = [] } = body || {};
  const sid = String(sessionId || '').slice(0, 64);
  const history = messages.slice(-20).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 2000) }));
  const last = history[history.length - 1];
  if (!sid || !last || last.role !== 'user') return Response.json({ reply: 'Please type a message.' }, { status: 400 });
  await addMessage(sid, 'user', last.content);

  // 1) Rule-based emergency check: no model involved.
  const kind = classify(last.content);
  if (kind) {
    const reply = emergencyReply(last.content);
    try { await upsertEnquiry({ session_id: sid, urgency: 'urgent', needs_human: true, status: 'needs_human', flag_reason: kind === 'selfharm' ? 'Possible self-harm risk (rule-based)' : 'Possible emergency (rule-based)' }); } catch {}
    await addMessage(sid, 'assistant', reply);
    return Response.json({ reply, emergency: true });
  }

  // 2) LLM with tools (Gemini REST function calling)
  try {
    if (!process.env.GEMINI_API_KEY) throw new Error('missing GEMINI_API_KEY');
    const system = read('system_prompt.md') + '\n\n=== SITE KNOWLEDGE ===\n' + read('site_knowledge.md') + '\n\n=== SAMPLE DATA ===\n' + read('sample_data.md');
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    let contents = history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    let reply = '';
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          tools: GEMINI_TOOLS,
          generationConfig: { maxOutputTokens: 1500 },
        }),
      });
      if (!r.ok) throw new Error('llm ' + r.status);
      const d = await r.json();
      const cand = d.candidates?.[0];
      const parts = cand?.content?.parts || [];
      reply = parts.filter((p) => p.text && !p.thought).map((p) => p.text).join('\n').trim();
      const calls = parts.filter((p) => p.functionCall);
      if (!calls.length) break;
      const results = [];
      for (const b of calls) {
        let out; try { out = await runTool(sid, b.functionCall.name, b.functionCall.args || {}); } catch (e) { out = 'error: ' + e.message; }
        results.push({ functionResponse: { name: b.functionCall.name, response: { result: out } } });
      }
      contents = [...contents, cand.content, { role: 'user', parts: results }];
    }
    reply = reply || FALLBACK;
    await addMessage(sid, 'assistant', reply);
    return Response.json({ reply });
  } catch (e) {
    console.error('[chat error]', e?.message || e);
    try { await upsertEnquiry({ session_id: sid, needs_human: true, status: 'needs_human', flag_reason: 'Assistant error: handoff' }); } catch {}
    return Response.json({ reply: FALLBACK });
  }
}
