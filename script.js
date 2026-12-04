/* =========================================================
   Oui landing page: interactions + waitlist submission
   ========================================================= */

/**
 * Paste your Google Apps Script Web App URL here
 * (Deploy > New deployment > Web app > copy the URL ending in /exec).
 * See apps-script/README.md for setup steps.
 */
const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbyYn7wjnEPX_iKprpSPDRRBEYVj0VXLlutFE8gRSME6Qz8sRfVldTOC0bWYACQj91hQ/exec";

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Footer year
  $("#year").textContent = new Date().getFullYear();

  // Nav border on scroll
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Toggle between the two forms ----------
  const toggle = $(".toggle");
  const toggleBtns = $$(".toggle-btn");
  const forms = { fitness: $("#form-fitness"), venue: $("#form-venue") };
  const success = $(".success");

  function showForm(type) {
    toggle.dataset.active = type;
    toggleBtns.forEach((b) => {
      const on = b.dataset.target === type;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on);
    });
    Object.entries(forms).forEach(([key, f]) => f.classList.toggle("active", key === type));
    success.hidden = true;
    toggle.hidden = false;
  }

  toggleBtns.forEach((b) => b.addEventListener("click", () => showForm(b.dataset.target)));

  // CTAs elsewhere on the page that preselect a form
  $$("[data-pick]").forEach((a) =>
    a.addEventListener("click", () => showForm(a.dataset.pick))
  );

  // ---------- Validation ----------
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function validate(form) {
    let firstBad = null;
    const mark = (el, bad) => {
      el.classList.toggle("invalid", bad);
      if (bad && !firstBad) firstBad = el;
    };

    $$("[required]", form).forEach((input) => {
      if (input.type === "checkbox") {
        mark(input.closest(".consent"), !input.checked);
      } else {
        const v = input.value.trim();
        mark(input, !v || (input.type === "email" && !emailOk(v)));
      }
    });

    // Fitness form: at least one tracker
    if (form.dataset.type === "fitness") {
      const fs = $$("input[name='trackers']", form)[0].closest(".chips-field");
      mark(fs, !$$("input[name='trackers']:checked", form).length);
    }

    if (firstBad) {
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      const focusable = firstBad.matches("input,select,textarea") ? firstBad : $("input", firstBad);
      focusable && focusable.focus({ preventScroll: true });
    }
    return !firstBad;
  }

  // Clear error styling as people fix things
  document.addEventListener("input", (e) => {
    const el = e.target;
    el.classList.remove("invalid");
    el.closest(".consent, .chips-field")?.classList.remove("invalid");
  });
  document.addEventListener("change", (e) => {
    e.target.closest(".consent, .chips-field")?.classList.remove("invalid");
  });

  // ---------- Submit ----------
  function serialize(form) {
    const fd = new FormData(form);
    const out = new URLSearchParams();
    const seen = new Set();
    for (const key of fd.keys()) {
      if (seen.has(key)) continue;
      seen.add(key);
      // Multi-select checkboxes become one comma-separated cell
      out.append(key, fd.getAll(key).map((v) => String(v).trim()).join(", "));
    }
    out.append("type", form.dataset.type === "fitness" ? "Fitness fanatic" : "Restaurant / cafe");
    out.append("page", location.href);
    out.append("user_agent", navigator.userAgent);
    return out;
  }

  Object.values(forms).forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $(".form-msg", form);
      msg.textContent = "";
      msg.classList.remove("error");

      if (!validate(form)) {
        msg.textContent = "Please fill in the highlighted fields.";
        msg.classList.add("error");
        return;
      }

      // Honeypot: bots fill hidden fields, so pretend it worked
      if ($(".hp", form).value) return done(form);

      const btn = $("button[type='submit']", form);
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Adding you…";

      try {
        if (!SHEET_ENDPOINT.startsWith("https://")) {
          throw new Error("SHEET_ENDPOINT is not set in script.js");
        }
        // Apps Script web apps don't send CORS headers, so use no-cors.
        // The response is opaque, so a successful fetch means it was sent.
        await fetch(SHEET_ENDPOINT, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
          body: serialize(form).toString(),
        });
        done(form);
      } catch (err) {
        console.error(err);
        msg.textContent = "Something went wrong. Please try again in a moment.";
        msg.classList.add("error");
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  });

  function done(form) {
    const isVenue = form.dataset.type === "venue";
    $(".success-text", success).textContent = isVenue
      ? "Thanks! Someone from the Oui team will be in touch soon to talk about partnering."
      : "We'll email you as soon as Oui launches near you. Time to go for a run 🏃";
    form.reset();
    form.classList.remove("active");
    toggle.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("#another").addEventListener("click", () => showForm(toggle.dataset.active || "fitness"));

  showForm("fitness");
})();
