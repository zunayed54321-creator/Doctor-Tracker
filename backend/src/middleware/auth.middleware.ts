import crypto from 'crypto';
import { NextFunction, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin } from '../models/admin.model';
import { RevokedToken } from '../models/revokedToken.model';
import { AuthenticatedRequest } from '../types';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';

interface AuthTokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: 'admin';
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const authenticate = asyncHandler(
  async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authorization token is missing or malformed');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw ApiError.unauthorized('Authorization token is required');
    }

    let decoded: AuthTokenPayload;
    try {
      decoded = jwt.verify(token, env.jwtSecret, {
        algorithms: ['HS256'],
      }) as AuthTokenPayload;
    } catch {
      throw ApiError.unauthorized('Invalid or expired authentication token');
    }

    if (!decoded.sub) {
      throw ApiError.unauthorized('Invalid authentication token payload');
    }

    const tokenHash = hashToken(token);
    const isRevoked = await RevokedToken.exists({ tokenHash });
    if (isRevoked) {
      throw ApiError.unauthorized('Session has been logged out. Please sign in again.');
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      throw ApiError.unauthorized('Admin account no longer exists');
    }

    req.user = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };
    req.token = token;

    next();
  }
);
