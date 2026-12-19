// HR OS | Marubeni Riyadh Branch
// Account management for the Super Admin: create, reset password, delete.
// Author: Khadijah Kinanah
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const ROLES = ["admin", "hr", "reviewer", "gm", "manager", "employee"];

function out(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

function serviceKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    return keys.default || Object.values(keys)[0] as string || "";
  } catch {
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, serviceKey(), { auth: { persistSession: false, autoRefreshToken: false } });

  // who is calling
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return out({ error: "not_signed_in" }, 401);
  const { data: me, error: meErr } = await admin.auth.getUser(token);
  if (meErr || !me?.user) return out({ error: "not_signed_in" }, 401);
  const { data: myProfile } = await admin.from("profiles").select("role").eq("id", me.user.id).single();
  if (myProfile?.role !== "admin") return out({ error: "only_admin" }, 403);

  let p: Record<string, any> = {};
  try { p = await req.json(); } catch { return out({ error: "bad_request" }, 400); }

  try {
    if (p.action === "create") {
      const email = String(p.email || "").trim().toLowerCase();
      const password = String(p.password || "");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out({ error: "bad_email" }, 400);
      if (password.length < 8) return out({ error: "pw_short" }, 400);
      if (p.role && !ROLES.includes(p.role)) return out({ error: "bad_role" }, 400);

      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: p.full_name || email.split("@")[0], must_change_password: true },
      });
      if (error) return out({ error: /already|registered|exists/i.test(error.message) ? "exists" : error.message }, 400);

      const row: Record<string, unknown> = {};
      if (p.full_name) row.full_name = p.full_name;
      if (p.role) row.role = p.role;
      if (p.employee_id) row.employee_id = p.employee_id;
      if (p.backup_of) { row.backup_of = p.backup_of; row.is_backup = true; }
      if (Object.keys(row).length) {
        const { error: upErr } = await admin.from("profiles").update(row).eq("id", data.user!.id);
        if (upErr) return out({ error: upErr.message, id: data.user!.id }, 400);
      }
      return out({ ok: true, id: data.user!.id });
    }

    if (p.action === "set_password") {
      const password = String(p.password || "");
      if (!p.user_id) return out({ error: "bad_request" }, 400);
      if (password.length < 8) return out({ error: "pw_short" }, 400);
      const { data: u } = await admin.auth.admin.getUserById(p.user_id);
      const meta = { ...(u?.user?.user_metadata || {}), must_change_password: true };
      const { error } = await admin.auth.admin.updateUserById(p.user_id, { password, user_metadata: meta });
      if (error) return out({ error: error.message }, 400);
      return out({ ok: true });
    }

    if (p.action === "delete") {
      if (!p.user_id) return out({ error: "bad_request" }, 400);
      if (p.user_id === me.user.id) return out({ error: "self" }, 400);
      const { error } = await admin.auth.admin.deleteUser(p.user_id);
      if (error) return out({ error: error.message }, 400);
      return out({ ok: true });
    }

    return out({ error: "bad_request" }, 400);
  } catch (e) {
    return out({ error: String((e as Error)?.message || e) }, 500);
  }
});
