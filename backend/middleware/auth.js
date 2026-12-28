// middleware/auth.js - checks the login token before a protected route runs

const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Please log in first." });
  }

  try {
    // jwt.verify checks the token's signature and expiry date using our secret
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

module.exports = requireAuth;