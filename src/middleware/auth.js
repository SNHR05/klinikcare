const jwt = require("jsonwebtoken");

function ensureAuthenticated(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Silakan login terlebih dahulu.",
    });
  }

  return next();
}

function ensureGuest(req, res, next) {
  if (req.session.user) {
    return res.redirect("/admin/dashboard");
  }

  return next();
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({
        message: "Silakan login terlebih dahulu.",
      });
    }

    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({
        message: "Akses ditolak untuk role ini.",
      });
    }

    return next();
  };
}

function getTokenFromRequest(req) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice(7);
}

function ensureTokenAuthenticated(req, res, next) {
  const token = getTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({
      message: "Token tidak ditemukan.",
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "fallback-jwt-secret");
    req.tokenUser = payload;
    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Token tidak valid atau sudah kedaluwarsa.",
    });
  }
}

module.exports = {
  ensureAuthenticated,
  ensureGuest,
  authorizeRoles,
  ensureTokenAuthenticated,
};
