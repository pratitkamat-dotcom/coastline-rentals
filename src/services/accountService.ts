import { isValidIndianMobile, normalizeIndianMobile } from './bookingService';

export interface DemoAccount {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  createdAt: string;
}

interface StoredAccount extends DemoAccount {
  passwordSalt: string;
  passwordHash: string;
}

interface AccountSession {
  userId: string;
}

interface AccountCredentials {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
}

const ACCOUNTS_STORAGE_KEY = 'coastline-rentals.accounts.v1';
const PERSISTENT_SESSION_KEY = 'coastline-rentals.account-session.v1';
const PASSWORD_HASH_ITERATIONS = 120_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStoredAccount(value: unknown): value is StoredAccount {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.fullName === 'string' &&
    typeof value.mobile === 'string' &&
    typeof value.email === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.passwordSalt === 'string' &&
    typeof value.passwordHash === 'string'
  );
}

function readAccounts(): StoredAccount[] {
  const stored = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
  if (!stored) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Saved account data is invalid. Clear the Coastline Rentals account data and try again.');
  }

  if (!Array.isArray(parsed) || !parsed.every(isStoredAccount)) {
    throw new Error('Saved account data is invalid. Clear the Coastline Rentals account data and try again.');
  }
  return parsed;
}

function toDemoAccount(account: StoredAccount): DemoAccount {
  const { id, fullName, mobile, email, createdAt } = account;
  return { id, fullName, mobile, email, createdAt };
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function findAccountByIdentifier(accounts: StoredAccount[], identifier: string) {
  const value = identifier.trim();
  if (value.includes('@')) {
    const email = normalizeEmail(value);
    return accounts.find((account) => normalizeEmail(account.email) === email) ?? null;
  }

  const mobile = normalizeIndianMobile(value);
  return accounts.find((account) => normalizeIndianMobile(account.mobile) === mobile) ?? null;
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function derivePasswordHash(password: string, salt: Uint8Array) {
  const cryptoApi = window.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error('Secure password storage is unavailable in this browser.');
  }
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);

  const key = await cryptoApi.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const result = await cryptoApi.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PASSWORD_HASH_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(result));
}

function setSession(userId: string, rememberMe: boolean) {
  const session: AccountSession = { userId };
  const serialized = JSON.stringify(session);
  const selectedStorage = rememberMe ? window.localStorage : window.sessionStorage;
  const otherStorage = rememberMe ? window.sessionStorage : window.localStorage;

  selectedStorage.setItem(PERSISTENT_SESSION_KEY, serialized);
  otherStorage.removeItem(PERSISTENT_SESSION_KEY);
}

function readSession(): AccountSession | null {
  const stored =
    window.localStorage.getItem(PERSISTENT_SESSION_KEY) ??
    window.sessionStorage.getItem(PERSISTENT_SESSION_KEY);
  if (!stored) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Saved sign-in data is invalid. Sign in again to continue.');
  }
  if (!isRecord(parsed) || typeof parsed.userId !== 'string') {
    throw new Error('Saved sign-in data is invalid. Sign in again to continue.');
  }
  return { userId: parsed.userId };
}

export function isValidAccountIdentifier(value: string) {
  const identifier = value.trim();
  if (identifier.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
  }
  return isValidIndianMobile(identifier);
}

export async function registerDemoAccount(credentials: AccountCredentials): Promise<DemoAccount> {
  const accounts = readAccounts();
  const email = normalizeEmail(credentials.email);
  const mobile = normalizeIndianMobile(credentials.mobile);

  if (accounts.some((account) => normalizeEmail(account.email) === email)) {
    throw new Error('An account already exists for this email address.');
  }
  if (accounts.some((account) => normalizeIndianMobile(account.mobile) === mobile)) {
    throw new Error('An account already exists for this mobile number.');
  }
  if (!window.crypto?.getRandomValues) {
    throw new Error('Secure account creation is unavailable in this browser.');
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const account: StoredAccount = {
    id: window.crypto.randomUUID(),
    fullName: credentials.fullName.trim(),
    mobile: credentials.mobile.trim(),
    email,
    createdAt: new Date().toISOString(),
    passwordSalt: bytesToHex(salt),
    passwordHash: await derivePasswordHash(credentials.password, salt),
  };

  window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify([...accounts, account]));
  setSession(account.id, true);
  return toDemoAccount(account);
}

export async function signInDemoAccount(
  identifier: string,
  password: string,
  rememberMe: boolean,
): Promise<DemoAccount> {
  const account = findAccountByIdentifier(readAccounts(), identifier);
  if (!account) {
    throw new Error('Incorrect email/mobile or password.');
  }

  const passwordHash = await derivePasswordHash(password, hexToBytes(account.passwordSalt));
  if (passwordHash !== account.passwordHash) {
    throw new Error('Incorrect email/mobile or password.');
  }

  setSession(account.id, rememberMe);
  return toDemoAccount(account);
}

export function getCurrentDemoAccount(): DemoAccount | null {
  const session = readSession();
  if (!session) return null;
  const account = readAccounts().find((item) => item.id === session.userId);
  return account ? toDemoAccount(account) : null;
}

export function signOutDemoAccount() {
  window.localStorage.removeItem(PERSISTENT_SESSION_KEY);
  window.sessionStorage.removeItem(PERSISTENT_SESSION_KEY);
}

export function requestDemoPasswordRecovery(identifier: string) {
  return findAccountByIdentifier(readAccounts(), identifier) !== null;
}
