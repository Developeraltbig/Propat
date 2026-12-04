import { validateSearchInput } from "../../../shared/search.js";

export function validateSearchMiddleware(req, res, next) {
  const { valid, errors, input } = validateSearchInput(req.body);
  if (!valid) return res.status(400).json({ error: errors.join(" ") });
  req.validatedSearchInput = input;
  return next();
}
