const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_KEY = process.env.ODRS_ADMIN_KEY;
const ALLOWED_ORIGIN = "https://odrs-booking-page.vercel.app";

function send(res, status, body) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-key");
  return res.status(status).json(body);
}
function validPhoneToken(token, phone) {
  try {
    const [payload, signature] = String(token || "").split(".");
    if (!payload || !signature || !process.env.ODRS_OTP_SECRET) return false;
    const crypto = require("crypto");
    const expected = crypto.createHmac("sha256", process.env.ODRS_OTP_SECRET).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.phone === phone && data.exp > Date.now();
  } catch (_) { return false; }
}
function isAdmin(req) {
  return Boolean(ADMIN_KEY && req.headers["x-admin-key"] === ADMIN_KEY);
}
async function db(path, options = {}) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Database is not configured");
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: options.prefer || "return=representation",
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || "Database request failed");
  return data;
}
module.exports = async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(204).setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN).setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-key").end();
  try {
    if (req.method === "POST") {
      const { name, email, phone, quantity, service_type, college, department, referred_person, phone_verification_token } = req.body || {};
      if (![name, email, phone, service_type].every(v => typeof v === "string" && v.trim()) || !Number.isFinite(Number(quantity)) || Number(quantity) < 1 || !validPhoneToken(phone_verification_token, phone)) {
        return send(res, 400, { error: "Missing or invalid booking details" });
      }
      const rows = await db("bookings", {
        method: "POST",
        body: JSON.stringify([{
          name: name.trim(), email: email.trim(), phone: phone.trim(),
          quantity: Number(quantity), service_type: service_type.trim(),
          college: college || "", department: department || "", referred_person: typeof referred_person === "string" ? referred_person.trim() : "", phone_verified: true,
          payment_status: "pending", payment_verification_status: "unverified", task_completed: false
        }])
      });
      return send(res, 201, { success: true, booking: rows[0] });
    }
    if (!isAdmin(req)) return send(res, 401, { error: "Admin authentication required" });
    if (req.method === "GET") {
      const rows = await db("bookings?select=*&order=created_at.desc");
      return send(res, 200, { bookings: rows });
    }
    const id = String(req.query.id || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return send(res, 400, { error: "A valid booking id is required" });
    if (req.method === "PATCH") {
      const updates = {};
      if (typeof req.body?.task_completed === "boolean") updates.task_completed = req.body.task_completed;
      if (typeof req.body?.referred_person === "string") updates.referred_person = req.body.referred_person.trim();
      if (typeof req.body?.payment_verified === "boolean") {
        updates.payment_verification_status = req.body.payment_verified ? "verified" : "unverified";
        updates.payment_status = req.body.payment_verified ? "completed" : "pending";
      }
      if (!Object.keys(updates).length) return send(res, 400, { error: "No valid update supplied" });
      const rows = await db(`bookings?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(updates) });
      return send(res, 200, { booking: rows[0] });
    }
    if (req.method === "DELETE") {
      await db(`bookings?id=eq.${id}`, { method: "DELETE" });
      return send(res, 200, { success: true });
    }
    return send(res, 405, { error: "Method not allowed" });
  } catch (error) {
    console.error(error);
    return send(res, 500, { error: error.message || "Server error" });
  }
};