import mongoose, { Schema, Types } from "mongoose";

export type Priority = "Critical" | "High" | "Medium" | "Low";
export type Status = "Not Started" | "In Progress" | "On Hold" | "Completed";

export interface ITask {
  projectId: Types.ObjectId;
  name: string;
  description?: string;
  priority: Priority;
  status: Status;
  assignees: Types.ObjectId[];       // users
  startDate?: Date;
  dueDate?: Date;
  completionDate?: Date;
  tags?: string[];
  parentId?: Types.ObjectId | null;  // subtask parent
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>({
  projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
  name: { type: String, required: true },
  description: String,
  priority: { type: String, enum: ["Critical","High","Medium","Low"], default: "Medium", index: true },
  status: { type: String, enum: ["Not Started","In Progress","On Hold","Completed"], default: "Not Started", index: true },
  assignees: [{ type: Schema.Types.ObjectId, ref: "User", index: true }],
  startDate: Date,
  dueDate: Date,
  completionDate: Date,
  tags: [String],
  parentId: { type: Schema.Types.ObjectId, ref: "Task", default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

TaskSchema.index({ name: "text", description: "text", tags: 1 });

export default mongoose.model<ITask>("Task", TaskSchema);
