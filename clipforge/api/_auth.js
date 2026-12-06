const crypto = require("node:crypto");
const COOKIE = "clipforge_session";
function secret() {
  const value = process.env.CLIPFORGE_ACCESS_SECRET;
  if (!value || value.length < 24) throw new Error("Set CLIPFORGE_ACCESS_SECRET to a random value of at least 24 characters.");
  return value;
}
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return body + "." + sig;
}
function verify(token) {
  if (!token || !token.includes(".")) return false;
  const [body, signature] = token.split(".");
  const expected = crypto.createHmac("sha256", secret()).update(body).digest();
  let supplied;
  try { supplied = Buffer.from(signature, "base64url"); } catch { return false; }
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return data.exp > Date.now();
  } catch { return false; }
}
function cookieValue(req) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return item ? decodeURIComponent(item.slice(COOKIE.length + 1)) : "";
}
function requireSession(req, res) {
  try {
    if (verify(cookieValue(req))) return true;
  } catch {}
  res.status(401).json({ error: "Your private session expired. Unlock ClipForge again." });
  return false;
}
module.exports = { secret, sign, requireSession, COOKIE };