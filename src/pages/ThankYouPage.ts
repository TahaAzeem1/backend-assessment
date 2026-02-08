// src/pages/ThankYouPage.ts
import { resetForm, clearDraft, saveDraft } from "../core/formState";

type UserRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  education: string;
  internet_access: boolean;
  certifications: boolean;
  address: string;
  city: string;
  state_code?: string; // ✅ actual column in schema
  state?: string;      // ✅ if you accidentally added state column
  agreed: boolean;
};

type OfferRow = {
  id: string;
  title: string;
  description: string;
  restricted_state_code: string | null;
};

const LAST_USER_ID_KEY = "ca_last_user_id_v1";
const SELECTED_OFFER_IDS_KEY = "ca_selected_offer_ids_v1";

function escapeHtml(s: string) {
  return (s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSupabaseUrl() {
  const env = (import.meta as any).env || {};
  return env.VITE_SUPABASE_URL || "http://127.0.0.1:54321";
}

function getAnonKey() {
  const env = (import.meta as any).env || {};
  return (
    env.VITE_SUPABASE_ANON_KEY ||
    env.VITE_ANON_KEY ||
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_KEY ||
    ""
  );
}

function authHeaders() {
  const key = getAnonKey();
  const h: Record<string, string> = {};
  if (key) {
    h["apikey"] = key;
    h["Authorization"] = `Bearer ${key}`;
  }
  return h;
}

export function ThankYouPage() {
  return `
    <div class="card">
      <h1 class="h1">Thank You</h1>
      <p class="p">Your submission has been received.</p>

      <div id="ty_loading" class="p" style="margin-top:10px;">Loading summary...</div>
      <div id="ty_err" class="error" style="display:none; margin-top:10px;"></div>
      <div id="ty_summary" style="display:none; margin-top:14px;"></div>

      <div class="actions" style="margin-top:16px;">
        <button class="btn" id="t_start_over" type="button">Start Over</button>
      </div>
    </div>
  `;
}

export async function initThankYouPage() {
  const loadingEl = document.getElementById("ty_loading");
  const errEl = document.getElementById("ty_err");
  const summaryEl = document.getElementById("ty_summary");

  const showErr = (msg: string) => {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent = msg;
  };

  try {
    const userId = localStorage.getItem(LAST_USER_ID_KEY) || "";
    if (!userId) {
      if (loadingEl) loadingEl.style.display = "none";
      showErr("Missing user id. Please go back and submit again.");
      return;
    }

    if (!getAnonKey()) {
      if (loadingEl) loadingEl.style.display = "none";
      showErr("Missing Supabase anon key. Set VITE_SUPABASE_ANON_KEY in root .env and restart dev server.");
      return;
    }

    const supabaseUrl = getSupabaseUrl();

    const uRes = await fetch(
      `${supabaseUrl}/rest/v1/users?id=eq.${encodeURIComponent(userId)}&select=*`,
      { headers: authHeaders() }
    );

    if (!uRes.ok) {
      const t = await uRes.text().catch(() => "");
      showErr(`Failed to load user. ${t || ""}`.trim());
      return;
    }

    const uJson = (await uRes.json()) as UserRow[];
    const user = uJson?.[0];
    if (!user) {
      showErr("User not found.");
      return;
    }

    const stateCode = (user.state_code || user.state || "").toUpperCase();

    let offers: OfferRow[] = [];
    const jRes = await fetch(
      `${supabaseUrl}/rest/v1/user_offers?user_id=eq.${encodeURIComponent(
        userId
      )}&select=offer_id,offers(id,title,description,restricted_state_code)`,
      { headers: authHeaders() }
    );

    if (jRes.ok) {
      const j = await jRes.json();
      offers = (Array.isArray(j) ? j : []).map((r: any) => r?.offers).filter(Boolean);
    } else {
      // fallback using local storage if join fails
      const raw = localStorage.getItem(SELECTED_OFFER_IDS_KEY);
      const ids = raw ? (JSON.parse(raw) as string[]) : [];
      if (Array.isArray(ids) && ids.length) {
        const filter = ids.map((id) => `id.eq.${encodeURIComponent(id)}`).join(",");
        const oRes = await fetch(
          `${supabaseUrl}/rest/v1/offers?select=id,title,description,restricted_state_code&or=(${filter})`,
          { headers: authHeaders() }
        );
        if (oRes.ok) offers = (await oRes.json()) as OfferRow[];
      }
    }

    if (loadingEl) loadingEl.style.display = "none";
    if (!summaryEl) return;

    summaryEl.style.display = "block";
    summaryEl.innerHTML = `
      <div class="card" style="padding:14px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08);">
        <div style="font-weight:800; margin-bottom:10px;">Your Details</div>

        <div class="grid" style="grid-template-columns:1fr 1fr;">
          <div><div class="label">Name</div><div>${escapeHtml(user.first_name)} ${escapeHtml(user.last_name)}</div></div>
          <div><div class="label">Education</div><div>${escapeHtml(user.education)}</div></div>
          <div><div class="label">Email</div><div>${escapeHtml(user.email)}</div></div>
          <div><div class="label">Phone</div><div>${escapeHtml(user.phone)}</div></div>
          <div><div class="label">Internet</div><div>${user.internet_access ? "Yes" : "No"}</div></div>
          <div><div class="label">Certifications</div><div>${user.certifications ? "Yes" : "No"}</div></div>
          <div><div class="label">Address</div><div>${escapeHtml(user.address)}</div></div>
          <div><div class="label">City/State</div><div>${escapeHtml(user.city)} / ${escapeHtml(stateCode)}</div></div>
        </div>

        <div style="margin-top:14px; font-weight:800;">Selected Offers</div>
        <div style="margin-top:10px;">
          ${
            offers.length
              ? offers
                  .map(
                    (o) => `
                      <div style="padding:10px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); margin-bottom:10px;">
                        <div style="font-weight:700;">${escapeHtml(o.title)}</div>
                        <div class="p" style="margin-top:4px;">${escapeHtml(o.description)}</div>
                      </div>
                    `
                  )
                  .join("")
              : `<div class="p">No offers found.</div>`
          }
        </div>
      </div>
    `;
  } catch (e) {
    if (loadingEl) loadingEl.style.display = "none";
    showErr(e instanceof Error ? e.message : "Network error while loading summary.");
  }
}

export function handleStartOver() {
  try {
    resetForm();
    clearDraft();
    saveDraft();
  } catch {
    try {
      localStorage.removeItem("app_form_state_v1");
      localStorage.removeItem("app_form_draft_v1");
    } catch {}
  }

  try {
    localStorage.removeItem(LAST_USER_ID_KEY);
    localStorage.removeItem(SELECTED_OFFER_IDS_KEY);
  } catch {}

  location.hash = "#/step-1";
}
