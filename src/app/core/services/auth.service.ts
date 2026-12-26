import { Injectable, inject, DestroyRef } from '@angular/core';
import { Location } from '@angular/common';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { AuthSession, LoginRequest, LoginResponse, User } from '../../shared/models/user.model';
import { Organization } from '../../shared/models/organization.model';
import { StorageService } from './storage.service';
import { OrganizationService } from './organization.service';
import { AUTH_SESSION_KEY, clearStoredSession, readStoredSession, storeSession } from '../utils/organization-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly organizations = inject(OrganizationService);
  private readonly storage = inject(StorageService);
  private readonly location = inject(Location);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(this.restoreSession());

  readonly currentUser$: Observable<User | null> = this.sessionSubject.asObservable().pipe(
    map(session => session?.user ?? null)
  );
  readonly isLoggedIn$: Observable<boolean> = this.sessionSubject.asObservable().pipe(
    map(session => !!session && session.expiresAt > Date.now())
  );

  constructor() {
    // Remembered sessions are shared by tabs. Reload if another tab changes
    // that session; independent temporary tab sessions remain untouched.
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage ||
          (event.key !== AUTH_SESSION_KEY && event.key !== null) ||
          sessionStorage.getItem(AUTH_SESSION_KEY) !== null) return;
      const oldSession = this.sessionSubject.getValue();
      // Public login/registration pages have no in-memory business data.
      if (!oldSession) return;
      const nextSession = readStoredSession();
      if (oldSession.organizationId !== nextSession?.organizationId ||
          oldSession.loginAt !== nextSession?.loginAt) window.location.reload();
    };
    window.addEventListener('storage', onStorage);
    this.destroyRef.onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  private createUser(organization: Organization): User {
    return {
      id: 1, name: organization.administratorName, email: organization.administratorEmail, role: 'ADMIN',
      organizationId: organization.id, organizationName: organization.name
    };
  }

  private restoreSession(): AuthSession | null {
    try {
      const session = readStoredSession();
      if (!session) return null;
      const organization = this.organizations.getById(session.organizationId);
      return organization ? { ...session, user: this.createUser(organization) } : null;
    } catch (error) {
      console.error('Unable to restore demo session.', error);
      return null;
    }
  }

  async login(request: LoginRequest): Promise<LoginResponse> {
    const organization = await this.organizations.authenticate(request.organizationId, request.password);
    if (!organization) return { success: false, message: 'Invalid organization ID or password.' };
    const user = this.createUser(organization);
    const loginAt = Date.now();
    const session: AuthSession = {
      user, organizationId: organization.id, loginAt,
      expiresAt: loginAt + (request.rememberMe ? 7 * 24 : 8) * 60 * 60 * 1000
    };
    this.storage.prepareOrganization(organization.id);
    storeSession(session, request.rememberMe);
    this.sessionSubject.next(session);
    return { success: true, message: 'Login successful.', user };
  }

  isAuthenticated(): boolean {
    const session = this.sessionSubject.getValue();
    try {
      const stored = readStoredSession();
      if (session && stored && stored.organizationId === session.organizationId &&
          stored.loginAt === session.loginAt && session.expiresAt > Date.now()) return true;
    } catch { /* Invalid or unavailable storage. */ }
    if (session) this.sessionSubject.next(null);
    return false;
  }

  getCurrentUser(): User | null {
    if (!this.isAuthenticated()) return null;
    return structuredClone(this.sessionSubject.getValue()!.user);
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'ADMIN';
  }

  // Full-page navigation intentionally resets the existing root-level data
  // services so their BehaviorSubjects cannot retain the previous organization.
  enterWorkspace(returnUrl?: string | null): void {
    const allowed = /^\/(dashboard|employees(?:\/add|\/edit\/\d+|\/view\/\d+)?|departments|designations)(?:\?[A-Za-z0-9%._=&+\-]*)?$/;
    const target = returnUrl && allowed.test(returnUrl) ? returnUrl : '/dashboard';
    window.location.replace(this.location.prepareExternalUrl(target));
  }

  logout(): void {
    clearStoredSession();
    this.sessionSubject.next(null);
    window.location.replace(this.location.prepareExternalUrl('/login'));
  }
}
