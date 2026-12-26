import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';
import { Organization, OrganizationRegistration } from '../../shared/models/organization.model';
import { LEGACY_ORGANIZATION_ID, isOrganizationId } from '../utils/organization-session';

interface StoredOrganization {
  organization: Organization;
  salt: string;
  verifier: string;
}

const ITERATIONS = 600_000;
const DEMO: StoredOrganization = {
  organization: {
    id: LEGACY_ORGANIZATION_ID, name: 'Demo Organization',
    email: 'demo@example.com', phone: '', industry: 'Technology',
    size: '11–50', address: '',
    administratorName: 'Administrator', administratorEmail: 'admin@ems.com',
    createdAt: '2026-12-24T00:00:00.000Z'
  },
  salt: 'cd826f299c64561889858a8e924022ae',
  verifier: '106bc902530fd4cb94e9bdcdd9982742af159417118874b5e4fe6157266e1eea'
};

// Web Crypto is available on localhost and HTTPS. This is a demonstration
// password verifier, not real server-side authentication.
function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  if (!/^[0-9a-f]{32}$/i.test(hex)) throw new Error('Invalid saved credential.');
  return Uint8Array.from(hex.match(/.{2}/g)!, value => parseInt(value, 16));
}

async function deriveVerifier(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Open the application on localhost or HTTPS to use demo password validation.');
  }
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: ITERATIONS }, key, 256
  );
  return toHex(new Uint8Array(bits));
}

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly storage = inject(StorageService);
  private readonly key = 'organizations';

  private getAccounts(): StoredOrganization[] {
    const accounts = this.storage.getItem<StoredOrganization[]>(this.key);
    if (accounts === null) {
      const initial = [structuredClone(DEMO)];
      this.storage.setItem(this.key, initial);
      return initial;
    }
    if (!Array.isArray(accounts)) throw new Error('Organization records are invalid.');
    return accounts;
  }

  getById(id: string): Organization | undefined {
    const normalized = id.trim().toUpperCase();
    const account = this.getAccounts().find(a => a.organization.id === normalized);
    return account ? structuredClone(account.organization) : undefined;
  }

  isEmailRegistered(email: string): boolean {
    return this.getAccounts().some(a => a.organization.email.toLowerCase() === email.trim().toLowerCase());
  }

  async register(request: OrganizationRegistration): Promise<Organization> {
    const name = request.name.trim();
    const email = request.email.trim().toLowerCase();
    const adminName = request.administratorName.trim();
    const adminEmail = request.administratorEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 2 || name.length > 80) throw new Error('Enter an organization name between 2 and 80 characters.');
    if (!emailPattern.test(email) || email.length > 100) throw new Error('Enter a valid organization email.');
    if (!/^\d{10}$/.test(request.phone.trim())) throw new Error('Enter a 10-digit organization phone number.');
    if (!request.industry.trim() || !request.size.trim()) throw new Error('Select industry and organization size.');
    if (request.address.trim().length > 300) throw new Error('Address must be at most 300 characters.');
    if (adminName.length < 2 || adminName.length > 80) throw new Error('Enter a valid administrator name.');
    if (!emailPattern.test(adminEmail) || adminEmail.length > 100) throw new Error('Enter a valid administrator email.');
    if (request.password.length < 8 || request.password.length > 128) throw new Error('Password must contain 8 to 128 characters.');
    if (request.password !== request.confirmPassword) throw new Error('Passwords do not match.');
    if (this.isEmailRegistered(email)) throw new Error('This organization email is already registered.');

    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
    const verifier = await deriveVerifier(request.password, salt);

    // Read again after asynchronous hashing, then recheck duplicates.
    const accounts = this.getAccounts();
    if (accounts.some(a => a.organization.email.toLowerCase() === email)) {
      throw new Error('This organization email is already registered.');
    }
    const next = accounts.reduce((max, account) => {
      const id = account.organization.id;
      return isOrganizationId(id) ? Math.max(max, Number(id.slice(3))) : max;
    }, 1) + 1;
    const organization: Organization = {
      id: 'ORG' + String(next).padStart(3, '0'),
      name, email, phone: request.phone.trim(),
      industry: request.industry.trim(), size: request.size.trim(),
      address: request.address.trim(), administratorName: adminName,
      administratorEmail: adminEmail, createdAt: new Date().toISOString()
    };
    this.storage.setItem(this.key, [...accounts, { organization, salt, verifier }]);
    return structuredClone(organization);
  }

  async authenticate(id: string, password: string): Promise<Organization | null> {
    const normalized = id.trim().toUpperCase();
    const account = this.getAccounts().find(a => a.organization.id === normalized);
    if (!account || password.length < 8 || password.length > 128) return null;
    const verifier = await deriveVerifier(password, account.salt);
    return verifier === account.verifier ? structuredClone(account.organization) : null;
  }
}
