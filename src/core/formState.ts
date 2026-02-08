// src/core/formState.ts

export type Step1 = {
  education_level: string;
  has_internet: boolean;
  has_certifications: boolean;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
};

export type Step2 = {
  address: string;
  city: string;
  state: string;
  agreed: boolean;
};

export type Draft = Step1 & {
  address: string;
  city: string;
  state: string;
  agree: boolean;
};

export type FormState = {
  step1: Partial<Step1>;
  step2: Partial<Step2>;
};

// ✅ NEW/OLD keys (project me dono exist kar rahe)
const KEY_V1 = "app_form_state_v1";
const DRAFT_KEY_V1 = "app_form_draft_v1";
const LEGACY_KEY = "candidate_assessment_form_v1";

const defaultState: FormState = { step1: {}, step2: {} };

let state: FormState = loadState();

function safeParse(raw: string | null) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function pick<T = any>(obj: any, keys: string[], fallback: T): T {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k] as T;
  }
  return fallback;
}

function normBool(v: any) {
  return v === true || v === "true" || v === 1 || v === "1";
}

function loadState(): FormState {
  // 1) try new state key
  const v1 = safeParse(localStorage.getItem(KEY_V1));
  if (v1?.step1 || v1?.step2) {
    return {
      step1: v1?.step1 ?? {},
      step2: v1?.step2 ?? {},
    };
  }

  // 2) try legacy key (storage.ts format)
  const legacy = safeParse(localStorage.getItem(LEGACY_KEY));
  if (legacy?.step1 || legacy?.step2) {
    // legacy can have camelCase OR snake_case
    const s1 = legacy.step1 ?? {};
    const s2 = legacy.step2 ?? {};

    return {
      step1: {
        education_level: pick(s1, ["education_level", "educationLevel"], ""),
        has_internet: normBool(pick(s1, ["has_internet", "hasInternet"], false)),
        has_certifications: normBool(pick(s1, ["has_certifications", "hasCertifications"], false)),
        first_name: pick(s1, ["first_name", "firstName"], ""),
        last_name: pick(s1, ["last_name", "lastName"], ""),
        email: pick(s1, ["email"], ""),
        phone: pick(s1, ["phone"], ""),
      },
      step2: {
        address: pick(s2, ["address"], ""),
        city: pick(s2, ["city"], ""),
        state: pick(s2, ["state"], ""),
        agreed: normBool(pick(s2, ["agreed", "agree"], false)),
      },
    };
  }

  return structuredClone(defaultState);
}

function saveState() {
  try {
    localStorage.setItem(KEY_V1, JSON.stringify(state));
  } catch {}
}

/**
 * ✅ also mirror to legacy key so Results/other pages never lose data
 */
function saveLegacyMirror() {
  try {
    localStorage.setItem(
      LEGACY_KEY,
      JSON.stringify({
        step1: state.step1 ?? {},
        step2: state.step2 ?? {},
        offers: { selectedOfferIds: [] },
      })
    );
  } catch {}
}

export function getForm(): FormState {
  return state;
}

export function setStep1(payload: Step1) {
  state = { ...state, step1: payload };
  saveState();
  saveDraft();
  saveLegacyMirror();
}

export function setStep2(payload: Step2) {
  state = { ...state, step2: payload };
  saveState();
  saveDraft();
  saveLegacyMirror();
}

export function resetForm() {
  state = structuredClone(defaultState);
  saveState();
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {}
}

/**
 * Draft helpers
 */
export function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY_V1, JSON.stringify(state));
  } catch {}
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY_V1);
  } catch {}
}

/**
 * ✅ ResultsPage expects flat draft
 * ✅ This loads from:
 *    - app_form_draft_v1
 *    - app_form_state_v1
 *    - candidate_assessment_form_v1 (legacy)
 * and supports camelCase/snake_case
 */
export function loadDraft(): Draft {
  // Prefer draft key
  const draftV1 = safeParse(localStorage.getItem(DRAFT_KEY_V1));
  if (draftV1?.step1 || draftV1?.step2) {
    const s1 = draftV1.step1 ?? {};
    const s2 = draftV1.step2 ?? {};
    return {
      education_level: pick(s1, ["education_level", "educationLevel"], ""),
      has_internet: normBool(pick(s1, ["has_internet", "hasInternet"], false)),
      has_certifications: normBool(pick(s1, ["has_certifications", "hasCertifications"], false)),
      first_name: pick(s1, ["first_name", "firstName"], ""),
      last_name: pick(s1, ["last_name", "lastName"], ""),
      email: pick(s1, ["email"], ""),
      phone: pick(s1, ["phone"], ""),

      address: pick(s2, ["address"], ""),
      city: pick(s2, ["city"], ""),
      state: pick(s2, ["state"], ""),
      agree: normBool(pick(s2, ["agreed", "agree"], false)),
    };
  }

  // Fallback state key
  const stateV1 = safeParse(localStorage.getItem(KEY_V1));
  if (stateV1?.step1 || stateV1?.step2) {
    const s1 = stateV1.step1 ?? {};
    const s2 = stateV1.step2 ?? {};
    return {
      education_level: pick(s1, ["education_level", "educationLevel"], ""),
      has_internet: normBool(pick(s1, ["has_internet", "hasInternet"], false)),
      has_certifications: normBool(pick(s1, ["has_certifications", "hasCertifications"], false)),
      first_name: pick(s1, ["first_name", "firstName"], ""),
      last_name: pick(s1, ["last_name", "lastName"], ""),
      email: pick(s1, ["email"], ""),
      phone: pick(s1, ["phone"], ""),

      address: pick(s2, ["address"], ""),
      city: pick(s2, ["city"], ""),
      state: pick(s2, ["state"], ""),
      agree: normBool(pick(s2, ["agreed", "agree"], false)),
    };
  }

  // Legacy key
  const legacy = safeParse(localStorage.getItem(LEGACY_KEY));
  if (legacy?.step1 || legacy?.step2) {
    const s1 = legacy.step1 ?? {};
    const s2 = legacy.step2 ?? {};
    return {
      education_level: pick(s1, ["education_level", "educationLevel"], ""),
      has_internet: normBool(pick(s1, ["has_internet", "hasInternet"], false)),
      has_certifications: normBool(pick(s1, ["has_certifications", "hasCertifications"], false)),
      first_name: pick(s1, ["first_name", "firstName"], ""),
      last_name: pick(s1, ["last_name", "lastName"], ""),
      email: pick(s1, ["email"], ""),
      phone: pick(s1, ["phone"], ""),

      address: pick(s2, ["address"], ""),
      city: pick(s2, ["city"], ""),
      state: pick(s2, ["state"], ""),
      agree: normBool(pick(s2, ["agreed", "agree"], false)),
    };
  }

  // Last fallback: current in-memory state
  const s1 = state.step1 ?? {};
  const s2 = state.step2 ?? {};
  return {
    education_level: pick(s1, ["education_level", "educationLevel"], ""),
    has_internet: normBool(pick(s1, ["has_internet", "hasInternet"], false)),
    has_certifications: normBool(pick(s1, ["has_certifications", "hasCertifications"], false)),
    first_name: pick(s1, ["first_name", "firstName"], ""),
    last_name: pick(s1, ["last_name", "lastName"], ""),
    email: pick(s1, ["email"], ""),
    phone: pick(s1, ["phone"], ""),

    address: pick(s2, ["address"], ""),
    city: pick(s2, ["city"], ""),
    state: pick(s2, ["state"], ""),
    agree: normBool(pick(s2, ["agreed", "agree"], false)),
  };
}
