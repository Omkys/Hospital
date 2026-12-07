/* Mahaveer Help Desk — a static, rule-based assistant.
   No server, no tracking: every answer comes from the hospital data baked in at build time.
   Source: build/chat.src.js  →  generated into assets/js/chat.js by `node build/build.mjs`. */
(function () {
  "use strict";

  var D = __DATA__;

  var panel = document.getElementById("chat-panel");
  if (!panel) return;
  var log = panel.querySelector(".chat-log");
  var form = panel.querySelector(".chat-form");
  var input = form.querySelector("input");
  var micBtn = panel.querySelector(".chat-mic");
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lastOpener = null;
  var queue = Promise.resolve();

  /* ------------------------------------------------------------ DOM helpers */
  var SVG = "http://www.w3.org/2000/svg";
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(name) {
    var s = document.createElementNS(SVG, "svg");
    s.setAttribute("class", "icon");
    s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS(SVG, "use");
    u.setAttribute("href", "#i-" + name);
    s.appendChild(u);
    return s;
  }
  function link(label, href, o) {
    o = o || {};
    var a = h("a", "btn btn-sm" + (o.cls ? " " + o.cls : ""));
    a.href = href;
    if (o.icon) a.appendChild(icon(o.icon));
    a.appendChild(document.createTextNode(label));
    if (o.external) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }
  function inlineLink(label, href) {
    var a = h("a", "", label);
    a.href = href;
    return a;
  }
  function scrollDown() {
    log.scrollTo({ top: log.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* --------------------------------------------------------- message pieces */
  function bubble(stack, content) {
    var b = h("div", "bubble");
    (Array.isArray(content) ? content : [content]).forEach(function (c) {
      b.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    stack.appendChild(b);
    return b;
  }
  function card(stack, o) {
    var c = h("div", "chat-card" + (o.tone ? " " + o.tone : ""));
    if (o.meta) c.appendChild(h("span", "chat-card-meta", o.meta));
    if (o.title) c.appendChild(h("strong", "chat-card-title", o.title));
    if (o.text) c.appendChild(h("p", "chat-card-text", o.text));
    if (o.actions && o.actions.length) {
      var a = h("div", "chat-card-actions");
      o.actions.forEach(function (x) { a.appendChild(x); });
      c.appendChild(a);
    }
    stack.appendChild(c);
    return c;
  }
  function chips(stack, list) {
    var g = h("div", "chat-chips");
    list.forEach(function (it) {
      var b = h("button", "chat-chip", it.label);
      b.type = "button";
      b.addEventListener("click", function () { ask(it.label, it.run); });
      g.appendChild(b);
    });
    stack.appendChild(g);
  }
  function typing() {
    var row = h("div", "chat-row bot");
    var t = h("div", "typing");
    t.setAttribute("aria-hidden", "true");
    t.appendChild(h("span"));
    t.appendChild(h("span"));
    t.appendChild(h("span"));
    row.appendChild(t);
    log.appendChild(row);
    scrollDown();
    return row;
  }
  function addUser(text) {
    // Only the newest set of quick replies stays on screen.
    Array.prototype.forEach.call(log.querySelectorAll(".chat-chips"), function (c) { c.remove(); });
    var row = h("div", "chat-row user");
    row.appendChild(h("div", "bubble", text));
    log.appendChild(row);
    scrollDown();
  }
  function renderNow(build) {
    var row = h("div", "chat-row bot");
    var stack = h("div", "chat-stack");
    row.appendChild(stack);
    build(stack);
    log.appendChild(row);
    scrollDown();
  }
  function reply(build) {
    var t;
    queue = queue
      .then(function () { t = typing(); return wait(reduce ? 0 : 420 + Math.random() * 260); })
      .then(function () { t.remove(); renderNow(build); });
  }
  function ask(label, run) {
    addUser(label);
    if (run) reply(run); else handle(label);
  }

  /* ----------------------------------------------------------------- data */
  function findDept(name) {
    return D.departments.filter(function (d) { return d.name === name; })[0];
  }
  function doctorsIn(dept) {
    return D.doctors.filter(function (d) { return d.dept === dept; });
  }
  var bookDept = function (d) { return "appointment.html?dept=" + encodeURIComponent(d); };
  var bookDoctor = function (doc) { return "appointment.html?doctor=" + encodeURIComponent(doc.name) + "&dept=" + encodeURIComponent(doc.dept); };
  var wa = function (text) { return "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(text); };
  var callBtn = function (label, href, cls) { return link(label, href, { icon: "phone", cls: cls }); };

  /* --------------------------------------------------------------- answers */
  function greet(s) {
    bubble(s, "Namaste! I can help you find a doctor, a department, timings, health packages or how to book an appointment. What would you like to know?");
    chips(s, MENU);
  }
  function more(s, extra) {
    chips(s, (extra || []).concat([{ label: "Main menu", run: greet }]));
  }

  function bookIntent(s) {
    bubble(s, "Booking is quick: send a request online and our team will confirm your doctor and time. OPD timings vary by doctor.");
    card(s, {
      meta: "Appointments",
      title: "Request an appointment",
      text: "Choose a department, doctor and preferred date.",
      actions: [
        link("Book appointment", "appointment.html", { icon: "calendar", cls: "btn-accent" }),
        callBtn("Call reception", D.reception[0].href, "btn-ghost"),
        link("WhatsApp", wa("Hello, I would like to book an appointment."), { icon: "chat", cls: "btn-ghost", external: true }),
      ],
    });
    more(s, [{ label: "Find a doctor", run: doctorsIntent }, { label: "Departments", run: deptsIntent }]);
  }

  function docCard(s, doc) {
    card(s, {
      meta: doc.dept,
      title: doc.name,
      text: (doc.role ? doc.role + " · " : "") + doc.quals,
      actions: [link("Book appointment", bookDoctor(doc), { icon: "calendar" })],
    });
  }
  function doctorsIntent(s) {
    bubble(s, "Type a doctor's name, a department or a health problem — or pick one of our consultants below.");
    D.doctors.slice(0, 5).forEach(function (doc) { docCard(s, doc); });
    card(s, {
      text: "We have " + D.facts.consultants + " consultants across " + D.departments.length + " specialities.",
      actions: [link("See all doctors", "doctors.html", { icon: "users", cls: "btn-ghost" })],
    });
    more(s, [{ label: "Departments", run: deptsIntent }]);
  }

  function deptsIntent(s) {
    bubble(s, "We have " + D.departments.length + " specialities. Pick a group to explore:");
    chips(s, D.categories.map(function (c) {
      return { label: c.label, run: function (st) { catIntent(st, c); } };
    }));
    card(s, { actions: [link("See all specialities", "specialities.html", { cls: "btn-ghost" })] });
  }
  function catIntent(s, cat) {
    var list = D.departments.filter(function (d) { return d.cat === cat.id; });
    bubble(s, cat.label + " — " + list.length + " specialities. Tap one to learn more:");
    chips(s, list.map(function (d) {
      return { label: d.name, run: function (st) { deptAnswer(st, d, false); } };
    }).concat([{ label: "Other groups", run: deptsIntent }]));
  }
  function deptAnswer(s, d, viaSymptom, noMore) {
    if (viaSymptom) {
      bubble(s, "That is usually looked after by our " + d.name + " team. This is general information, not a diagnosis.");
    }
    var docs = doctorsIn(d.name);
    card(s, {
      meta: d.catLabel,
      title: d.name,
      text: d.desc + (docs.length ? " Consultant" + (docs.length > 1 ? "s" : "") + ": " + docs.map(function (x) { return x.name; }).join(", ") + "." : ""),
      actions: [
        link("Book a visit", bookDept(d.name), { icon: "calendar", cls: "btn-accent" }),
        callBtn("Call", D.reception[0].href, "btn-ghost"),
      ],
    });
    if (!noMore) more(s, [{ label: "Departments", run: deptsIntent }, { label: "Find a doctor", run: doctorsIntent }]);
  }

  function packagesIntent(s) {
    bubble(s, "Our preventive health check-up packages:");
    D.packages.forEach(function (p) {
      card(s, {
        meta: "Health check-up",
        title: p.name,
        text: "₹" + p.price,
        actions: [
          link("Enquire", "appointment.html?package=" + encodeURIComponent(p.name)),
          link("WhatsApp", wa('Hello, I would like to enquire about the "' + p.name + '" (₹' + p.price + ").'"), { icon: "chat", cls: "btn-ghost", external: true }),
        ],
      });
    });
    bubble(s, "Please ask reception for what each package includes.");
    more(s, [{ label: "Book appointment", run: bookIntent }]);
  }

  function timingsIntent(s) {
    bubble(s, "Our emergency department and ICU are open 24×7. OPD timings vary by doctor, so we confirm the slot when you book.");
    card(s, {
      meta: "Timings",
      title: "Emergency & ICU: 24×7",
      text: "Reception: " + D.reception.map(function (r) { return r.label; }).join(" · "),
      actions: [callBtn("Call reception", D.reception[0].href), link("Book appointment", "appointment.html", { icon: "calendar", cls: "btn-ghost" })],
    });
    more(s, [{ label: "Location", run: locationIntent }]);
  }

  function locationIntent(s) {
    card(s, {
      meta: "Address",
      title: "Mahaveer Hospital",
      text: D.address,
      actions: [
        link("Get directions", D.mapsUrl, { icon: "pin", cls: "btn-accent", external: true }),
        callBtn("Call", D.reception[0].href, "btn-ghost"),
      ],
    });
    more(s, [{ label: "Timings", run: timingsIntent }]);
  }

  function facilitiesIntent(s) {
    var f = D.facts;
    bubble(s, "We have " + f.beds + " beds, including " + f.icu + " ICU beds and a " + f.nicu + "-bed NICU, a cath lab, " + f.majorOT + " major and " + f.minorOT + " minor modular operation theatres, and Emergency & Trauma open 24×7. We are a NABH accredited hospital.");
    card(s, { actions: [link("See all facilities", "facilities.html", { cls: "btn-ghost" })] });
    more(s);
  }

  function schemesIntent(s) {
    bubble(s, "We have a limited number of beds reserved under the Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY). For eligibility, insurance or cashless questions, please call reception.");
    card(s, { actions: [callBtn("Call reception", D.reception[0].href)] });
    more(s);
  }

  function contactIntent(s) {
    card(s, {
      meta: "Emergency 24×7",
      title: D.phone,
      actions: [callBtn("Call emergency", D.phoneHref, "btn-emergency")],
    });
    card(s, {
      meta: "Reception",
      title: D.reception.map(function (r) { return r.label; }).join(" · "),
      actions: D.reception.map(function (r, i) { return callBtn("Call " + r.label, r.href, i ? "btn-ghost" : ""); }),
    });
    more(s, [{ label: "Location", run: locationIntent }]);
  }

  function emergencyCard(s) {
    card(s, {
      tone: "alert",
      meta: "Emergency",
      title: "If this is happening now, call immediately",
      text: "Our emergency department and ICU are open 24×7. Do not wait for an appointment.",
      actions: [callBtn("Call " + D.phone, D.phoneHref, "btn-emergency")],
    });
  }

  function fallback(s) {
    bubble(s, "I'm not sure I understood that. I can help with doctors, departments, timings, health packages and appointments — or you can speak to our team directly.");
    chips(s, MENU);
    card(s, { actions: [callBtn("Call reception", D.reception[0].href, "btn-ghost")] });
  }

  var MENU = [
    { label: "Book appointment", run: bookIntent },
    { label: "Find a doctor", run: doctorsIntent },
    { label: "Departments", run: deptsIntent },
    { label: "Health packages", run: packagesIntent },
    { label: "Timings", run: timingsIntent },
    { label: "Location", run: locationIntent },
  ];

  /* ------------------------------------------------------------- matching */
  function norm(t) { return " " + t.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function has(t, kw) {
    var esc = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("\\b" + esc + (kw.length <= 3 ? "\\b" : "")).test(t);
  }
  function hasAny(t, list) { return list.some(function (k) { return has(t, k); }); }

  var ALIASES = [
    ["Medicine & Critical Care", ["medicine", "physician", "critical care"]],
    ["Cardiology", ["cardiolog"]],
    ["Cardiac Surgery (CVTS)", ["cvts", "cardiac surg", "heart surg", "cardiothoracic", "bypass"]],
    ["Neurology", ["neurolog"]],
    ["Neurosurgery", ["neurosurg"]],
    ["Medical Gastroenterology", ["gastro"]],
    ["Surgical Gastroenterology", ["surgical gastro"]],
    ["General & Laparoscopic Surgery", ["general surg", "laparoscop"]],
    ["Orthopaedics, Arthroscopy & Joint Replacement", ["orthop", "arthroscop", "joint replacement", "knee replacement", "hip replacement"]],
    ["Urology", ["urolog"]],
    ["Proctology", ["proctolog"]],
    ["Obstetrics, Gynaecology & Infertility", ["gynae", "gyne", "obstetric", "infertil", "ivf", "maternity"]],
    ["Paediatrics & Neonatology", ["paediatric", "pediatric", "neonat"]],
    ["Ophthalmology", ["ophthal", "eye doctor"]],
    ["ENT (Ear, Nose & Throat)", ["ent"]],
    ["Dental & Orthodontics", ["dental", "dentist", "orthodont"]],
    ["Oral & Maxillofacial Surgery", ["maxillofacial", "oral surg"]],
    ["Dermatology", ["dermat", "skin doctor"]],
    ["Rheumatology", ["rheumat"]],
    ["Medical Oncology", ["oncolog", "chemotherapy", "chemo"]],
    ["Onco Surgery", ["onco surg", "cancer surg"]],
    ["Radiology", ["radiolog", "x ray", "xray", "mri", "ct scan", "sonograph", "ultrasound"]],
    ["Pathology & Microbiology", ["patholog", "microbiolog", "blood test", "lab test", "laborator"]],
    ["Physiotherapy (Physionic Clinic)", ["physio", "physionic"]],
    ["Ayurveda & Panchakarma", ["ayurved", "panchakarma"]],
    ["Homeopathy", ["homeopath", "homoeopath"]],
  ];
  var SYMPTOMS = [
    [["chest pain", "heart", "palpitation", "blood pressure", "bp", "hypertension", "breathless"], ["Cardiology"]],
    [["headache", "migraine", "seizure", "epilepsy", "stroke", "paralysis", "numbness", "dizz", "memory"], ["Neurology"]],
    [["kidney", "urine", "urinary", "prostate"], ["Urology"]],
    [["pile", "fissure", "fistula", "rectal"], ["Proctology"]],
    [["pregnan", "delivery", "period", "menstrual", "fertility", "pcos"], ["Obstetrics, Gynaecology & Infertility"]],
    [["newborn", "baby", "child", "kid", "kids", "vaccin"], ["Paediatrics & Neonatology"]],
    [["eye", "vision", "cataract", "spectacle", "glasses"], ["Ophthalmology"]],
    [["tooth", "teeth", "gum", "cavity", "braces"], ["Dental & Orthodontics"]],
    [["skin", "rash", "acne", "hair", "itch"], ["Dermatology"]],
    [["bone", "fracture", "knee", "joint", "shoulder", "hip", "back pain", "sports injur"], ["Orthopaedics, Arthroscopy & Joint Replacement"]],
    [["ear", "nose", "throat", "sinus", "tonsil", "hearing"], ["ENT (Ear, Nose & Throat)"]],
    [["cancer", "tumour", "tumor", "lump"], ["Medical Oncology", "Onco Surgery"]],
    [["stomach", "acidity", "gas", "liver", "jaundice", "vomit", "constipation", "abdominal"], ["Medical Gastroenterology"]],
    [["hernia", "appendix", "gallstone", "gall bladder"], ["General & Laparoscopic Surgery"]],
    [["arthritis", "autoimmune"], ["Rheumatology"]],
    [["fever", "cold", "cough", "diabetes", "sugar", "thyroid", "infection"], ["Medicine & Critical Care"]],
  ];
  var EMERGENCY = /emergenc|ambulance|accident|heart attack|chest pain|cant breathe|can t breathe|unconscious|heavy bleeding|poison|seizure|stroke|urgent/;

  function matchDoctors(t) {
    return D.doctors.filter(function (d) {
      return d.name.toLowerCase().replace(/^dr\.?\s*/, "").split(/\s+/).some(function (w) {
        return w.length >= 4 && t.indexOf(" " + w.replace(/[^a-z]/g, "")) !== -1;
      });
    });
  }
  function matchAlias(t) {
    for (var i = 0; i < ALIASES.length; i++) {
      if (hasAny(t, ALIASES[i][1])) return findDept(ALIASES[i][0]);
    }
    return null;
  }
  function matchSymptom(t) {
    for (var i = 0; i < SYMPTOMS.length; i++) {
      if (hasAny(t, SYMPTOMS[i][0])) {
        return SYMPTOMS[i][1].map(findDept).filter(Boolean);
      }
    }
    return null;
  }

  function handle(text) {
    var t = norm(text);
    var emergency = EMERGENCY.test(t);
    if (emergency) reply(emergencyCard);

    var docs = matchDoctors(t);
    if (docs.length) {
      reply(function (s) {
        bubble(s, docs.length > 1 ? "Here are the doctors that match:" : "Here is the doctor you asked about:");
        docs.forEach(function (d) { docCard(s, d); });
        more(s);
      });
      return;
    }
    var dept = matchAlias(t);
    if (dept) { reply(function (s) { deptAnswer(s, dept, false); }); return; }

    var sym = matchSymptom(t);
    if (sym && sym.length) {
      reply(function (s) {
        sym.forEach(function (d, i) { deptAnswer(s, d, i === 0, i < sym.length - 1); });
      });
      return;
    }
    if (emergency) return;

    if (/^ (hi|hii|hello|hey|namaste|namaskar|good (morning|afternoon|evening))\b/.test(t)) {
      reply(greet); return;
    }
    if (/thank|dhanyavad|shukriya/.test(t)) {
      reply(function (s) { bubble(s, "You're welcome! Is there anything else I can help you with?"); more(s); });
      return;
    }
    var intent =
      /book|appointment|consult/.test(t) ? bookIntent :
      /package|check ?up|screening|master health|pre ?op/.test(t) ? packagesIntent :
      /scheme|mjpjay|jan arogya|insurance|cashless|mediclaim|government|ayushman/.test(t) ? schemesIntent :
      /\b(icu|nicu|picu|cath|facilit|operation|theat|beds?|nabh)/.test(t) ? facilitiesIntent :
      /timing|hours|\bopen\b|\bopd\b|\btime\b|closed|visiting/.test(t) ? timingsIntent :
      /locat|address|where|direction|\bmap\b|reach|route|jalna|cidco/.test(t) ? locationIntent :
      /phone|contact|call|number|whatsapp|reception|helpline/.test(t) ? contactIntent :
      /doctor|consultant|specialist/.test(t) ? doctorsIntent :
      /department|speciali|service|treatment/.test(t) ? deptsIntent :
      fallback;
    reply(intent);
  }

  /* ---------------------------------------------------------- open / close */
  function open(opener) {
    lastOpener = opener || lastOpener;
    panel.classList.add("open");
    panel.removeAttribute("inert");
    panel.setAttribute("aria-hidden", "false");
    root.classList.add("chat-open");
    Array.prototype.forEach.call(document.querySelectorAll("[data-chat-open]"), function (b) { b.setAttribute("aria-expanded", "true"); });
    if (!log.children.length) renderNow(greet);
    scrollDown();
    if (window.matchMedia("(pointer: fine)").matches) setTimeout(function () { input.focus(); }, 60);
  }
  function close() {
    if (!panel.classList.contains("open")) return;
    stopListening();
    panel.classList.remove("open");
    panel.setAttribute("inert", "");
    panel.setAttribute("aria-hidden", "true");
    root.classList.remove("chat-open");
    Array.prototype.forEach.call(document.querySelectorAll("[data-chat-open]"), function (b) { b.setAttribute("aria-expanded", "false"); });
    if (lastOpener && lastOpener.focus) lastOpener.focus();
  }
  function reset() {
    queue = Promise.resolve();
    log.innerHTML = "";
    renderNow(greet);
  }

  panel.querySelector("[data-chat-close]").addEventListener("click", close);
  panel.querySelector("[data-chat-reset]").addEventListener("click", reset);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) close();
  });

  /* ----------------------------------------------------------- text input */
  function submit(text) {
    text = (text || "").trim();
    if (!text) return;
    input.value = "";
    addUser(text);
    handle(text);
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    submit(input.value);
  });

  /* ---------------------------------------------------------- voice input */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null;
  function stopListening() {
    if (rec) { try { rec.stop(); } catch (e) {} }
  }
  if (SR && micBtn) {
    micBtn.hidden = false;
    micBtn.addEventListener("click", function () {
      if (rec) { stopListening(); return; }
      rec = new SR();
      rec.lang = "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = function () {
        micBtn.classList.add("listening");
        micBtn.setAttribute("aria-label", "Stop listening");
        input.placeholder = "Listening…";
      };
      rec.onresult = function (e) {
        var said = e.results[0] && e.results[0][0] && e.results[0][0].transcript;
        if (said) submit(said);
      };
      rec.onerror = function (e) {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          reply(function (s) { bubble(s, "Microphone access is blocked. Please allow it in your browser, or type your question instead."); });
        }
      };
      rec.onend = function () {
        rec = null;
        micBtn.classList.remove("listening");
        micBtn.setAttribute("aria-label", "Speak your question");
        input.placeholder = "Type a doctor, problem or question…";
      };
      try { rec.start(); } catch (e) { rec = null; }
    });
  }

  window.MHChat = { open: open, close: close };
})();
