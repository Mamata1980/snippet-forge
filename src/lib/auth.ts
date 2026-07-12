import jwt from 'jsonwebtoken';
import { db } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'snippet_forge_super_secret_fallback_key_12345!';

export interface SessionUser {
  id: number;
  email: string;
  plan: string;
}

export function generateToken(user: SessionUser): string {
  return jwt.sign(
    { userId: user.id, email: user.email, plan: user.plan },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): { userId: number; email: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string };
    return decoded;
  } catch (err) {
    return null;
  }
}

export async function getUserFromRequest(req: Request): Promise<SessionUser | null> {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((cookie) => {
        const [key, ...val] = cookie.trim().split('=');
        return [key, val.join('=')];
      })
    );

    const token = cookies['session'];
    if (!token) return null;

    const payload = verifyToken(token);
    if (!payload) return null;

    // Load fresh user data from database to ensure plan is up to date
    const user = db.prepare('SELECT id, email, plan FROM users WHERE id = ?').get(payload.userId) as {
      id: number;
      email: string;
      plan: string;
    } | undefined;

    if (!user) return null;
    return user;
  } catch (error) {
    console.error('Error authenticating request:', error);
    return null;
  }
}
