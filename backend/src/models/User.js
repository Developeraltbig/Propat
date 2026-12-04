import mongoose from "mongoose";
import crypto from "node:crypto";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "analyst" },
  },
  { timestamps: true },
);

const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
const memoryUsers = new Map(); // fallback when MongoDB is not connected

function isMongoReady() {
  return mongoose.connection.readyState === 1;
}

export async function findUserByEmail(email) {
  const normalized = String(email || "")
    .trim()
    .toLowerCase();
  if (isMongoReady()) {
    const doc = await UserModel.findOne({ email: normalized }).lean();
    return doc ? { ...doc, id: String(doc._id) } : null;
  }
  return memoryUsers.get(normalized) || null;
}

export async function findUserById(id) {
  if (isMongoReady()) {
    const doc = await UserModel.findById(id).lean();
    return doc ? { ...doc, id: String(doc._id) } : null;
  }
  for (const user of memoryUsers.values()) {
    if (user.id === id) return user;
  }
  return null;
}

export async function createUser({ name, email, passwordHash }) {
  const normalized = String(email || "")
    .trim()
    .toLowerCase();
  if (isMongoReady()) {
    const doc = await UserModel.create({
      name,
      email: normalized,
      passwordHash,
    });
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      role: doc.role,
    };
  }

  const user = {
    id: `usr_${crypto.randomUUID().slice(0, 10)}`,
    name,
    email: normalized,
    passwordHash,
    role: "analyst",
    createdAt: new Date().toISOString(),
  };
  memoryUsers.set(normalized, user);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
