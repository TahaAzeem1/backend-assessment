"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// supabase/functions/submit-offers/index.ts
const server_ts_1 = require("https://deno.land/std@0.224.0/http/server.ts");
const supabase_js_2_49_1_1 = require("https://esm.sh/@supabase/supabase-js@2.49.1");
function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json; charset=utf-8",
            "access-control-allow-origin": "*",
            "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
            "access-control-allow-methods": "POST, OPTIONS",
        },
    });
}
function reqString(v, field) {
    if (typeof v !== "string" || v.trim().length === 0) {
        throw new Error(`Missing/invalid field: ${field}`);
    }
    return v.trim();
}
function reqStringArray(v, field) {
    if (!Array.isArray(v) || v.length === 0) {
        throw new Error(`Missing/invalid field: ${field}`);
    }
    const cleaned = v.map((x) => String(x || "").trim()).filter(Boolean);
    if (cleaned.length === 0)
        throw new Error(`Missing/invalid field: ${field}`);
    return [...new Set(cleaned)];
}
(0, server_ts_1.serve)(async (req) => {
    if (req.method === "OPTIONS")
        return json({ ok: true }, 200);
    try {
        if (req.method !== "POST")
            return json({ error: "Method not allowed" }, 405);
        const authHeader = req.headers.get("authorization") ?? "";
        if (!authHeader.toLowerCase().startsWith("bearer ")) {
            return json({ error: "Missing authorization header" }, 401);
        }
        const supabaseUrl = Deno.env.get("PROJECT_URL") ?? "http://host.docker.internal:54321";
        const serviceKey = Deno.env.get("SERVICE_ROLE_KEY");
        if (!supabaseUrl || !serviceKey) {
            return json({ error: "Server misconfigured (.env missing)" }, 500);
        }
        const sb = (0, supabase_js_2_49_1_1.createClient)(supabaseUrl, serviceKey, {
            auth: { persistSession: false },
        });
        const body = (await req.json());
        const user_id = reqString(body.user_id, "user_id");
        const offer_ids = reqStringArray(body.offer_ids, "offer_ids");
        // user exists?
        const { data: user, error: uErr } = await sb
            .from("users")
            .select("id,state_code")
            .eq("id", user_id)
            .maybeSingle();
        if (uErr)
            return json({ error: uErr.message }, 500);
        if (!user)
            return json({ error: "User not found" }, 400);
        // validate offers exist + restriction matches (if any)
        const { data: offers, error: oErr } = await sb
            .from("offers")
            .select("id,restricted_state_code")
            .in("id", offer_ids);
        if (oErr)
            return json({ error: oErr.message }, 500);
        const foundIds = new Set((offers ?? []).map((o) => o.id));
        const missing = offer_ids.filter((id) => !foundIds.has(id));
        if (missing.length) {
            return json({ error: `Invalid offer ids: ${missing.join(", ")}` }, 400);
        }
        const userState = String(user.state_code || "").toUpperCase();
        const bad = (offers ?? []).filter((o) => {
            const r = String(o.restricted_state_code || "").toUpperCase();
            return r && r !== userState;
        });
        if (bad.length) {
            return json({ error: "One or more offers are not available for your state." }, 400);
        }
        const rows = offer_ids.map((offer_id) => ({ user_id, offer_id }));
        const { error: insErr } = await sb
            .from("user_offers")
            .upsert(rows, { onConflict: "user_id,offer_id" });
        if (insErr)
            return json({ error: insErr.message }, 500);
        return json({ ok: true }, 200);
    }
    catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        return json({ error: msg }, 400);
    }
});
//# sourceMappingURL=index.js.map