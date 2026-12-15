/* Phase 1 auth form validation & password visibility toggles (demo only, no password storage) */
(function () {
  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(inputId + "-error");
    if (!input || !err) return;
    const span = err.querySelector("span");
    if (message) {
      input.classList.add("is-invalid");
      if (span) span.textContent = message;
      err.classList.add("is-visible");
    } else {
      input.classList.remove("is-invalid");
      if (span) span.textContent = "";
      err.classList.remove("is-visible");
    }
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  }

  function initPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-password");
        const input = document.getElementById(targetId);
        const icon = btn.querySelector("i");
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        if (icon) {
          icon.className = show ? "bi bi-eye-slash" : "bi bi-eye";
        }
      });
    });
  }

  function initLoginForm() {
    const form = document.getElementById("fb-login-form");
    const statusBox = document.getElementById("fb-auth-status");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      let valid = true;
      if (!isValidEmail(email)) {
        setFieldError("login-email", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError("login-email", "");
      }

      if (password.length < 6) {
        setFieldError("login-password", "Password must be at least 6 characters.");
        valid = false;
      } else {
        setFieldError("login-password", "");
      }

      if (!valid) return;
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.textContent =
          "Demo validation passed. No real authentication occurred and no password was stored (Phase 2 adds server login).";
      }
      window.FreshBiteUI.showToast("Login form validated (Phase 1 demo only)", "success");
    });
  }

  function initRegisterForm() {
    const form = document.getElementById("fb-register-form");
    const statusBox = document.getElementById("fb-auth-status");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const phone = document.getElementById("reg-phone").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirm = document.getElementById("reg-confirm").value;

      let valid = true;
      if (name.length < 2) {
        setFieldError("reg-name", "Please enter your full name.");
        valid = false;
      } else {
        setFieldError("reg-name", "");
      }

      if (!isValidEmail(email)) {
        setFieldError("reg-email", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError("reg-email", "");
      }

      if (!/^\d{10}$/.test(phone)) {
        setFieldError("reg-phone", "Enter a 10-digit mobile number.");
        valid = false;
      } else {
        setFieldError("reg-phone", "");
      }

      if (password.length < 8) {
        setFieldError("reg-password", "Use at least 8 characters for your password.");
        valid = false;
      } else {
        setFieldError("reg-password", "");
      }

      if (confirm !== password || !confirm) {
        setFieldError("reg-confirm", "Passwords do not match.");
        valid = false;
      } else {
        setFieldError("reg-confirm", "");
      }

      if (!valid) return;
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.textContent =
          "Registration form validated (Phase 1 demo). No account was created on a server and no password was saved.";
      }
      window.FreshBiteUI.showToast("Registration fields validated (Demo)", "success");
    });
  }

  function initForgotForm() {
    const form = document.getElementById("fb-forgot-form");
    const statusBox = document.getElementById("fb-auth-status");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("forgot-email").value.trim();
      if (!isValidEmail(email)) {
        setFieldError("forgot-email", "Please enter a valid email address.");
        return;
      }
      setFieldError("forgot-email", "");
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.textContent =
          "Demo validation passed. No reset email was actually sent in Phase 1.";
      }
      window.FreshBiteUI.showToast("Password reset UI validated (Demo)", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
    initForgotForm();
  });
})();
