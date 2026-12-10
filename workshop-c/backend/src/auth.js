import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "workshop-c-secret";

export const signToken = (u) =>
  jwt.sign({ id: String(u._id), name: u.name, email: u.email, role: u.role }, SECRET, { expiresIn: "7d" });

// Reads "Authorization: Bearer <token>" if present. The user comes from the token itself,
// so being logged in does not need the database.
export function authOptional(req, res, next) {
  const h = req.headers.authorization || "";
  if (h.startsWith("Bearer ")) {
    try { req.user = jwt.verify(h.slice(7), SECRET); } catch { /* ignore bad token */ }
  }
  next();
}
export const requireAuth = (req, res, next) => (req.user ? next() : res.status(401).json({ error: "please log in first" }));
export const requireAdmin = (req, res, next) => (req.user?.role === "admin" ? next() : res.status(403).json({ error: "admin only" }));
