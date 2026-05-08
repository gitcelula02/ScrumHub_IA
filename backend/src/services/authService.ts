import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'this_is_a_very_long_and_secure_secret_key_32_chars';

function getJwtExpiry(): string | number {
  const val = process.env.JWT_EXPIRES_IN || '7d';
  // If it's a pure numeric string, convert to number (seconds)
  if (/^\d+$/.test(val)) {
    return parseInt(val, 10);
  }
  // Otherwise return as string ('7d', '24h', etc)
  return val;
}

export const authService = {
  async register(email: string, username: string, passwordHash: string) {
    const user = await prisma.user.create({
      data: { email, username, passwordHash },
      select: { id: true, email: true, username: true, avatarUrl: true }
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: getJwtExpiry() as any });
    return { user, token };
  },

  async validateCredentials(email: string, passwordPlain: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return null;

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) return null;

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: getJwtExpiry() as any });
    return {
      user: { id: user.id, email: user.email, username: user.username, avatarUrl: user.avatarUrl },
      token
    };
  },

  async findUserById(id: number) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, username: true, avatarUrl: true }
    });
  }
};
