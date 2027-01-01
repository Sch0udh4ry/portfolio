/**
 * PURE REACH INNOVATION — LIGHTWEIGHT SITE ENGINE
 * Nav menu, active link state, scroll reveals, and inquiry forms.
 */

function initSite() {
  setupNavbar();
  setupScrollAnimations();
  setupDynamicForms();

  // Ensure revealed sections are visible even if IntersectionObserver lags.
  window.setTimeout(() => {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("active"));
  }, 1200);
}

function setupNavbar() {
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.onclick = (e) => {
      e.preventDefault();
      const isOpen = mobileMenu.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    };
  }

  const normalize = (p) => {
    if (!p) return "/";
    let clean = p.split("#")[0].split("?")[0].replace(/\.html$/i, "");
    if (clean === "/index" || clean === "index") return "/";
    if (!clean.startsWith("/")) clean = `/${clean}`;
    if (clean.length > 1 && clean.endsWith("/")) clean = clean.slice(0, -1);
    return clean;
  };

  const currentPage = normalize(window.location.pathname);
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("#")) return;
    if (normalize(href) === currentPage) {
      link.classList.add("is-active");
    }
  });
}

function setupScrollAnimations() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("active"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupDynamicForms() {
  document.querySelectorAll("form[data-dynamic-form]").forEach((form) => {
    const status = form.querySelector("[data-form-status]");
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn
      ? submitBtn.dataset.submitLabel || submitBtn.textContent.trim()
      : "";
    form.noValidate = true;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const validation = validateForm(form);
      if (!validation.valid) {
        setStatus(status, "error", validation.message);
        if (validation.firstInvalid) validation.firstInvalid.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      setStatus(status, "pending", "Submitting your request...");

      try {
        const res = await fetch("/api/inquiry", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            kind: form.dataset.dynamicForm,
            page: window.location.pathname,
            ...serializeForm(form),
          }),
        });

        if (res.status === 404 || res.status === 405) {
          form.submit();
          return;
        }

        const result = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(result.message || "Could not send your request right now.");
        }

        form.reset();
        setStatus(status, "success", result.message || "Thanks — message received.");
      } catch (err) {
        if (err instanceof TypeError) {
          form.submit();
          return;
        }
        setStatus(status, "error", err.message || "Could not send your request right now.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }
      }
    });
  });
}

function validateForm(form) {
  const name = form.querySelector('[name="name"]');
  const email = form.querySelector('[name="email"]');
  const phone = form.querySelector('[name="phone"]');
  const link = form.querySelector('[name="social_link"]');
  const message = form.querySelector('[name="message"]');
  const services = Array.from(form.querySelectorAll('input[name="services_needed[]"]'));

  if (name && name.value.trim().length < 2) {
    return { valid: false, message: "Please enter your name.", firstInvalid: name };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    return { valid: false, message: "Please enter a valid email address.", firstInvalid: email };
  }
  if (phone && phone.value.trim() && !/^[0-9+\-\s()]{7,20}$/.test(phone.value.trim())) {
    return { valid: false, message: "Enter a valid phone number or leave it blank.", firstInvalid: phone };
  }
  if (link && link.value.trim() && !/^https?:\/\/.+/i.test(link.value.trim())) {
    return { valid: false, message: "Add a full URL starting with http:// or https://.", firstInvalid: link };
  }
  if (services.length && !services.some((input) => input.checked)) {
    return { valid: false, message: "Select at least one service for the quote.", firstInvalid: services[0] };
  }
  if (message && message.value.trim().length < 12) {
    return { valid: false, message: "Please add a few more details in your message.", firstInvalid: message };
  }

  return { valid: true };
}

function serializeForm(form) {
  const payload = {};
  new FormData(form).forEach((value, rawKey) => {
    const key = rawKey.endsWith("[]") ? rawKey.slice(0, -2) : rawKey;
    const clean = typeof value === "string" ? value.trim() : value;
    if (payload[key] === undefined) {
      payload[key] = clean;
    } else {
      payload[key] = Array.isArray(payload[key])
        ? [...payload[key], clean]
        : [payload[key], clean];
    }
  });
  return payload;
}

function setStatus(node, tone, text) {
  if (!node) return;
  node.className = `form-status form-status--${tone}`;
  node.textContent = text;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite);
} else {
  initSite();
}
