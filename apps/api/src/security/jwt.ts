import jwt from "jsonwebtoken";
import { config } from "../config/index";

export function signToken(sub: string, roles: string[]) {
  // no explicit SignOptions type — just inline
  return jwt.sign(
    { roles },
    config.jwtSecret,
    { subject: sub, expiresIn: config.jwtExpiresIn }
  );
}

export function verifyToken(token: string) {
  // return type set to any to avoid JwtPayload type errors
  return jwt.verify(token, config.jwtSecret) as any;
}
