import mongoose from "mongoose";

export async function connectDB(uri: string) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  mongoose.connection.on("connected", () => console.log("Mongo connected"));
  mongoose.connection.on("error", (err) => console.error("Mongo error", err));
}
