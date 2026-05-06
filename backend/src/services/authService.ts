import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

function getJwtExpiry(): string | number {
  const val = process.env.JWT_EXPIRES_IN || '7d';
  const num = parseInt(val, 10);
  return isNaN(num) ? val : num;
}

export const authService = {
  async register(email: string, passwordHash: string, fullName: string) {
    const user = await prisma.user.create({
      data: { email, passwordHash, fullName },
      select: { id: true, email: true, fullName: true, avatarUrl: true }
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
      user: { id: user.id, email: user.email, fullName: user.fullName, avatarUrl: user.avatarUrl },
      token
    };
  },

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, fullName: true, avatarUrl: true }
    });
  }
};
