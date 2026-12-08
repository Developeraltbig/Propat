import { verifyAuthToken } from "../services/authService.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const bearerToken = header.startsWith("Bearer ")
    ? header.slice(7).trim()
    : "";
  const token =
    bearerToken || (req.query?.token ? String(req.query.token) : "");

  if (!token) {
    return res
      .status(401)
      .json({ error: "Authentication required. Please log in." });
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return res
      .status(401)
      .json({ error: "Invalid or expired session. Please log in again." });
  }

  req.user = {
    id: decoded.sub,
    email: decoded.email,
    name: decoded.name,
    role: decoded.role,
  };
  return next();
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const bearerToken = header.startsWith("Bearer ")
    ? header.slice(7).trim()
    : "";
  const token =
    bearerToken || (req.query?.token ? String(req.query.token) : "");

  if (token) {
    const decoded = verifyAuthToken(token);
    if (decoded) {
      req.user = {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
      };
    }
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  return next();
}
