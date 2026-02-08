"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// supabase/functions/api/index.ts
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
function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function isPhone(v) {
    const cleaned = v.replace(/[^\d+]/g, "");
    return cleaned.length >= 10 && cleaned.length <= 16;
}
function reqString(v, field) {
    if (typeof v !== "string" || v.trim().length === 0) {
        throw new Error(`Missing/invalid field: ${field}`);
    }
    return v.trim();
}
function reqBool(v, field) {
    if (typeof v !== "boolean")
        throw new Error(`Missing/invalid field: ${field}`);
    return v;
}
const ALLOWED_STATES = new Set([
    "AL",
    "KY",
    "MA",
    "MN",
    "NJ",
    "NV",
    "OR",
    "SC",
    "TX",
    "WA",
]);
// ✅ PDF requirement: fixed education options only
const ALLOWED_EDUCATION = new Set([
    "High school",
    "Associate degree",
    "Bachelor's degree",
    "Graduate degree",
]);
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
        const education_level = reqString(body.education_level, "education_level");
        const has_internet = reqBool(body.has_internet, "has_internet");
        const has_certifications = reqBool(body.has_certifications, "has_certifications");
        const first_name = reqString(body.first_name, "first_name");
        const last_name = reqString(body.last_name, "last_name");
        const email = reqString(body.email, "email").toLowerCase();
        const phone = reqString(body.phone, "phone");
        const address = reqString(body.address, "address");
        const city = reqString(body.city, "city");
        const state = reqString(body.state, "state").toUpperCase();
        const agree = reqBool(body.agree, "agree");
        // ✅ validations
        if (!ALLOWED_EDUCATION.has(education_level)) {
            return json({ error: "Invalid education_level" }, 400);
        }
        if (!isEmail(email))
            return json({ error: "Invalid email" }, 400);
        if (!isPhone(phone))
            return json({ error: "Invalid phone" }, 400);
        if (!ALLOWED_STATES.has(state))
            return json({ error: "Invalid state" }, 400);
        if (!agree)
            return json({ error: "Agreement required" }, 400);
        const { data: st, error: stErr } = await sb
            .from("states")
            .select("code")
            .eq("code", state)
            .maybeSingle();
        if (stErr)
            return json({ error: stErr.message }, 500);
        if (!st)
            return json({ error: "State not found in DB" }, 400);
        const { data: userRow, error: uErr } = await sb
            .from("users")
            .insert({
            education: education_level,
            internet_access: has_internet,
            certifications: has_certifications,
            first_name,
            last_name,
            email,
            phone,
            address,
            city,
            state_code: st.code, // ✅ correct
            state: st.code,
            agreed: agree, // ✅ users.agreed is NOT NULL
        })
            .select("id")
            .single();
        if (uErr)
            return json({ error: uErr.message }, 500);
        return json({ ok: true, userId: userRow.id }, 200);
    }
    catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        return json({ error: msg }, 400);
    }
});
//# sourceMappingURL=index.js.map