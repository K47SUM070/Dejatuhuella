import mongoose, { type InferSchemaType, type Model } from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      default: "admin",
    },
  },
  {
    timestamps: true,
    collection: "users",
  },
);

UserSchema.index({ email: 1 }, { unique: true });

export type UserSchemaType = InferSchemaType<typeof UserSchema>;
export type UserRecord = UserSchemaType & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const User =
  (mongoose.models.User as Model<UserSchemaType>) ??
  mongoose.model<UserSchemaType>("User", UserSchema);

export default User;
