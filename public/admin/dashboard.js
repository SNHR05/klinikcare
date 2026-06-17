const userMeta = document.getElementById("userMeta");
const dashboardData = document.getElementById("dashboardData");
const usersData = document.getElementById("usersData");
const moderationData = document.getElementById("moderationData");
const logsData = document.getElementById("logsData");
const logoutButton = document.getElementById("logoutButton");

async function fetchJson(url) {
  const response = await fetch(url);
  const data = await response.json();

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

function formatBlock(result) {
  return JSON.stringify(result.data, null, 2);
}

async function loadDashboard() {
  const meResult = await fetchJson("/api/auth/me");

  if (!meResult.ok) {
    window.location.href = "/admin/login";
    return;
  }

  userMeta.textContent = `${meResult.data.user.name} | ${meResult.data.user.email} | ${meResult.data.user.role}`;

  const [dashboardResult, usersResult, moderationResult, logsResult] =
    await Promise.all([
      fetchJson("/api/dashboard"),
      fetchJson("/api/admin/users"),
      fetchJson("/api/moderation/reports"),
      fetchJson("/api/admin/logs"),
    ]);

  dashboardData.textContent = formatBlock(dashboardResult);
  usersData.textContent = formatBlock(usersResult);
  moderationData.textContent = formatBlock(moderationResult);
  logsData.textContent = formatBlock(logsResult);
}

logoutButton.addEventListener("click", async () => {
  await fetch("/api/auth/logout", {
    method: "POST",
  });

  window.location.href = "/admin/login";
});

loadDashboard();
