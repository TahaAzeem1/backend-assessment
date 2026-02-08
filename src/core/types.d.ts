export type EducationLevel = "High school" | "Some college" | "Associate" | "Bachelor+";
export type YesNo = "yes" | "no";
export type Step1Data = {
    education?: EducationLevel;
    internetAccess?: YesNo;
    certifications?: YesNo;
};
export type Step2Data = {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    agreed?: boolean;
};
export type OffersData = {
    selectedOfferIds: string[];
};
export type AppFormData = {
    step1: Step1Data;
    step2: Step2Data;
    offers?: OffersData;
};
//# sourceMappingURL=types.d.ts.map