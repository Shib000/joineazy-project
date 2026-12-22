import { AuthTokenPayload, User } from '../types';

const TOKEN_STORAGE_KEY = 'joineazy_auth_token_v2';

function toBase64Url(obj: object): string {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url<T>(str: string): T | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(padded)));
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Creates a simulated JWT-style token (header.payload.signature) for localStorage session persistence.
 */
export function createSimulatedJWT(user: User): string {
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    iat: nowSec,
    exp: nowSec + 60 * 60 * 24 * 7, // 7 days
  };
  const encodedPayload = toBase64Url(payload);
  const signature = toBase64Url({ sig: `mock-sig-${user.id}` });
  return `${header}.${encodedPayload}.${signature}`;
}

export function saveAuthToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredAuthPayload(): AuthTokenPayload | null {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = fromBase64Url<AuthTokenPayload>(parts[1]);
    if (!payload || !payload.sub || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      clearAuthToken();
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
