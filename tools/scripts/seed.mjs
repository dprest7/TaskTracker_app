#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs/promises";
import mongoose from "mongoose";
import { config as loadEnv } from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");

// Load env: prefer apps/api/.env, then root .env (each call merges if found)
loadEnv({ path: path.join(repoRoot, "apps", "api", ".env") });
loadEnv({ path: path.join(repoRoot, ".env") });

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tasktracker";

// Figure out if the API code is compiled to /dist or lives in /src
const apiDir = path.join(repoRoot, "apps", "api");
const apiDist = path.join(apiDir, "dist");
const apiSrc = path.join(apiDir, "src");

async function pickBase() {
  try {
    const stat = await fs.stat(apiDist);
    if (stat.isDirectory()) return apiDist;
  } catch (_) {}
  return apiSrc;
}

async function main() {
  const base = await pickBase();

  await mongoose.connect(MONGO_URI);

  // dynamic ESM imports with absolute paths so Windows is happy
  const User = (await import(path.join(base, "modules", "users", "user.model.js"))).default;
  const Project = (await import(path.join(base, "modules", "projects", "project.model.js"))).default;
  const Task = (await import(path.join(base, "modules", "tasks", "task.model.js"))).default;
  const { hashPassword } = await import(path.join(base, "security", "password.js"));

  // Clean slate (keeps indexes)
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
  ]);

  const admin = await User.create({
    email: "admin@example.com",
    name: "Admin",
    passwordHash: await hashPassword("Passw0rd!"),
    roles: ["admin"],
  });

  const proj = await Project.create({
    name: "Mill Cove Ferry – Task Tracker MVP",
    description: "Demo project",
    createdBy: admin._id,
    members: [{ userId: admin._id, role: "admin" }],
  });

  const now = Date.now();

  // IMPORTANT: provide string tags so the text index is satisfied
  await Task.insertMany([
    {
      projectId: proj._id,
      name: "Stand up API skeleton",
      priority: "High",
      status: "In Progress",
      dueDate: new Date(now + 2 * 864e5),
      assignees: [admin._id],
      createdBy: admin._id,
      tags: ["api", "bootstrap"],
    },
    {
      projectId: proj._id,
      name: "Define task schema",
      priority: "Medium",
      status: "Completed",
      completionDate: new Date(now - 2 * 864e5),
      assignees: [admin._id],
      createdBy: admin._id,
      tags: ["schema", "modeling"],
    },
    {
      projectId: proj._id,
      name: "Create first dashboard KPIs",
      priority: "Critical",
      status: "Not Started",
      dueDate: new Date(now - 1 * 864e5),
      assignees: [admin._id],
      createdBy: admin._id,
      tags: ["dashboard", "reports"],
    },
  ]);

  console.log("✅ Seeded users/projects/tasks.");
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("❌ Seed failed:", err);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
