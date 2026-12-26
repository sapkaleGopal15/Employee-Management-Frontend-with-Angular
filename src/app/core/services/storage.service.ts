import { Injectable } from '@angular/core';
import { LEGACY_ORGANIZATION_ID, readStoredSession } from '../utils/organization-session';

const BUSINESS_KEYS = ['employees', 'departments', 'designations'] as const;
type BusinessKey = typeof BUSINESS_KEYS[number];

function isBusinessKey(key: string): key is BusinessKey {
  return (BUSINESS_KEYS as readonly string[]).includes(key);
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly prefix = 'ems_';

  // Existing data services hold BehaviorSubjects in memory. Bind them to the
  // first authenticated organization's scope for this page load.
  private boundOrganizationId: string | null = null;

  private getOrganizationId(): string {
    const session = readStoredSession();
    if (!session) throw new Error('Your session has expired. Please sign in again.');
    if (this.boundOrganizationId !== null &&
        this.boundOrganizationId !== session.organizationId) {
      throw new Error('The active organization changed. Refresh the page before continuing.');
    }
    this.boundOrganizationId = session.organizationId;
    return session.organizationId;
  }

  private migrateLegacyData(organizationId: string): void {
    if (organizationId !== LEGACY_ORGANIZATION_ID) return;

    const marker = this.prefix + organizationId + '_migration_complete';
    if (localStorage.getItem(marker) === 'true') return;

    // Validate all original arrays before copying. Keep the original keys as
    // a rollback backup; the marker prevents reset from importing them again.
    const pending: { key: string; value: string }[] = [];
    for (const key of BUSINESS_KEYS) {
      const destination = this.prefix + organizationId + '_' + key;
      const original = localStorage.getItem(this.prefix + key);
      if (localStorage.getItem(destination) !== null || original === null) continue;
      let parsed: unknown;
      try { parsed = JSON.parse(original); }
      catch { throw new Error('The original ' + key + ' data is invalid. Back it up before continuing.'); }
      if (!Array.isArray(parsed)) throw new Error('The original ' + key + ' data must be an array.');
      pending.push({ key: destination, value: original });
    }
    for (const item of pending) localStorage.setItem(item.key, item.value);

    
    localStorage.setItem(marker, 'true');
  }

  // Called after checking credentials, before opening any business screen.
  prepareOrganization(organizationId: string): void {
    try { this.migrateLegacyData(organizationId); }
    catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        throw new Error('Not enough browser storage to copy the original records. Export or back up the original data before continuing.');
      }
      throw error;
    }
  }

  private getKey(key: string): string {
    if (!isBusinessKey(key)) return this.prefix + key;
    const organizationId = this.getOrganizationId();
    this.migrateLegacyData(organizationId);
    return this.prefix + organizationId + '_' + key;
  }

  setItem<T>(key: string, value: T): void {
    localStorage.setItem(this.getKey(key), JSON.stringify(value));
  }

  getItem<T>(key: string): T | null {
    const raw = localStorage.getItem(this.getKey(key));
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      throw new Error('Saved data for "' + key + '" is invalid. No data was overwritten.');
    }
  }

  removeItem(key: string): void {
    localStorage.removeItem(this.getKey(key));
  }

  hasItem(key: string): boolean {
    return localStorage.getItem(this.getKey(key)) !== null;
  }

  initializeData<T>(key: string, defaultData: T): T {
    const savedData = this.getItem<T>(key);
    if (savedData !== null) {
      if (isBusinessKey(key) && !Array.isArray(savedData)) {
        throw new Error('Saved ' + key + ' data must be an array.');
      }
      return savedData;
    }
    let initialData = structuredClone(defaultData);
    if (isBusinessKey(key) && this.getOrganizationId() !== LEGACY_ORGANIZATION_ID) {
      // New organizations have independent, empty data collections.
      if (!Array.isArray(defaultData)) throw new Error('Business data must be an array.');
      initialData = [] as unknown as T;
    }
    this.setItem(key, initialData);
    return initialData;
  }

  // Clear only the active organization's business data, not accounts or
  // sessions. The UI must reload afterwards to reinitialize the services.
  clearApplicationData(): void {
    for (const key of BUSINESS_KEYS) this.removeItem(key);
  }
}
