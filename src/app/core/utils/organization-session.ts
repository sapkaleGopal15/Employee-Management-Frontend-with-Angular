import { AuthSession } from '../../shared/models/user.model';

export const AUTH_SESSION_KEY = 'ems_auth_session';
export const AUTH_BLOCK_KEY = 'ems_auth_local_blocked';
export const LEGACY_ORGANIZATION_ID = 'ORG001';

export function isOrganizationId(value: unknown): value is string {
  return typeof value === 'string' && /^ORG\d{3,}$/.test(value);
}

// A temporary tab session takes priority over a remembered browser session.
export function readStoredSession(): AuthSession | null {
  const temporary = sessionStorage.getItem(AUTH_SESSION_KEY);
  const raw = temporary ?? (sessionStorage.getItem(AUTH_BLOCK_KEY) === 'true'
    ? null : localStorage.getItem(AUTH_SESSION_KEY));
  if (raw === null) return null;
  try {
    const session = JSON.parse(raw) as AuthSession;
    if (!session || !isOrganizationId(session.organizationId) ||
        session.user?.organizationId !== session.organizationId ||
        session.user?.role !== 'ADMIN' ||
        !Number.isFinite(session.loginAt) || !Number.isFinite(session.expiresAt) ||
        session.expiresAt <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function storeSession(session: AuthSession, rememberMe: boolean): void {
  if (rememberMe) {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_BLOCK_KEY);
  } else {
    // Do not replace a remembered session used by another browser tab.
    sessionStorage.setItem(AUTH_BLOCK_KEY, 'true');
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  }
}

export function clearStoredSession(): void {
  const wasTemporary = sessionStorage.getItem(AUTH_SESSION_KEY) !== null;
  const wasBlocked = sessionStorage.getItem(AUTH_BLOCK_KEY) === 'true';
  if (!wasTemporary && !wasBlocked) localStorage.removeItem(AUTH_SESSION_KEY);
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  // After logging out in this tab, do not accidentally fall back to a different
  // organization's remembered session from another tab.
  sessionStorage.setItem(AUTH_BLOCK_KEY, 'true');
}
