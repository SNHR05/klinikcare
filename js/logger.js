(function () {
  function getStoredDatabase() {
    const raw = localStorage.getItem("app_db");
    return raw ? JSON.parse(raw) : null;
  }

  function saveStoredDatabase(db) {
    localStorage.setItem("app_db", JSON.stringify(db));
  }

  async function logAction(action, keterangan, sessionOverride) {
    const session =
      sessionOverride ||
      JSON.parse(localStorage.getItem("app_session") || "null");
    const db = getStoredDatabase();

    if (!db || !session) {
      return;
    }

    const nextId =
      db.activity_logs.length > 0
        ? Math.max(...db.activity_logs.map((item) => item.id)) + 1
        : 1;

    db.activity_logs.unshift({
      id: nextId,
      username: session.username,
      role: session.role,
      action,
      keterangan,
      waktu: new Date().toISOString(),
    });

    saveStoredDatabase(db);
  }

  window.Logger = {
    logAction,
  };
})();
