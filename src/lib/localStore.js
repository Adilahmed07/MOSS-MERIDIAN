/**
 * Client-Side LocalStorage Persistence & Secure Password Hashing (Web Crypto PBKDF2)
 *
 * Used when no external Supabase backend is configured so the entire storefront
 * (accounts, sessions, cart, orders, newsletter, consent) runs 100% statically
 * using browser localStorage.
 *
 * Security guarantee:
 * - Plaintext passwords are NEVER stored in localStorage, sessionStorage, or JS.
 * - Passwords are salted (16 random bytes) and hashed via PBKDF2-SHA256 (100,000 iterations).
 */

const USERS_KEY = 'mm_local_users_v1';
const SESSION_KEY = 'mm_local_session_v1';
const NEWSLETTER_KEY = 'mm_newsletter_subscribers_v1';
const PBKDF2_ITERATIONS = 100000;

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function generateSaltHex() {
  const arr = new Uint8Array(16);
  window.crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

function generateUserId() {
  if (typeof window.crypto?.randomUUID === 'function') {
    return `mm_${window.crypto.randomUUID()}`;
  }
  const arr = new Uint8Array(12);
  window.crypto.getRandomValues(arr);
  return `mm_${bytesToHex(arr)}`;
}

async function hashPassword(password, saltHex, iterations = PBKDF2_ITERATIONS) {
  if (!window.crypto?.subtle) {
    throw new Error(
      'Secure Web Crypto API is required for local password hashing. Please open this site over localhost or HTTPS.'
    );
  }
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function readUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function toUserShape(record) {
  if (!record) return null;
  return {
    id: record.id,
    email: record.email,
    created_at: record.createdAt,
    email_confirmed_at: record.createdAt,
    user_metadata: {
      full_name: record.fullName,
      phone_number: record.phoneNumber || '',
    },
  };
}

export function getLocalSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.id || !session?.email) return null;
    return toUserShape(session);
  } catch {
    return null;
  }
}

function saveLocalSession(record) {
  const safeSession = {
    id: record.id,
    email: record.email,
    fullName: record.fullName,
    phoneNumber: record.phoneNumber || '',
    createdAt: record.createdAt,
    signedInAt: new Date().toISOString(),
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
  return toUserShape(safeSession);
}

export function clearLocalSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function localSignUp({ fullName, email, phoneNumber = '', password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  const cleanPhone = phoneNumber.trim();
  const users = readUsers();

  if (users.some((u) => u.email === cleanEmail)) {
    return {
      data: null,
      error: new Error('An account with this email address already exists. Please sign in instead.'),
    };
  }

  const salt = generateSaltHex();
  const passwordHash = await hashPassword(password, salt, PBKDF2_ITERATIONS);

  const newRecord = {
    id: generateUserId(),
    fullName: cleanName,
    email: cleanEmail,
    phoneNumber: cleanPhone,
    salt,
    iterations: PBKDF2_ITERATIONS,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, newRecord]);
  const user = saveLocalSession(newRecord);
  return {
    data: { user, session: { user } },
    error: null,
  };
}

export async function localSignIn({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const match = users.find((u) => u.email === cleanEmail);

  if (!match) {
    return {
      data: null,
      error: new Error('Invalid email or password. Please check your details and try again.'),
    };
  }

  const candidateHash = await hashPassword(
    password,
    match.salt,
    match.iterations || PBKDF2_ITERATIONS
  );

  if (candidateHash !== match.passwordHash) {
    return {
      data: null,
      error: new Error('Invalid email or password. Please check your details and try again.'),
    };
  }

  const user = saveLocalSession(match);
  return {
    data: { user, session: { user } },
    error: null,
  };
}

export function localUpdateProfile({ userId, fullName, phoneNumber }) {
  const cleanName = fullName.trim();
  const cleanPhone = typeof phoneNumber === 'string' ? phoneNumber.trim() : undefined;
  const users = readUsers();
  let updatedRecord = null;

  const nextUsers = users.map((u) => {
    if (u.id === userId) {
      updatedRecord = {
        ...u,
        fullName: cleanName,
        ...(cleanPhone !== undefined ? { phoneNumber: cleanPhone } : {}),
      };
      return updatedRecord;
    }
    return u;
  });

  if (!updatedRecord) {
    return { data: null, error: new Error('Account record could not be located.') };
  }

  writeUsers(nextUsers);
  const user = saveLocalSession(updatedRecord);
  return { data: { user }, error: null };
}

export function saveNewsletterSubscriber(email) {
  const clean = email.trim().toLowerCase();
  try {
    const raw = window.localStorage.getItem(NEWSLETTER_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    if (!safeList.some((entry) => entry.email === clean)) {
      safeList.push({ email: clean, subscribedAt: new Date().toISOString() });
      window.localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(safeList));
    }
  } catch {
    // Ignore storage errors
  }
}
