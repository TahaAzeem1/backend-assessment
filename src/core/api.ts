// src/core/api.ts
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
  state: string; // e.g. "TX"
  agree: boolean;
};

export type RegisterOk = { ok: true; userId: string };
export type RegisterErr = { ok: false; error: string };

const DEFAULT_FN_URL = "http://127.0.0.1:54321/functions/v1/api";

function getAnonKey() {
  // Prefer env var; fallback empty string (error will be explicit)
  return (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ?? "";
}

function getFnUrl() {
  // optional override if you set VITE_FUNCTION_URL
  return (import.meta as any).env?.VITE_FUNCTION_URL ?? DEFAULT_FN_URL;
}

export async function registerUser(payload: RegisterBody): Promise<RegisterOk | RegisterErr> {
  const anonKey = getAnonKey();
  const url = getFnUrl();

  if (!anonKey) {
    return { ok: false, error: "Missing VITE_SUPABASE_ANON_KEY in frontend env." };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${anonKey}`,
        "apikey": anonKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { ok: false, error: data?.error || `Request failed (${res.status})` };
    }

    // your edge function returns { ok:true, userId: "..." }
    if (data?.ok && data?.userId) return { ok: true, userId: data.userId };
    return { ok: false, error: data?.error || "Unexpected response from server." };
  } catch (e: any) {
    return { ok: false, error: e?.message || "Network error." };
  }
}
