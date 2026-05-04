/* eslint-disable @typescript-eslint/no-require-imports */
const { loadEnvConfig } = require("@next/env");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

loadEnvConfig(process.cwd());

const ADMIN_EMAIL = "admin@admin.com";
const ADMIN_PASSWORD = "Admin123!";
const ADMIN_ROLE = "admin";
const ADMIN_NAME = "Administrador";

const userSchema = new mongoose.Schema(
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
      default: ADMIN_ROLE,
    },
  },
  {
    timestamps: true,
    collection: "users",
  },
);

userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

async function main() {
  const mongoUri = process.env.MONGODB_URI ?? process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Definí MONGODB_URI antes de ejecutar este script.");
  }

  await mongoose.connect(mongoUri, {
    bufferCommands: false,
  });

  const existingUser = await User.findOne({
    email: ADMIN_EMAIL.toLowerCase(),
  }).lean();

  if (existingUser) {
    console.log(`El usuario ${ADMIN_EMAIL} ya existe. No se realizaron cambios.`);
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    passwordHash,
    role: ADMIN_ROLE,
  });

  console.log("Usuario administrador creado correctamente.");
  console.log(`Email: ${ADMIN_EMAIL}`);
  console.log(`Role: ${ADMIN_ROLE}`);
  console.log("Password inicial: Admin123!");
}

main()
  .catch((error: unknown) => {
    console.error("No se pudo crear el administrador:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
