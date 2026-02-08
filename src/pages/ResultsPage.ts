// src/pages/ResultsPage.ts
import { loadDraft } from "../core/formState";

type DbOffer = {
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

function loadSelectedOfferIds(): string[] {
  try {
    const raw = localStorage.getItem(SELECTED_OFFER_IDS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function saveSelectedOfferIds(ids: string[]) {
  try {
    localStorage.setItem(SELECTED_OFFER_IDS_KEY, JSON.stringify([...new Set(ids)]));
  } catch {}
}

export function ResultsPage() {
  const d = loadDraft();

  return `
    <div class="card">
      <h1 class="h1">Results</h1>
      <p class="p">Review your information and select at least 1 offer.</p>

      <div class="grid">
        <div><div class="label">Education level</div><div>${escapeHtml(d.education_level || "")}</div></div>
        <div><div class="label">Has internet</div><div>${d.has_internet ? "Yes" : "No"}</div></div>
        <div><div class="label">Has certifications</div><div>${d.has_certifications ? "Yes" : "No"}</div></div>

        <div class="row">
          <div><div class="label">First name</div><div>${escapeHtml(d.first_name || "")}</div></div>
          <div><div class="label">Last name</div><div>${escapeHtml(d.last_name || "")}</div></div>
        </div>

        <div><div class="label">Email</div><div>${escapeHtml(d.email || "")}</div></div>
        <div><div class="label">Phone</div><div>${escapeHtml(d.phone || "")}</div></div>

        <div><div class="label">Address</div><div>${escapeHtml(d.address || "")}</div></div>
        <div class="row">
          <div><div class="label">City</div><div>${escapeHtml(d.city || "")}</div></div>
          <div><div class="label">State</div><div>${escapeHtml((d.state || "").toUpperCase())}</div></div>
        </div>

        <div><div class="label">Agreed</div><div>${d.agree ? "Yes" : "No"}</div></div>
      </div>

      <div style="margin-top:18px;">
        <div class="label" style="margin-bottom:8px;">Available Offers</div>

        <div id="offers_box" class="card" style="padding:14px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08);">
          <div id="offers_loading" class="p">Loading offers...</div>
          <div id="offers_list" style="display:none;"></div>
          <div id="offers_empty" class="p" style="display:none;">No offers available for your state.</div>
        </div>

        <div class="error" id="offers_err" style="display:none; margin-top:10px;"></div>
      </div>

      <div class="actions" style="margin-top:16px;">
        <button class="btn secondary" id="r_back">← Back</button>
        <button class="btn" id="r_submit">Submit</button>
      </div>

      <div class="error" id="r_err" style="display:none;"></div>
    </div>
  `;
}

export async function initResultsPage() {
  const d = loadDraft();
  const userState = (d.state || "").toUpperCase().trim();

  const loadingEl = document.getElementById("offers_loading");
  const listEl = document.getElementById("offers_list");
  const emptyEl = document.getElementById("offers_empty");
  const errEl = document.getElementById("offers_err");

  const showErr = (msg: string) => {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent = msg;
  };

  try {
    if (!userState) {
      if (loadingEl) loadingEl.textContent = "Please go back and select a state.";
      return;
    }

    if (!getAnonKey()) {
      if (loadingEl) loadingEl.style.display = "none";
      showErr("Missing Supabase anon key. Set VITE_SUPABASE_ANON_KEY in root .env and restart dev server.");
      return;
    }

    const supabaseUrl = getSupabaseUrl();

    const res = await fetch(
      `${supabaseUrl}/rest/v1/offers?select=id,title,description,restricted_state_code`,
      { headers: authHeaders() }
    );

    if (!res.ok) {
      const t = await res.text().catch(() => "");
      showErr(`Failed to load offers. ${t || ""}`.trim());
      return;
    }

    const allOffers = (await res.json()) as DbOffer[];

    const visible = allOffers.filter((o) => {
      const r = (o.restricted_state_code || "").toUpperCase();
      return !r || r === userState;
    });

    if (loadingEl) loadingEl.style.display = "none";
    if (!listEl || !emptyEl) return;

    if (visible.length === 0) {
      emptyEl.style.display = "block";
      listEl.style.display = "none";
      return;
    }

    const selected = new Set(loadSelectedOfferIds());

    listEl.innerHTML = visible
      .map((o) => {
        const checked = selected.has(o.id) ? "checked" : "";
        return `
          <label style="display:flex; gap:10px; align-items:flex-start; padding:10px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); margin-bottom:10px;">
            <input type="checkbox" data-offer-id="${escapeHtml(o.id)}" ${checked} />
            <div>
              <div style="font-weight:700;">${escapeHtml(o.title)}</div>
              <div class="p" style="margin-top:4px;">${escapeHtml(o.description)}</div>
            </div>
          </label>
        `;
      })
      .join("");

    listEl.style.display = "block";
    emptyEl.style.display = "none";

    listEl.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-offer-id]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-offer-id") || "";
        const current = new Set(loadSelectedOfferIds());
        if (cb.checked) current.add(id);
        else current.delete(id);
        saveSelectedOfferIds([...current]);
      });
    });
  } catch (e) {
    showErr(e instanceof Error ? e.message : "Network error while loading offers.");
  }
}

/** app.ts click handler */
export function handleResultsBack() {
  location.hash = "#/step-2";
}

/** app.ts click handler */
export async function handleResultsSubmit() {
  const d = loadDraft();
  const errEl = document.getElementById("r_err") as HTMLDivElement | null;

  const showErr = (msg: string) => {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent = msg;
  };

  try {
    const selectedOfferIds = loadSelectedOfferIds();
    if (selectedOfferIds.length < 1) {
      showErr("Please select at least 1 offer.");
      return;
    }

    if (!getAnonKey()) {
      showErr("Missing Supabase anon key. Set VITE_SUPABASE_ANON_KEY in root .env and restart dev server.");
      return;
    }

    // 1) create user via edge function
    const res = await fetch("http://127.0.0.1:54321/functions/v1/api", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({
        education_level: d.education_level,
        has_internet: d.has_internet,
        has_certifications: d.has_certifications,
        first_name: d.first_name,
        last_name: d.last_name,
        email: d.email,
        phone: d.phone,
        address: d.address,
        city: d.city,
        state: (d.state || "").toUpperCase(),
        agree: d.agree,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      showErr(json?.error || "Submission failed.");
      return;
    }

    const userId =
      String(
        json?.userId ||
          json?.user_id ||
          json?.id ||
          json?.data?.userId ||
          json?.data?.id ||
          ""
      ) || "";

    if (!userId) {
      showErr("Submission failed: server did not return userId.");
      return;
    }

    localStorage.setItem(LAST_USER_ID_KEY, userId);

    // 2) save offers via 2nd edge function (PDF compliant)
    const oRes = await fetch("http://127.0.0.1:54321/functions/v1/submit-offers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({
        user_id: userId,
        offer_ids: selectedOfferIds,
      }),
    });

    const oJson = await oRes.json().catch(() => ({}));
    if (!oRes.ok) {
      showErr(oJson?.error || "Saved user, but failed to save offers.");
      return;
    }

    location.hash = "#/thank-you";
  } catch (e) {
    showErr(e instanceof Error ? e.message : "Network error");
  }
}
