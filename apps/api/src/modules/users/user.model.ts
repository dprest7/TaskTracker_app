import mongoose, { Schema } from "mongoose";

export interface IUser {
  email: string;
  name: string;
  passwordHash: string;
  roles: string[];           // ["admin","manager","member"]
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, unique: true, required: true, index: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  roles: { type: [String], default: ["member"] }
}, { timestamps: true });

export default mongoose.model<IUser>("User", UserSchema);
