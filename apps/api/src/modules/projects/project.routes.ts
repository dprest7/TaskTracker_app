import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../../middleware/auth.middleware.js";
import Project from "./project.model.js";

const r = Router();

const Upsert = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional()
});

// Create project
r.post("/", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dto = Upsert.parse(req.body);
    const proj = await Project.create({
      ...dto,
      createdBy: req.user!.id,
      members: [{ userId: req.user!.id, role: "admin" }]
    });
    res.status(201).json(proj);
  } catch (e) { next(e); }
});

// List projects (member of)
r.get("/", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const projs = await Project.find({ "members.userId": req.user!.id }).sort({ updatedAt: -1 });
    res.json(projs);
  } catch (e) { next(e); }
});

// Simple update
r.put("/:id", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dto = Upsert.partial().parse(req.body);
    const proj = await Project.findOneAndUpdate(
      { _id: req.params.id, "members.userId": req.user!.id },
      { $set: dto },
      { new: true }
    );
    if (!proj) return res.status(404).json({ error: "Not found" });
    res.json(proj);
  } catch (e) { next(e); }
});

export default r;
