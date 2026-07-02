/* FC Epalinges — interactions & animations
   Navigation accessible, révélations au scroll (GSAP si dispo, sinon IntersectionObserver),
   compteurs animés, formulaire d'inscription. */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Drawer mobile ---------- */
  var drawer = document.getElementById("drawer");
  var openBtn = document.querySelector(".nav-toggle");
  var lastFocus = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    drawer.removeAttribute("aria-hidden");
    openBtn && openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    var closeBtn = drawer.querySelector(".drawer-close");
    closeBtn && closeBtn.focus();
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    openBtn && openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  if (drawer && openBtn) {
    openBtn.addEventListener("click", openDrawer);
    drawer.querySelector(".drawer-scrim").addEventListener("click", closeDrawer);
    drawer.querySelector(".drawer-close").addEventListener("click", closeDrawer);
    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeDrawer();
    });
  }

  /* ---------- Dropdowns desktop ---------- */
  var ddButtons = Array.prototype.slice.call(document.querySelectorAll("[data-dropdown]"));
  function closeAllDropdowns(except) {
    ddButtons.forEach(function (btn) {
      if (btn === except) return;
      btn.setAttribute("aria-expanded", "false");
      var dd = document.getElementById(btn.getAttribute("aria-controls"));
      dd && dd.classList.remove("is-open");
    });
  }
  ddButtons.forEach(function (btn) {
    var dd = document.getElementById(btn.getAttribute("aria-controls"));
    if (!dd) return;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      closeAllDropdowns(btn);
      btn.setAttribute("aria-expanded", String(!isOpen));
      dd.classList.toggle("is-open", !isOpen);
    });
    // Ouverture au survol (desktop uniquement, pointeur fin)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var hoverTimer;
      var li = btn.parentElement;
      li.addEventListener("mouseenter", function () {
        clearTimeout(hoverTimer);
        closeAllDropdowns(btn);
        btn.setAttribute("aria-expanded", "true");
        dd.classList.add("is-open");
      });
      li.addEventListener("mouseleave", function () {
        hoverTimer = setTimeout(function () {
          btn.setAttribute("aria-expanded", "false");
          dd.classList.remove("is-open");
        }, 180);
      });
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav-list")) closeAllDropdowns(null);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAllDropdowns(null);
  });

  /* ---------- Révélations au scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function gsapReveals() {
    gsap.registerPlugin(ScrollTrigger);
    revealEls.forEach(function (el) {
      var dir = el.getAttribute("data-reveal");
      var from = { opacity: 0, y: 28, x: 0, scale: 1 };
      if (dir === "left") { from.x = -36; from.y = 0; }
      if (dir === "right") { from.x = 36; from.y = 0; }
      if (dir === "zoom") { from.scale = .92; from.y = 0; }
      gsap.fromTo(el, from, {
        opacity: 1, x: 0, y: 0, scale: 1,
        duration: .9, ease: "power3.out",
        delay: parseFloat(el.getAttribute("data-reveal-delay") || 0),
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
    });

    // Stagger automatique pour les grilles
    document.querySelectorAll("[data-stagger]").forEach(function (grid) {
      var items = grid.children;
      gsap.fromTo(items, { opacity: 0, y: 24 }, {
        opacity: 1, y: 0,
        duration: .7, ease: "power3.out", stagger: .06,
        scrollTrigger: { trigger: grid, start: "top 88%", once: true }
      });
    });

    // L'entrée du hero (titre, kicker, boutons) est gérée en pur CSS
    // (@keyframes heroRise / heroFadeUp) : robuste même si le ticker JS est throttlé.
  }

  function ioReveals() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.transition = "opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1)";
          entry.target.style.opacity = "1";
          entry.target.style.transform = "none";
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    document.querySelectorAll("[data-stagger]").forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (child, i) {
        child.style.opacity = "0";
        child.style.transform = "translateY(24px)";
        setTimeout(function () {
          var io2 = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                child.style.transition = "opacity .7s " + (i * 60) + "ms, transform .7s " + (i * 60) + "ms";
                child.style.opacity = "1";
                child.style.transform = "none";
                io2.unobserve(child);
              }
            });
          }, { rootMargin: "0px 0px -8% 0px" });
          io2.observe(child);
        }, 0);
      });
    });
  }

  if (reduceMotion) {
    document.documentElement.classList.add("reveals-done");
  } else if (window.gsap && window.ScrollTrigger) {
    gsapReveals();
  } else if ("IntersectionObserver" in window) {
    ioReveals();
  } else {
    document.documentElement.classList.add("reveals-done");
  }

  /* ---------- Compteurs animés ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        cio.unobserve(el);
        var target = parseInt(el.getAttribute("data-count"), 10);
        var start = null;
        var dur = 1600;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased).toLocaleString("fr-CH");
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: .4 });
    counters.forEach(function (el) { el.textContent = "0"; cio.observe(el); });
  }

  /* ---------- Formulaire d'inscription (mailto dédié) ---------- */
  var form = document.getElementById("inscription-form");
  if (form) {
    function setError(field, show) {
      field.closest(".field").classList.toggle("has-error", show);
    }
    form.querySelectorAll("input[required], select[required]").forEach(function (input) {
      input.addEventListener("blur", function () {
        setError(input, !input.checkValidity());
      });
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("has-error")) {
          setError(input, !input.checkValidity());
        }
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = null;
      form.querySelectorAll("input[required], select[required]").forEach(function (input) {
        var bad = !input.checkValidity();
        setError(input, bad);
        if (bad && !invalid) invalid = input;
      });
      if (invalid) { invalid.focus(); return; }

      var get = function (name) {
        var el = form.elements[name];
        return el ? el.value.trim() : "";
      };
      var sujet = "Inscription au FC Epalinges — " + get("prenom") + " " + get("nom");
      var corps = [
        "Bonjour,",
        "",
        "Je souhaite inscrire un joueur / une joueuse au FC Epalinges :",
        "",
        "Prénom : " + get("prenom"),
        "Nom : " + get("nom"),
        "Date de naissance : " + get("naissance"),
        "A déjà joué en club : " + get("experience"),
        "",
        "Contact (parent ou joueur) :",
        "E-mail : " + get("email"),
        "Téléphone : " + get("telephone"),
        "",
        "Message :",
        get("message") || "—",
        "",
        "Envoyé depuis fcepalinges.ch"
      ].join("\n");

      window.location.href = "mailto:sandrinebotti@yahoo.fr" +
        "?subject=" + encodeURIComponent(sujet) +
        "&body=" + encodeURIComponent(corps);

      var ok = document.getElementById("form-success");
      if (ok) { ok.hidden = false; ok.focus(); }
    });
  }

  /* ---------- Formulaires mailto génériques (ex. sponsoring) ---------- */
  document.querySelectorAll("form[data-mailto]").forEach(function (f) {
    function setError(input, show) {
      var field = input.closest(".field");
      if (field) field.classList.toggle("has-error", show);
    }
    f.querySelectorAll("input[required], select[required]").forEach(function (input) {
      input.addEventListener("blur", function () { setError(input, !input.checkValidity()); });
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("has-error")) setError(input, !input.checkValidity());
      });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = null;
      f.querySelectorAll("input[required], select[required]").forEach(function (input) {
        var bad = !input.checkValidity();
        setError(input, bad);
        if (bad && !invalid) invalid = input;
      });
      if (invalid) { invalid.focus(); return; }

      var lines = ["Bonjour,", ""];
      f.querySelectorAll("input[name], select[name], textarea[name]").forEach(function (el) {
        var val = (el.value || "").trim();
        lines.push(el.getAttribute("name") + " : " + (val || "—"));
      });
      lines.push("", "Envoyé depuis fcepalinges.ch");

      window.location.href = "mailto:" + f.getAttribute("data-mailto") +
        "?subject=" + encodeURIComponent(f.getAttribute("data-subject") || "Contact FC Epalinges") +
        "&body=" + encodeURIComponent(lines.join("\n"));

      var ok = f.querySelector("#form-success") || document.getElementById("form-success");
      if (ok) { ok.hidden = false; ok.focus(); }
    });
  });
})();
