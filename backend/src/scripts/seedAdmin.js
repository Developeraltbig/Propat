// backend/src/scripts/seedAdmin.js
import "dotenv/config";
import mongoose from "mongoose";
import "../models/User.js";
import { DEFAULT_PROMPT_RECORDS } from "../models/Prompt.js";
import { hashPassword } from "../services/authService.js";

const ADMIN_NAME = "ProPat Admin";
const ADMIN_EMAIL = (process.argv[2] || "admin@propat.com")
  .trim()
  .toLowerCase();
const ADMIN_PASSWORD = process.argv[3] || "Admin@12345";

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  process.env.DATABASE_URL ||
  "mongodb://127.0.0.1:27017/propat";

async function run() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const UserModel = mongoose.model("User");
  const PromptModel = mongoose.model("Prompt");

  // 1. Create or promote Admin user in MongoDB
  const passwordHash = hashPassword(ADMIN_PASSWORD);
  const existing = await UserModel.findOne({ email: ADMIN_EMAIL });

  if (existing) {
    existing.role = "admin";
    existing.passwordHash = passwordHash;
    if (!existing.name) existing.name = ADMIN_NAME;
    await existing.save();
    console.log(`Updated existing user to ADMIN: ${ADMIN_EMAIL}`);
  } else {
    await UserModel.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: "admin",
    });
    console.log(`Created new ADMIN user: ${ADMIN_EMAIL}`);
  }

  // 2. Seed default dynamic prompts if collection is empty
  const promptCount = await PromptModel.countDocuments();
  if (promptCount === 0) {
    await PromptModel.insertMany(
      DEFAULT_PROMPT_RECORDS.map((p) => ({ ...p, updatedBy: ADMIN_EMAIL })),
    );
    console.log(
      `Seeded ${DEFAULT_PROMPT_RECORDS.length} default prompts into DB.`,
    );
  } else {
    console.log(
      `Prompts collection already has ${promptCount} records (kept existing).`,
    );
  }

  console.log("\n--- ADMIN LOGIN DETAILS ---");
  console.log(`Email:    ${ADMIN_EMAIL}`);
  console.log(`Password: ${ADMIN_PASSWORD}`);
  console.log("---------------------------\n");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
