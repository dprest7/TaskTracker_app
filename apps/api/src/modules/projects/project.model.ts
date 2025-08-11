import mongoose, { Schema, Types } from "mongoose";

export interface IProject {
  name: string;
  description?: string;
  tags?: string[];
  members: { userId: Types.ObjectId; role: "admin"|"manager"|"member" }[];
  startDate?: Date;
  endDate?: Date;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MemberSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["admin", "manager", "member"], default: "member" }
}, { _id: false });

const ProjectSchema = new Schema<IProject>({
  name: { type: String, required: true },
  description: String,
  tags: [String],
  members: { type: [MemberSchema], default: [] },
  startDate: Date,
  endDate: Date,
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model<IProject>("Project", ProjectSchema);
