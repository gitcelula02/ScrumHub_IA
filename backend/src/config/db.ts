import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

// Postgres Client (Prisma) - Now our single source of truth
export const prisma = new PrismaClient();

// Graceful shutdown
export const disconnectDBs = async () => {
  await prisma.$disconnect();
};
