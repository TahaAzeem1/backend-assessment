import type { AppFormData } from "./types";

const KEY = "candidate_assessment_form_v1";

const EMPTY: AppFormData = { step1: {}, step2: {}, offers: { selectedOfferIds: [] } };

export function loadForm(): AppFormData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    const parsed = JSON.parse(raw) as AppFormData;
    return {
      step1: parsed?.step1 ?? {},
      step2: parsed?.step2 ?? {},
      offers: parsed?.offers ?? { selectedOfferIds: [] },
    };
  } catch {
    return structuredClone(EMPTY);
  }
}

export function saveForm(data: AppFormData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function clearForm() {
  localStorage.removeItem(KEY);
}
