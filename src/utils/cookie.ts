export const COOKIE_NAME = "ai_agent_login";

export function setCookie(name: string, value: string, days: number) {
  const maxAge = Math.max(0, Math.floor(days * 86400));
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie ? document.cookie.split("; ") : [];
  for (const item of cookies) {
    const eqIndex = item.indexOf("=");
    const k = eqIndex >= 0 ? item.slice(0, eqIndex) : item;
    const v = eqIndex >= 0 ? item.slice(eqIndex + 1) : "";
    if (k === name) return decodeURIComponent(v);
  }
  return null;
}

export function deleteCookie(name: string) {
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export interface LoginPayload {
  user: string;
  ts: number;
}

export function getLoginPayload(): LoginPayload | null {
  const raw = getCookie(COOKIE_NAME);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
