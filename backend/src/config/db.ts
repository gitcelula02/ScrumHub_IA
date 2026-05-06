import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Postgres Client (Prisma)
export const prisma = new PrismaClient();

// MongoDB Client (Mongoose)
export const connectMongo = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/scrumhub_docs';
    await mongoose.connect(mongoUri);
    console.log('🍃 Connected to MongoDB (Document Storage)');
  } catch (error) {
    console.warn('⚠️  MongoDB Connection failed. Document storage features will be disabled.');
    // We don't exit(1) to allow the rest of the app (Auth, Postgres) to function
  }
};

// Graceful shutdown
export const disconnectDBs = async () => {
  await prisma.$disconnect();
  await mongoose.disconnect();
};
