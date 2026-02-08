// src/pages/Step1Page.ts
import { getForm, setStep1 } from "../core/formState";
import { isEmail, isPhone, required } from "../core/validators";

const EDUCATION_OPTIONS = [
  "High school",
  "Associate degree",
  "Bachelor's degree",
  "Graduate degree",
] as const;

function escapeHtml(s: string) {
  return (s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function Step1Page() {
  const { step1 } = getForm();
  const v = (x?: string) => (x ?? "");

  const currentEdu = v(step1.education_level);
  const hasValidEdu = EDUCATION_OPTIONS.includes(currentEdu as any);

  return `
    <div class="card">
      <h1 class="h1">Step 1</h1>
      <p class="p">Provide your basic details. Fields marked * are required.</p>

      <div class="grid">
        <div>
          <div class="label">Education level *</div>
          <select id="s1_education">
            <option value="" ${!hasValidEdu ? "selected" : ""} disabled>Select...</option>
            ${EDUCATION_OPTIONS.map((opt) => {
              const selected = opt === currentEdu ? "selected" : "";
              return `<option value="${escapeHtml(opt)}" ${selected}>${escapeHtml(opt)}</option>`;
            }).join("")}
          </select>
        </div>

        <label style="display:flex; gap:10px; align-items:center;">
          <input id="s1_internet" type="checkbox" ${step1.has_internet ? "checked" : ""} style="width:auto; transform: translateY(1px);" />
          <span style="color: var(--muted); font-size: 13px;">Has internet</span>
        </label>

        <label style="display:flex; gap:10px; align-items:center;">
          <input id="s1_certs" type="checkbox" ${step1.has_certifications ? "checked" : ""} style="width:auto; transform: translateY(1px);" />
          <span style="color: var(--muted); font-size: 13px;">Has certifications</span>
        </label>

        <div class="row">
          <div>
            <div class="label">First name *</div>
            <input id="s1_first" value="${escapeHtml(v(step1.first_name))}" placeholder="Ali" />
          </div>
          <div>
            <div class="label">Last name *</div>
            <input id="s1_last" value="${escapeHtml(v(step1.last_name))}" placeholder="Khan" />
          </div>
        </div>

        <div>
          <div class="label">Email *</div>
          <input id="s1_email" value="${escapeHtml(v(step1.email))}" placeholder="ali@test.com" />
        </div>

        <div>
          <div class="label">Phone *</div>
          <input id="s1_phone" value="${escapeHtml(v(step1.phone))}" placeholder="+923001234567" />
        </div>
      </div>

      <div class="actions">
        <button class="btn" id="s1_next">Next → Step 2</button>
      </div>

      <div class="error" id="s1_err" style="display:none;"></div>
    </div>
  `;
}

/** Called by global click handler */
export function handleStep1Next() {
  const education_level =
    (document.getElementById("s1_education") as HTMLSelectElement | null)?.value ?? "";

  const has_internet =
    (document.getElementById("s1_internet") as HTMLInputElement | null)?.checked ?? false;

  const has_certifications =
    (document.getElementById("s1_certs") as HTMLInputElement | null)?.checked ?? false;

  const first_name =
    (document.getElementById("s1_first") as HTMLInputElement | null)?.value ?? "";

  const last_name =
    (document.getElementById("s1_last") as HTMLInputElement | null)?.value ?? "";

  const email =
    (document.getElementById("s1_email") as HTMLInputElement | null)?.value ?? "";

  const phone =
    (document.getElementById("s1_phone") as HTMLInputElement | null)?.value ?? "";

  const errEl = document.getElementById("s1_err") as HTMLDivElement | null;
  const showErr = (msg: string) => {
    if (!errEl) return;
    errEl.style.display = "block";
    errEl.textContent = msg;
  };

  if (
    !required(education_level) ||
    !required(first_name) ||
    !required(last_name) ||
    !required(email) ||
    !required(phone)
  ) {
    showErr("Please fill all required fields.");
    return;
  }

  if (!EDUCATION_OPTIONS.includes(education_level as any)) {
    showErr("Please select a valid education level.");
    return;
  }

  if (!isEmail(email.trim().toLowerCase())) {
    showErr("Please enter a valid email.");
    return;
  }

  if (!isPhone(phone)) {
    showErr("Please enter a valid phone number (min 10 digits).");
    return;
  }

  setStep1({
    education_level: education_level.trim(),
    has_internet,
    has_certifications,
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
  });

  location.hash = "#/step-2";
}
