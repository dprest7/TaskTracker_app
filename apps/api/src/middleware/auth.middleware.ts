import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../security/jwt";

export interface AuthRequest extends Request { user?: { id: string; roles: string[] } }

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    const token = header.slice(7);
    const payload = verifyToken(token);
    req.user = { id: payload.sub as string, roles: (payload as any).roles || [] };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export function requireRole(...accepted: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const roles = req.user?.roles || [];
    if (accepted.some(r => roles.includes(r))) return next();
    return res.status(403).json({ error: "Forbidden" });
  };
}
