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
export declare function getForm(): FormState;
export declare function setStep1(payload: Step1): void;
export declare function setStep2(payload: Step2): void;
export declare function resetForm(): void;
/**
 * Draft helpers
 */
export declare function saveDraft(): void;
export declare function clearDraft(): void;
/**
 * ✅ ResultsPage expects flat draft
 * ✅ This loads from:
 *    - app_form_draft_v1
 *    - app_form_state_v1
 *    - candidate_assessment_form_v1 (legacy)
 * and supports camelCase/snake_case
 */
export declare function loadDraft(): Draft;
//# sourceMappingURL=formState.d.ts.map