import { Router } from "express";
import { z } from "zod";
import { AuthRequest, requireAuth } from "../../middleware/auth.middleware.js";
import Task from "./task.model.js";

const r = Router();

const Upsert = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["Critical","High","Medium","Low"]).default("Medium"),
  status: z.enum(["Not Started","In Progress","On Hold","Completed"]).default("Not Started"),
  assignees: z.array(z.string()).optional(),
  startDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  completionDate: z.coerce.date().optional(),
  tags: z.array(z.string()).optional(),
  parentId: z.string().optional().nullable()
});

// create
r.post("/", requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const dto = Upsert.parse(req.body);
    const t = await Task.create({ ...dto, createdBy: req.user!.id });
    res.status(201).json(t);
  } catch (e) { next(e); }
});

// list by project (with simple filters)
r.get("/", requireAuth, async (req, res, next) => {
  try {
    const { projectId, status, assignee } = req.query as Record<string, string>;
    const q: any = {};
    if (projectId) q.projectId = projectId;
    if (status) q.status = status;
    if (assignee) q.assignees = assignee;
    const tasks = await Task.find(q).sort({ updatedAt: -1 });
    res.json(tasks);
  } catch (e) { next(e); }
});

// update
r.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const dto = Upsert.partial().parse(req.body);
    const t = await Task.findByIdAndUpdate(req.params.id, { $set: dto }, { new: true });
    if (!t) return res.status(404).json({ error: "Not found" });
    res.json(t);
  } catch (e) { next(e); }
});

export default r;
