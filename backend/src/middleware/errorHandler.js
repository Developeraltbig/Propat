// backend/src/middleware/errorHandler.js
export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Route not found." });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 400;
  res.status(status).json({ error: err.message || "Unexpected server error." });
}
