/**
 * Shared types (roles, JWT payload, and an AuthRequest that includes user).
 * Kept local and tiny for speed; later you can move to a shared package.
 */
import type { Request } from 'express';

export type Role = 'admin' | 'manager' | 'member' | 'viewer';

export interface JwtPayload {
  sub: string;           // user id
  email: string;
  roles: Role[];
  iat?: number;
  exp?: number;
}

export interface ReqUser {
  id: string;
  email: string;
  name: string;
  roles: Role[];
}

export interface AuthRequest extends Request {
  user?: ReqUser;
}
