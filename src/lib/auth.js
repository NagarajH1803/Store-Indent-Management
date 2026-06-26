import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'shopms_secret_key_change_in_production_2024');
const COOKIE_NAME = 'shopms_token';

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  // Support legacy SHA-256 hashes (64 hex chars) from old Java app
  if (hash && hash.length === 64 && /^[a-f0-9]+$/i.test(hash)) {
    const crypto = await import('crypto');
    const sha256 = crypto.createHash('sha256').update(password).digest('hex');
    return sha256.toLowerCase() === hash.toLowerCase();
  }
  return bcrypt.compare(password, hash);
}

export async function needsMigration(hash) {
  return hash && hash.length === 64 && /^[a-f0-9]+$/i.test(hash);
}

export async function createToken(user) {
  const token = await new SignJWT({
    userId: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30m')
    .setIssuedAt()
    .sign(JWT_SECRET);
  return token;
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function setSessionCookie(token) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 60, // 30 minutes
    path: '/',
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export { COOKIE_NAME };
