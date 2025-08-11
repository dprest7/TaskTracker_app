import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware.js";
import User from "./user.model.js";

const r = Router();

// Minimal: list users in org (admin only)
r.get("/", requireAuth, requireRole("admin"), async (_req, res, next) => {
  try {
    const users = await User.find().select("-passwordHash");
    res.json(users);
  } catch (e) { next(e); }
});

export default r;
