import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { authService } from '../services/authService.js';
import { AuthRequest } from '../middleware/auth.js';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const { email, password, username } = req.body;

      // Business logic delegated to service
      const passwordHash = await bcrypt.hash(password, 10);
      const result = await authService.register(email, username, passwordHash);

      res.status(201).json(result);
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Identity already registered in the system.' });
      }
      res.status(500).json({ error: 'CRITICAL_SYSTEM_FAILURE: Registration logic failed.' });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const result = await authService.validateCredentials(email, password);
      if (!result) {
        return res.status(401).json({ error: 'INVALID_ACCESS_TOKEN: Credentials mismatch.' });
      }

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: 'CRITICAL_SYSTEM_FAILURE: Authentication bridge offline.' });
    }
  },

  async getMe(req: AuthRequest, res: Response) {
    try {
      const user = await authService.findUserById(req.userId!);
      if (!user) return res.status(404).json({ error: 'Identity not found.' });
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: 'CRITICAL_SYSTEM_FAILURE: Profile recovery failed.' });
    }
  }
};
