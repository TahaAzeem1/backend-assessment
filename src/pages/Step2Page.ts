// src/pages/Step2Page.ts
import { getForm, setStep2 } from "../core/formState";
import { ALLOWED_STATES, isEmail, isPhone, required } from "../core/validators";

export function Step2Page() {
  const { step2 } = getForm();
  const v = (x?: string) => (x ?? "");

  return `
    <div class="card">
      <h1 class="h1">Step 2</h1>
      <p class="p">Enter your details. All fields are required.</p>

      <div class="grid">
        <div class="row">
          <div>
            <div class="label">Address</div>
            <input id="s2_address" value="${escapeHtml(v(step2.address))}" placeholder="Street address" />
          </div>
          <div>
            <div class="label">City</div>
            <input id="s2_city" value="${escapeHtml(v(step2.city))}" placeholder="Lahore" />
          </div>
        </div>

        <div class="row">
          <div>
            <div class="label">State</div>
            <select id="s2_state">
              <option value="">Select…</option>
              ${ALLOWED_STATES.map(
                (s) => `<option value="${s}" ${step2.state === s ? "selected" : ""}>${s}</option>`
              ).join("")}
            </select>
          </div>
          <div>
            <div class="label">Agree</div>
            <label style="display:flex; gap:10px; align-items:center; margin-top:6px;">
              <input id="s2_agree" type="checkbox" ${step2.agreed ? "checked" : ""} style="width:auto; transform: translateY(1px);" />
              <span style="color: var(--muted); font-size: 13px;">I agree to the terms and conditions.</span>
            </label>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="btn secondary" id="s2_back">← Back</button>
        <button class="btn" id="s2_next">Next → Results</button>
      </div>

      <div class="error" id="s2_err" style="display:none;"></div>
    </div>
  `;
}

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/** Called by global click handler */
export function handleStep2Next() {
  const address = (document.getElementById("s2_address") as HTMLInputElement | null)?.value ?? "";
  const city = (document.getElementById("s2_city") as HTMLInputElement | null)?.value ?? "";
  const state = (document.getElementById("s2_state") as HTMLSelectElement | null)?.value ?? "";
  const agreed = (document.getElementById("s2_agree") as HTMLInputElement | null)?.checked ?? false;

  const errEl = document.getElementById("s2_err") as HTMLDivElement | null;
  const showErr = (msg: string) => {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent = msg;
  };

  if (!required(address) || !required(city) || !required(state)) {
    showErr("All fields are required.");
    return;
  }

  if (!ALLOWED_STATES.includes(state as any)) {
    showErr("Please select a valid state from the list.");
    return;
  }

  if (!agreed) {
    showErr("You must agree to the terms and conditions.");
    return;
  }

  setStep2({
    address: address.trim(),
    city: city.trim(),
    state: state.trim(),
    agreed,
  });

  location.hash = "#/results";
}
