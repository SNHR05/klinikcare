const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");
const {
  ensureAuthenticated,
  ensureGuest,
  authorizeRoles,
  ensureTokenAuthenticated,
} = require("../middleware/auth");
const { writeLog } = require("../utils/activity-log");

const router = express.Router();
const rootDir = path.join(__dirname, "..", "..");

function sendRootFile(res, fileName) {
  res.sendFile(path.join(rootDir, fileName));
}

router.get("/", (req, res) => {
  sendRootFile(res, "index.html");
});

router.get("/index.html", (req, res) => {
  sendRootFile(res, "index.html");
});

router.get("/dashboard.html", (req, res) => {
  sendRootFile(res, "dashboard.html");
});

router.get("/admin.html", (req, res) => {
  sendRootFile(res, "admin.html");
});

router.get("/moderator.html", (req, res) => {
  sendRootFile(res, "moderator.html");
});

router.get("/user.html", (req, res) => {
  sendRootFile(res, "user.html");
});

router.get("/styles.css", (req, res) => {
  sendRootFile(res, "styles.css");
});

router.get("/db.json", (req, res) => {
  sendRootFile(res, "db.json");
});

router.get("/admin/login", ensureGuest, (req, res) => {
  return res.redirect("/index.html");
});

router.get("/admin/dashboard", ensureAuthenticated, (req, res) => {
  return res.redirect("/dashboard.html");
});

router.get("/api/health", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT NOW() AS serverTime");

    res.json({
      message: "Express server is running.",
      database: "MySQL connected.",
      serverTime: rows[0].serverTime,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server is running, but database query failed.",
      error: error.message,
    });
  }
});

router.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email dan password wajib diisi.",
    });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1",
      [email],
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        message: "Email atau password tidak valid.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email atau password tidak valid.",
      });
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    await writeLog({
      userId: user.id,
      action: "LOGIN_ADMIN",
    });

    return res.json({
      message: "Login berhasil.",
      user: req.session.user,
      redirectTo: "/admin/dashboard",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal melakukan login.",
      error: error.message,
    });
  }
});

router.post("/api/auth/token-login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email dan password wajib diisi.",
    });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, password, role, created_at FROM users WHERE email = ? LIMIT 1",
      [email],
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        message: "Email atau password tidak valid.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email atau password tidak valid.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || "fallback-jwt-secret",
      { expiresIn: "8h" },
    );

    await writeLog({
      userId: user.id,
      action: "LOGIN",
    });

    return res.json({
      message: "Login token berhasil.",
      token,
      tokenType: "Bearer",
      expiresIn: "8h",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal melakukan login token.",
      error: error.message,
    });
  }
});

router.post("/api/auth/logout", ensureAuthenticated, async (req, res) => {
  const sessionUser = req.session.user;

  await writeLog({
    userId: sessionUser.id,
    action: "LOGOUT",
  });

  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Gagal logout.",
      });
    }

    return res.json({
      message: "Logout berhasil.",
    });
  });
});

router.get("/api/auth/me", ensureAuthenticated, async (req, res) => {
  await writeLog({
    userId: req.session.user.id,
    action: "VIEW_PROFILE",
  });

  return res.json({
    user: req.session.user,
  });
});

router.get("/api/auth/profile", ensureTokenAuthenticated, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.tokenUser.id],
    );

    const user = rows[0];

    if (!user) {
      return res.status(404).json({
        message: "Data pribadi tidak ditemukan.",
      });
    }

    await writeLog({
      userId: user.id,
      action: "VIEW",
    });

    return res.json({
      message: "Data pribadi berhasil diambil.",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengambil data pribadi.",
      error: error.message,
    });
  }
});

router.get("/api/dashboard", ensureAuthenticated, async (req, res) => {
  await writeLog({
    userId: req.session.user.id,
    action: "VIEW_DASHBOARD",
  });

  return res.json({
    message: "Dashboard data loaded.",
    user: req.session.user,
    menu: {
      admin: req.session.user.role === "Admin",
      moderator: ["Admin", "Moderator"].includes(req.session.user.role),
      user: ["Admin", "Moderator", "User"].includes(req.session.user.role),
    },
  });
});

router.get(
  "/api/admin/users",
  ensureAuthenticated,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const [rows] = await pool.query(
        "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC",
      );

      await writeLog({
        userId: req.session.user.id,
        action: "VIEW_USERS",
      });

      return res.json({
        users: rows,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Gagal mengambil data user.",
        error: error.message,
      });
    }
  },
);

router.get(
  "/api/admin/logs",
  ensureAuthenticated,
  authorizeRoles("Admin"),
  async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT activity_logs.id, users.name AS user, users.role, activity_logs.action, activity_logs.created_at AS waktu
         FROM activity_logs
         LEFT JOIN users ON users.id = activity_logs.user_id
         ORDER BY activity_logs.created_at DESC
         LIMIT 100`,
      );

      await writeLog({
        userId: req.session.user.id,
        action: "VIEW_LOGS",
      });

      return res.json({
        logs: rows,
      });
    } catch (error) {
      return res.status(500).json({
        message: "Gagal mengambil log aktivitas.",
        error: error.message,
      });
    }
  },
);

router.get(
  "/api/moderation/reports",
  ensureAuthenticated,
  authorizeRoles("Admin", "Moderator"),
  async (req, res) => {
    await writeLog({
      userId: req.session.user.id,
      action: "VIEW_MODERATION_REPORTS",
    });

    return res.json({
      message: "Area moderator berhasil diakses.",
      role: req.session.user.role,
    });
  },
);

router.get(
  "/api/user/home",
  ensureAuthenticated,
  authorizeRoles("Admin", "Moderator", "User"),
  async (req, res) => {
    await writeLog({
      userId: req.session.user.id,
      action: "VIEW_USER_HOME",
    });

    return res.json({
      message: "Area user berhasil diakses.",
      role: req.session.user.role,
    });
  },
);

module.exports = router;
