// Sends queued HR OS emails from public.email_outbox through SMTP.
// Secrets: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.14";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  let key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!key) { try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); key = k.default || (Object.values(k)[0] as string) || ""; } catch { key = ""; } }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, key, { auth: { persistSession: false } });
  const host = Deno.env.get("SMTP_HOST");
  if (!host) {
    return new Response(JSON.stringify({ sent: 0, note: "SMTP is not configured" }), { headers: { ...cors, "Content-Type": "application/json" } });
  }
  const port = Number(Deno.env.get("SMTP_PORT") || 587);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user: Deno.env.get("SMTP_USER"), pass: Deno.env.get("SMTP_PASS") },
  });
  const from = Deno.env.get("SMTP_FROM") || Deno.env.get("SMTP_USER");

  const { data: rows, error } = await db
    .from("email_outbox")
    .select("*")
    .eq("status", "queued")
    .lt("attempts", 5)
    .order("id")
    .limit(25);
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: cors });

  let sent = 0;
  for (const m of rows || []) {
    try {
      await transport.sendMail({ from, to: m.to_email, subject: m.subject, html: m.body_html });
      await db.from("email_outbox").update({ status: "sent", sent_at: new Date().toISOString(), attempts: m.attempts + 1, error: null }).eq("id", m.id);
      sent++;
    } catch (e) {
      const failed = m.attempts + 1 >= 5;
      await db.from("email_outbox").update({ status: failed ? "failed" : "queued", attempts: m.attempts + 1, error: String(e).slice(0, 500) }).eq("id", m.id);
    }
  }
  return new Response(JSON.stringify({ sent, checked: (rows || []).length }), { headers: { ...cors, "Content-Type": "application/json" } });
});
