(function () {
  const rolePermissions = {
    Admin: [
      "manage_users",
      "delete_content",
      "view_logs_all",
      "ban_user",
      "manage_role",
      "approve_content",
      "moderate_content",
      "view_content",
      "edit_own_profile",
    ],
    Moderator: [
      "approve_content",
      "moderate_content",
      "view_logs_limited",
      "view_content",
      "edit_own_profile",
    ],
    User: ["view_content", "edit_own_profile"],
  };

  function hasPermission(role, permission) {
    return (rolePermissions[role] || []).includes(permission);
  }

  window.RBAC = {
    rolePermissions,
    hasPermission,
  };
})();
