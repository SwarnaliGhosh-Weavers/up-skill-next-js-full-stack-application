import mongoose, { Schema, Document, Model } from "mongoose";
import { Role } from "@/lib/auth";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  refreshToken?: string;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    refreshToken: { type: String, default: null },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
