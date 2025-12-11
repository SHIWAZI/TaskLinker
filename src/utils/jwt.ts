import jwt from 'jsonwebtoken';
import config from '../config/config';

export interface JwtPayload {
  userId: string;
  role: string;
  iat?: number;
  exp?: number;
}

export function signJwt(payload: JwtPayload, expiresInSeconds?: number): string {
  try {
    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: expiresInSeconds ?? Number(config.jwtExpiresIn),
      algorithm: 'HS256'
    });
  } catch (err) {
    console.error('Failed to sign JWT:', err);
    throw new Error('JWT signing failed');
  }
}

export function verifyJwt<T extends JwtPayload = JwtPayload>(token: string): T | null {
  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as T;
  } catch (err) {
    console.error('Failed to verify JWT:', err instanceof Error ? err.message : 'Unknown error');
    return null;
  }
}

export function decodeJwt<T extends JwtPayload = JwtPayload>(token: string): T | null {
  try {
    return jwt.decode(token) as T;
  } catch (err) {
    console.error('Failed to decode JWT:', err);
    return null;
  }
}
