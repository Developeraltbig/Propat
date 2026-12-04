// backend/src/controllers/authController.js
import { findUserByEmail, findUserById, createUser } from "../models/User.js";
import {
  hashPassword,
  verifyPassword,
  signAuthToken,
} from "../services/authService.js";

export async function register(req, res, next) {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || "");

    if (name.length < 2) {
      return res
        .status(400)
        .json({ error: "Name must be at least 2 characters." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters." });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    const user = await createUser({
      name,
      email,
      passwordHash: hashPassword(password),
    });
    const token = signAuthToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error("[AUTH] Register error:", err);
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || "");

    const found = await findUserByEmail(email);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    };
    const token = signAuthToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error("[AUTH] Login error:", err);
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const found = await findUserById(req.user.id);
    if (!found)
      return res.status(401).json({ error: "User no longer exists." });
    return res.json({
      user: {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
      },
    });
  } catch (err) {
    console.error("[AUTH] GetMe error:", err);
    return next(err);
  }
}
