import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import projectRoutes from "./modules/projects/project.routes.js";
import taskRoutes from "./modules/tasks/task.routes.js";

export const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/projects", projectRoutes);
routes.use("/tasks", taskRoutes);

// quick-n-dirty reporting MVP
routes.get("/reporting/kpis", async (_req, res, next) => {
  try {
    // Keep it light: counts only
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const { default: Task } = await import("./modules/tasks/task.model.js");
    const open = await Task.countDocuments({ status: { $in: ["Not Started", "In Progress", "On Hold"] } });
    const overdue = await Task.countDocuments({ dueDate: { $lt: new Date() }, status: { $ne: "Completed" } });
    const completed7d = await Task.countDocuments({
      status: "Completed",
      completionDate: { $gte: new Date(Date.now() - 7 * 864e5) }
    });
    res.json({ open, overdue, completed7d });
  } catch (e) { next(e); }
});
