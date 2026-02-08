export type RegisterBody = {
    education_level: string;
    has_internet: boolean;
    has_certifications: boolean;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    agree: boolean;
};
export type RegisterOk = {
    ok: true;
    userId: string;
};
export type RegisterErr = {
    ok: false;
    error: string;
};
export declare function registerUser(payload: RegisterBody): Promise<RegisterOk | RegisterErr>;
//# sourceMappingURL=api.d.ts.map