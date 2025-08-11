import { z } from "zod";
import User from "../users/user.model.js";
import { hashPassword, verifyPassword } from "../../security/password.js";
import { signToken } from "../../security/jwt";

const RegisterDto = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(8)
});

const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function register(body: unknown) {
  const dto = RegisterDto.parse(body);
  const exists = await User.findOne({ email: dto.email });
  if (exists) throw Object.assign(new Error("Email already in use"), { status: 409 });

  const passwordHash = await hashPassword(dto.password);
  const user = await User.create({ email: dto.email, name: dto.name, passwordHash, roles: ["admin"] });
  const token = signToken(user.id, user.roles);
  return { token, user: { id: user.id, email: user.email, name: user.name, roles: user.roles } };
}

export async function login(body: unknown) {
  const dto = LoginDto.parse(body);
  const user = await User.findOne({ email: dto.email });
  if (!user) throw Object.assign(new Error("Invalid credentials"), { status: 401 });

  const ok = await verifyPassword(dto.password, user.passwordHash);
  if (!ok) throw Object.assign(new Error("Invalid credentials"), { status: 401 });

  const token = signToken(user.id, user.roles);
  return { token, user: { id: user.id, email: user.email, name: user.name, roles: user.roles } };
}
