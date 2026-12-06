const crypto = require("node:crypto");
const { secret, sign, COOKIE } = require("../lib/auth");
module.exports = function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  try {
    const expected = Buffer.from(secret());
    const supplied = Buffer.from(String(req.body?.secret || ""));
    if (!supplied.length || supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return res.status(401).json({ error: "That access secret is not correct." });
    }
    const token = sign({ exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
    res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(token) + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800");
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Could not unlock ClipForge." });
  }
};