(function () {
  const DB_KEY = "app_db";
  const SESSION_KEY = "app_session";
  const defaults = {
    users: [
      {
        id: 1,
        username: "admin",
        password: "admin123",
        role: "Admin",
        displayName: "Administrator Klinik",
        status: "active",
      },
      {
        id: 2,
        username: "moderator",
        password: "mod123",
        role: "Moderator",
        displayName: "Moderator Apotek",
        status: "active",
      },
      {
        id: 3,
        username: "user1",
        password: "user123",
        role: "User",
        displayName: "Pengguna Klinik",
        status: "active",
      },
    ],
    activity_logs: [],
    medicines: [
      {
        id: 1,
        kode: "OBT-001",
        nama: "Paracetamol 500mg",
        kategori: "Analgesik",
        stok: 120,
        status: "approved",
      },
      {
        id: 2,
        kode: "OBT-002",
        nama: "Amoxicillin 500mg",
        kategori: "Antibiotik",
        stok: 60,
        status: "approved",
      },
    ],
    patients: [
      {
        id: 1,
        no_rm: "RM-001",
        nama: "Siti Rahma",
        umur: 29,
        gender: "Perempuan",
        keluhan: "Demam dan nyeri kepala",
      },
      {
        id: 2,
        no_rm: "RM-002",
        nama: "Budi Santoso",
        umur: 41,
        gender: "Laki-laki",
        keluhan: "Batuk dan radang tenggorokan",
      },
    ],
    prescriptions: [
      {
        id: 1,
        kode_resep: "RSP-001",
        patientId: 1,
        medicineId: 1,
        jumlah: 10,
        dosis: "3x1 setelah makan",
        status: "approved",
      },
    ],
    stock_requests: [
      {
        id: 1,
        medicineId: 2,
        jumlah: 40,
        requestedBy: "admin",
        status: "pending",
      },
    ],
  };

  async function seedDatabase() {
    if (localStorage.getItem(DB_KEY)) {
      return JSON.parse(localStorage.getItem(DB_KEY));
    }

    try {
      const response = await fetch("./db.json");
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem(DB_KEY, JSON.stringify(data));
        return data;
      }
    } catch (error) {
      // Browser file:// mode often blocks fetch for local JSON.
    }

    localStorage.setItem(DB_KEY, JSON.stringify(defaults));
    return JSON.parse(JSON.stringify(defaults));
  }

  async function getDatabase() {
    await seedDatabase();
    return JSON.parse(localStorage.getItem(DB_KEY));
  }

  function saveDatabase(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function getSession() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  }

  function setSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getRoleHome(role) {
    if (role === "Admin") {
      return "./admin.html";
    }

    if (role === "Moderator") {
      return "./moderator.html";
    }

    return "./user.html";
  }

  async function login(username, password) {
    const db = await getDatabase();
    const user = db.users.find(
      (item) =>
        item.username === username &&
        item.password === password &&
        item.status !== "banned",
    );

    if (!user) {
      return {
        ok: false,
        message: "Username atau password tidak valid.",
      };
    }

    const session = {
      token: `token-${Date.now()}-${user.id}`,
      userId: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
    };

    setSession(session);
    await window.Logger.logAction(
      "LOGIN",
      `Login berhasil ke dashboard ${user.role}.`,
      session,
    );

    return {
      ok: true,
      session,
      redirectTo: "./dashboard.html",
    };
  }

  async function logout() {
    const session = getSession();

    if (session) {
      await window.Logger.logAction(
        "LOGOUT",
        `Logout dari sesi ${session.role}.`,
        session,
      );
    }

    clearSession();
    window.location.href = "./index.html";
  }

  async function requireAuth() {
    await seedDatabase();
    const session = getSession();

    if (!session) {
      alert("Silakan login terlebih dahulu.");
      window.location.href = "./index.html";
      return null;
    }

    return session;
  }

  function requireRole(allowedRoles) {
    const session = getSession();

    if (!session) {
      alert("Silakan login terlebih dahulu.");
      window.location.href = "./index.html";
      return null;
    }

    if (!allowedRoles.includes(session.role)) {
      alert("Akses ditolak");
      window.location.href = getRoleHome(session.role);
      return null;
    }

    return session;
  }

  async function updateDatabase(mutator) {
    const db = await getDatabase();
    mutator(db);
    saveDatabase(db);
    return db;
  }

  function formatDate(value) {
    const date = new Date(value);
    return date.toLocaleString("id-ID");
  }

  window.Auth = {
    seedDatabase,
    getDatabase,
    saveDatabase,
    getSession,
    setSession,
    clearSession,
    getRoleHome,
    login,
    logout,
    requireAuth,
    requireRole,
    updateDatabase,
    formatDate,
  };
})();
