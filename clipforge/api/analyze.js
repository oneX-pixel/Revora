const { requireSession } = require("../lib/auth");
function parseTime(value) {
  const p = value.replace(",", ".").split(":").map(Number);
  if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
  if (p.length === 2) return p[0] * 60 + p[1];
  return 0;
}
function parseSubs(raw) {
  const blocks = raw.replace(/\r/g, "").slice(0, 1500000).split(/\n\s*\n/);
  const rows = [];
  for (const block of blocks) {
    const lines = block.split("\n").map(x => x.trim()).filter(Boolean);
    const line = lines.find(x => x.includes("-->"));
    if (!line) continue;
    const m = line.match(/(\d{1,2}:\d{2}(?::\d{2})?[,.]\d{3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[,.]\d{3})/);
    if (!m) continue;
    const text = lines.filter(x => x !== line && !/^\d+$/.test(x)).join(" ").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim();
    const start = parseTime(m[1]), end = parseTime(m[2]);
    if (text && end > start) rows.push({ start, end, text: text.slice(0, 500) });
  }
  return rows;
}
function score(s) {
  const t = s.toLowerCase();
  const words = ["no way","oh my god","let's go","lets go","insane","crazy","unbelievable","what happened","are you serious","i can't believe","bruh","hahaha","laugh","clutch","finally","watch this","wait for it","got him","that was close","help me"];
  let n = 0;
  for (const w of words) if (t.includes(w)) n += 12;
  n += Math.min(24, (s.match(/[!?]/g) || []).length * 6);
  n += Math.min(12, (s.match(/[A-Z]{2,}/g) || []).length * 3);
  if (s.length > 80) n += 4;
  if (s.length < 8) n -= 5;
  return Math.max(0, Math.min(100, n));
}
module.exports = function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  if (!requireSession(req, res)) return;
  try {
    const transcript = String(req.body?.transcript || "");
    if (transcript.length < 100) return res.status(400).json({ error: "Paste or upload an SRT/VTT transcript of at least 100 characters." });
    const rows = parseSubs(transcript);
    if (rows.length < 3) return res.status(422).json({ error: "I couldn't read timestamps. Use a standard SRT or VTT transcript." });
    const candidates = rows.map((r, i) => ({ ...r, score: score(r.text), i })).filter(x => x.score >= 12).sort((a,b) => b.score - a.score);
    const clips = [];
    for (const hit of candidates) {
      const start = Math.max(0, hit.start - 5);
      const end = Math.min(Math.max(start + 12, hit.end + 22), start + 45);
      if (clips.some(c => Math.abs(c.start_seconds - start) < 28)) continue;
      const text = rows.filter(r => r.start <= end && r.end >= start).map(r => r.text).join(" ").slice(0, 1200);
      clips.push({ id: clips.length + 1, title: (text || hit.text).slice(0, 86), start_seconds: start, end_seconds: end, score: Math.min(100, Math.round(hit.score * .75 + Math.min(25, rows.filter(r => r.start <= end && r.end >= start).length * 2))), caption_text: text || hit.text, status: "suggested" });
      if (clips.length === 100) break;
    }
    return res.status(200).json({ ok: true, analyzed_segments: rows.length, detected: clips.length, clips });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Analysis failed." });
  }
};