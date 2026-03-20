import { Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AuthRequest } from '../types/express.js';

interface JwtUserPayload {
  id: number;
  email: string;
}

function isJwtUserPayload(payload: string | JwtPayload): payload is JwtUserPayload {
  return typeof payload === 'object' && payload !== null &&
    'id' in payload && 'email' in payload;
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ error: 'JWT secret is not configured' });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (!isJwtUserPayload(decoded)) {
      res.status(403).json({ error: 'Invalid token payload' });
      return;
    }
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}