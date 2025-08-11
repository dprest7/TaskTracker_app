// before: import bcrypt from "bcrypt";
import bcrypt from "bcryptjs";

export async function hashPassword(pw: string, rounds = 10) {
  return bcrypt.hash(pw, rounds);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}
