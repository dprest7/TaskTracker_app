import "dotenv/config";
import { z } from "zod";

const Env = z.object({
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().url().or(z.string().startsWith("mongodb://")),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("1d"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(6).max(15).default(10)
});

const parsed = Env.parse(process.env);

export const config = {
  port: parsed.PORT,
  mongoUri: parsed.MONGO_URI,
  jwtSecret: parsed.JWT_SECRET,
  jwtExpiresIn: parsed.JWT_EXPIRES_IN,
  bcryptRounds: parsed.BCRYPT_ROUNDS
};
