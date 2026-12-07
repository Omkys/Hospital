/* Mahaveer Hospital — tiny vanilla JS. No libraries, loaded with `defer`. */
(function () {
  "use strict";

  // ---------- Site settings (edit these) ----------
  var CONFIG = {
    whatsapp: "919260108108", // international format, no "+" or spaces
    phoneDisplay: "+91 92601 08108",
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Mobile nav ----------
  var toggle = $(".nav-toggle");
  var nav = $("#site-nav");
  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () { setNav(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
  }

  // ---------- Header shadow + scroll progress (one rAF-throttled listener) ----------
  var header = $(".site-header");
  var bar = $(".progress");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (header) header.classList.toggle("scrolled", y > 8);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Reveal on scroll + count-up ----------
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target; return; }
    var start = performance.now(), dur = 1400;
    (function frame(now) {
      var p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$("[data-count]", en.target).forEach(countUp);
        if (en.target.hasAttribute("data-count")) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(countUp);
  }

  // ---------- Card spotlight follows the cursor ----------
  if (window.matchMedia("(hover: hover)").matches && !reduceMotion) {
    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest(".card");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  // ---------- Generic filter (specialities + doctors) ----------
  var filterRoot = $("[data-filter]");
  if (filterRoot) {
    var items = $$("[data-item]", filterRoot);
    var input = $("[data-filter-search]", filterRoot);
    var pills = $$("[data-filter-pill]", filterRoot);
    var empty = $("[data-filter-empty]", filterRoot);
    var countEl = $("[data-filter-count]", filterRoot);
    var active = "all";
    var apply = function () {
      var q = input ? input.value.trim().toLowerCase() : "";
      var shown = 0;
      items.forEach(function (it) {
        var okCat = active === "all" || it.getAttribute("data-cat") === active;
        var okText = !q || it.getAttribute("data-search").indexOf(q) !== -1;
        var show = okCat && okText;
        it.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      if (countEl) countEl.textContent = shown;
    };
    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        active = p.getAttribute("data-filter-pill");
        pills.forEach(function (o) { o.setAttribute("aria-pressed", String(o === p)); });
        apply();
      });
    });
    if (input) input.addEventListener("input", apply);
    var params = new URLSearchParams(location.search);
    if (input && params.get("q")) input.value = params.get("q");
    var dept = params.get("dept");
    if (dept) {
      var match = pills.filter(function (p) { return p.getAttribute("data-filter-pill") === dept; })[0];
      if (match) match.click();
    }
    apply();
  }

  // ---------- Forms: build a WhatsApp message (static site, no server needed) ----------
  function fmtDate(v) {
    if (!v) return "";
    var d = new Date(v + "T00:00:00");
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }
  $$("form[data-whatsapp]").forEach(function (form) {
    var kind = form.getAttribute("data-whatsapp");
    var status = $("[data-form-status]", form.parentNode) || $("[data-form-status]");

    // Date input: no past dates
    var date = $('input[type="date"]', form);
    if (date) {
      var t = new Date();
      date.min = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
    }

    // Prefill from URL (?doctor=..., ?dept=..., ?package=...)
    var params = new URLSearchParams(location.search);
    ["doctor", "dept", "package"].forEach(function (k) {
      var el = form.elements[k];
      var v = params.get(k);
      if (el && v) el.value = v;
    });

    // Doctor list narrows to the chosen department
    var deptSel = form.elements.dept, docSel = form.elements.doctor;
    if (deptSel && docSel && docSel.tagName === "SELECT") {
      var allOpts = $$("option", docSel);
      var narrow = function () {
        var d = deptSel.value;
        allOpts.forEach(function (o) {
          var od = o.getAttribute("data-dept");
          o.hidden = !!(d && od && od !== d);
          o.disabled = o.hidden;
        });
        var cur = docSel.options[docSel.selectedIndex];
        if (cur && cur.disabled) docSel.selectedIndex = 0;
      };
      deptSel.addEventListener("change", narrow);
      docSel.addEventListener("change", function () {
        var o = docSel.options[docSel.selectedIndex];
        var od = o && o.getAttribute("data-dept");
        if (od) deptSel.value = od;
        narrow();
      });
      narrow();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var f = form.elements;
      var lines = [];
      lines.push(kind === "appointment" ? "*Appointment request — Mahaveer Hospital*" : "*Call-back request — Mahaveer Hospital*");
      lines.push("Name: " + f.name.value.trim());
      lines.push("Mobile: " + f.phone.value.trim());
      if (f.package && f.package.value) lines.push("Package: " + f.package.value);
      if (f.dept && f.dept.value) lines.push("Department: " + f.dept.value);
      if (f.doctor && f.doctor.value) lines.push("Doctor: " + f.doctor.value);
      if (f.date && f.date.value) lines.push("Preferred date: " + fmtDate(f.date.value));
      var slot = form.querySelector('input[name="slot"]:checked');
      if (slot) lines.push("Preferred time: " + slot.value);
      if (f.when && f.when.value.trim()) lines.push("Preferred day/time: " + f.when.value.trim());
      if (f.note && f.note.value.trim()) lines.push("Note: " + f.note.value.trim());
      var url = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
      if (status) {
        status.hidden = false;
        status.focus && status.focus();
      }
    });
  });

  // ---------- Help desk chat (script is loaded when the browser is idle, or on first click) ----------
  var chatBtns = $$("[data-chat-open]");
  if (chatBtns.length) {
    var chatReady = null;
    var loadChat = function () {
      if (!chatReady) {
        chatReady = new Promise(function (resolve, reject) {
          var s = document.createElement("script");
          s.src = "assets/js/chat.js";
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      return chatReady;
    };
    chatBtns.forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        loadChat()
          .then(function () { window.MHChat.open(btn); })
          .catch(function () { window.open(btn.href, "_blank", "noopener"); }); // fallback: WhatsApp
      });
    });
    var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 2500); };
    window.addEventListener("load", function () { idle(loadChat); });
    // Deep link: any page + "#chat" opens the help desk
    if (location.hash === "#chat") loadChat().then(function () { window.MHChat.open(chatBtns[0]); });
  }

  // ---------- Footer year ----------
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
