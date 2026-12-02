import crypto from 'crypto';
import { NextFunction, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin } from '../models/admin.model';
import { RevokedToken } from '../models/revokedToken.model';
import { AuthenticatedRequest, UserRole } from '../types';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';

export interface AuthTokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iatMs?: number;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function isTokenIssuedBeforePasswordChange(
  decoded: Pick<AuthTokenPayload, 'iat' | 'iatMs'>,
  passwordChangedAt?: Date | null
): boolean {
  if (!passwordChangedAt) {
    return false;
  }

  const changedAtMs = passwordChangedAt.getTime();
  if (Number.isNaN(changedAtMs)) {
    return false;
  }

  if (typeof decoded.iatMs === 'number' && Number.isFinite(decoded.iatMs)) {
    return decoded.iatMs < changedAtMs;
  }

  // Legacy JWTs without iatMs only carry second-precision iat.
  // Reject if iat is missing or at/before the passwordChangedAt timestamp.
  if (typeof decoded.iat !== 'number' || !Number.isFinite(decoded.iat)) {
    return true;
  }

  return decoded.iat * 1000 <= changedAtMs;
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

    if (admin.status === 'Suspended') {
      throw ApiError.forbidden(
        'Your account access has been suspended. Please contact a Hospital Manager.'
      );
    }

    if (isTokenIssuedBeforePasswordChange(decoded, admin.passwordChangedAt)) {
      throw ApiError.unauthorized(
        'Session is no longer valid after password change. Please sign in again.'
      );
    }

    req.user = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      status: admin.status ?? 'Active',
    };
    req.token = token;

    next();
  }
);

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized('Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        ApiError.forbidden(
          'You do not have permission to perform this action.'
        )
      );
      return;
    }

    next();
  };
}
