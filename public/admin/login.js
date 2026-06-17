const loginForm = document.getElementById("loginForm");
const formMessage = document.getElementById("formMessage");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  formMessage.textContent = "Memproses login...";

  const formData = new FormData(loginForm);
  const payload = Object.fromEntries(formData.entries());

  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    formMessage.textContent = data.message || "Login gagal.";
    return;
  }

  formMessage.textContent = data.message;
  window.location.href = data.redirectTo;
});
