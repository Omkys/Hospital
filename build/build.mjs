// Generates the static site into /public (what Vercel deploys).
//   node build/build.mjs
import { writeFileSync, readFileSync, mkdirSync, cpSync, rmSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { site, categories, departments, doctors, packages, faqs } from "./data.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "public");

/* ---------------------------------------------------------------- helpers */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const q = encodeURIComponent;
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
let rv = 0; // reveal helper: staggers siblings
const r = (i = 0, kind = "") => `data-reveal${kind ? `="${kind}"` : ""} style="--d:${i}"`;
const initials = (name) => {
  const p = name.replace(/^Dr\.?\s*/i, "").split(/\s+/);
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
};
const words = (parts) => {
  let i = 0;
  return parts
    .map(([text, cls]) =>
      text
        .split(" ")
        .map((w) => `<span class="w${cls ? " " + cls : ""}" style="--i:${i++}">${w}</span>`)
        .join(" ")
    )
    .join(" ");
};
const wa = (text) => `https://wa.me/${site.whatsapp}?text=${q(text)}`;

/* ------------------------------------------------------------- SVG assets */
const logoMark = (cls = "brand-mark") => `<svg class="${cls}" viewBox="0 0 56 50" role="img" aria-label="Mahaveer Hospital logo"><path d="M28 3a6 6 0 0 0 0 12z" fill="var(--mark-a,#2a1260)"/><path d="M28 3a6 6 0 0 1 0 12z" fill="var(--mark-b,#9d1a5c)"/><path d="M2 17C16 14 26 22 28 36v13H2z" fill="var(--mark-a,#2a1260)"/><path d="M54 17C40 14 30 22 28 36v13h26z" fill="var(--mark-b,#9d1a5c)"/><path d="M28 24c5 5 6 16 0 25-6-9-5-20 0-25z" fill="var(--mark-c,#5e1659)" opacity=".9"/></svg>`;
const brand = (light = false) =>
  `<a class="brand" href="index.html" aria-label="${site.name} — home"${light ? ' style="--mark-a:#c9b6ff;--mark-b:#e2559f;--mark-c:#8a2d86"' : ""}>${logoMark()}<span class="brand-text"><span class="brand-name">Mahaveer</span><span class="brand-sub">Hospital</span></span></a>`;

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></symbol>
<symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17.5h2"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/></symbol>
<symbol id="i-shield-check" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.500 3 8.200 7 10 4-1.800 7-5.500 7-10V6z"/><path d="m9 12 2.200 2.200L15.500 10"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/></symbol>
<symbol id="i-pulse" viewBox="0 0 24 24"><path d="M2 12h4l2.500-6 4 12 2.500-6H22"/></symbol>
<symbol id="i-clipboard" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 4V3h6v1M9 12.500l2 2 4-4.500"/></symbol>
<symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 7M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 21s-8.500-5-8.500-11.500A4.800 4.800 0 0 1 12 6.800a4.800 4.800 0 0 1 8.500 2.700C20.500 16 12 21 12 21z"/><path d="M6 12h3l1.500-2.500 2 5L14 12h4"/></symbol>
<symbol id="i-brain" viewBox="0 0 24 24"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 2.500 2.500 0 0 0 3-2V6a2 2 0 0 0-3-2z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 2.500 2.500 0 0 1-3-2"/><path d="M9 9.500h1.500M13.500 14.500H15"/></symbol>
<symbol id="i-bone" viewBox="0 0 24 24"><path d="m7 17 10-10"/><circle cx="5.500" cy="15.500" r="2"/><circle cx="8.500" cy="18.500" r="2"/><circle cx="15.500" cy="5.500" r="2"/><circle cx="18.500" cy="8.500" r="2"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-tooth" viewBox="0 0 24 24"><path d="M7.500 3.500c-2.700 0-4.500 2-4.500 4.700 0 2.200 1 3.300 1.600 5.300.6 2.600.6 7.500 2.400 7.500 1.600 0 1.400-4.500 3-4.500h2c1.600 0 1.400 4.500 3 4.500 1.800 0 1.800-4.900 2.400-7.500.6-2 1.600-3.100 1.600-5.300 0-2.700-1.800-4.700-4.500-4.700-1.800 0-2.700 1-4.500 1s-2.700-1-4.500-1z"/></symbol>
<symbol id="i-baby" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 5c0-1.500 1-2.500 2.500-2.500M9 12.500v.01M15 12.500v.01M9.500 16c.8.700 1.600 1 2.500 1s1.700-.3 2.500-1"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/><path d="M9.500 14.500a2.500 2.500 0 0 0 2.500 2.500"/></symbol>
<symbol id="i-stethoscope" viewBox="0 0 24 24"><path d="M6 3v6a4 4 0 0 0 8 0V3M4.500 3H8M12 3h3.500"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/></symbol>
<symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5.500 9.500A2 2 0 0 0 6.200 21h11.600a2 2 0 0 0 1.700-2.500L14 9V3"/><path d="M7.500 15h9"/></symbol>
<symbol id="i-scan" viewBox="0 0 24 24"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z"/><path d="M5 19c3-5 6-8 10-10"/></symbol>
<symbol id="i-ribbon" viewBox="0 0 24 24"><path d="M12 3c3 0 5 2 5 4.500 0 3-3 5-5 9-2-4-5-6-5-9C7 5 9 3 12 3z"/><path d="m9.500 14-3 7 4-2 1.500 2M14.500 14l3 7-4-2"/></symbol>
<symbol id="i-scalpel" viewBox="0 0 24 24"><path d="m4 20 11-11"/><path d="m13 5 6 6 2-2.500-5.500-5.500z"/><path d="M4 20l3-.5"/></symbol>
<symbol id="i-ear" viewBox="0 0 24 24"><path d="M7 9.500a5 5 0 0 1 10 0c0 3-2.500 4-3.500 6a3 3 0 0 1-6 .5"/><path d="M10 9.500a2 2 0 0 1 4 0"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.500 3 8.200 7 10 4-1.800 7-5.500 7-10V6z"/></symbol>
<symbol id="i-run" viewBox="0 0 24 24"><circle cx="14" cy="4.500" r="2"/><path d="m9 21 3-6-3-3 2-4.500 4 2 3 1M12 15l3 2 1 4"/></symbol>
<symbol id="i-pill" viewBox="0 0 24 24"><path d="M10.500 20.500a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z"/><path d="m8.500 8.500 7 7"/></symbol>
<symbol id="i-female" viewBox="0 0 24 24"><circle cx="12" cy="8.500" r="5"/><path d="M12 13.500V21M9 18h6"/></symbol>
<symbol id="i-gut" viewBox="0 0 24 24"><path d="M8 3v5a5 5 0 0 0 5 5h.5a4 4 0 0 1 0 8H11"/><path d="M13 3v3"/><circle cx="8" cy="3" r=".5"/></symbol>
<symbol id="i-bed" viewBox="0 0 24 24"><path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.500" r="1.800"/></symbol>
<symbol id="i-cross" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></symbol>
<symbol id="i-theatre" viewBox="0 0 24 24"><path d="M4 8h16M7 8l-1.500 4M17 8l1.500 4M9 20v-5h6v5"/><path d="M12 3v5"/><path d="M5 12h14"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M10 20v-6h4v6"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M3.500 20.500 5 16a8.500 8.500 0 1 1 3 3z"/><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500l1-1.500-2-1-1 .8a4 4 0 0 1-1.800-1.800l.8-1-1-2z"/></symbol>
<symbol id="i-mic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-refresh" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.300 5.700M20 4v7h-7"/></symbol>
<symbol id="i-alert" viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 10v4.500M12 17.500v.01"/></symbol>
</defs></svg>`;

/* ---------------------------------------------------------------- layout */
const nav = [
  ["index.html", "Home"],
  ["about.html", "About"],
  ["specialities.html", "Specialities"],
  ["doctors.html", "Doctors"],
  ["facilities.html", "Facilities"],
  ["contact.html", "Contact"],
];

function layout({ file, title, desc, body, extraHead = "" }) {
  const full = file === "index.html" ? `${site.name} — Multispeciality hospital, Chhatrapati Sambhajinagar` : `${title} — ${site.name}`;
  const footerDepts = departments.slice(0, 8);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#2a1260">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="${site.name}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js")</script>
<link rel="stylesheet" href="assets/css/style.css">
${extraHead}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
${sprite}
<div class="topbar"><div class="container"><span style="display:inline-flex;align-items:center;gap:.5rem"><i class="live-dot"></i>Emergency 24×7</span><a href="${site.phoneHref}">${icon("phone")}${site.phone}</a></div></div>
<header class="site-header">
  <div class="container">
    ${brand()}
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span></button>
    <nav class="nav" id="site-nav" aria-label="Main">
      ${nav.map(([href, label]) => `<a href="${href}"${href === file ? ' aria-current="page"' : ""}>${label}</a>`).join("\n      ")}
      <a class="btn btn-accent btn-sm" href="appointment.html"${file === "appointment.html" ? ' aria-current="page"' : ""}>Book appointment</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        ${brand(true)}
        <p class="motto" lang="mr"><span>सेवा</span><span>स्वास्थ्य</span><span>शांती</span><span>प्रेम</span></p>
        <p style="max-width:34ch;font-size:.95rem">${site.address.join(" ")}</p>
        <a class="btn btn-emergency" href="${site.phoneHref}">${icon("phone")}Emergency ${site.phone}</a>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>
          ${nav.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("\n          ")}
          <li><a href="appointment.html">Book appointment</a></li>
          <li><a href="index.html#packages">Health packages</a></li>
        </ul>
      </div>
      <div>
        <h4>Departments</h4>
        <ul>
          ${footerDepts.map((d) => `<li><a href="appointment.html?dept=${q(d.name)}">${esc(d.name)}</a></li>`).join("\n          ")}
          <li><a href="specialities.html"><strong style="color:#fff">All ${departments.length} specialities →</strong></a></li>
        </ul>
      </div>
      <div class="footer-contact">
        <h4>Contact</h4>
        <p><strong>Emergency 24×7</strong><a href="${site.phoneHref}">${site.phone}</a></p>
        <p><strong>Reception</strong>${site.reception.map((p) => `<a href="${p.href}">${p.label}</a>`).join(" · ")}</p>
        <p><strong>Timings</strong>${site.timings}</p>
        <p><a href="${site.mapsUrl}" target="_blank" rel="noopener" style="color:#fff;border-bottom:1px solid var(--magenta-bright)">Get directions</a></p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> ${site.name}, Chhatrapati Sambhajinagar. All rights reserved.</span>
      <span>Information on this website is general and is not a substitute for medical advice.</span>
    </div>
  </div>
</footer>
<a class="fab" href="${wa("Hello, I have a question about Mahaveer Hospital.")}" data-chat-open aria-haspopup="dialog" aria-controls="chat-panel">${icon("chat")}Chat with us</a>
<div class="mobile-bar">
  <a class="sos" href="${site.phoneHref}">${icon("phone")}Emergency</a>
  <a class="primary" href="appointment.html">${icon("calendar")}Book</a>
  <a href="${wa("Hello, I have a question about Mahaveer Hospital.")}" data-chat-open aria-haspopup="dialog" aria-controls="chat-panel">${icon("chat")}Chat</a>
</div>
<section class="chat" id="chat-panel" role="dialog" aria-label="Mahaveer Help Desk" aria-hidden="true" inert>
  <header class="chat-head">
    <span class="chat-avatar">${logoMark("chat-avatar-mark")}</span>
    <div class="chat-head-text"><strong>Mahaveer Help Desk</strong><span>Doctors, departments, timings &amp; appointments</span></div>
    <button class="chat-icon-btn" type="button" data-chat-reset aria-label="Restart conversation">${icon("refresh")}</button>
    <button class="chat-icon-btn" type="button" data-chat-close aria-label="Close chat">${icon("x")}</button>
  </header>
  <div class="chat-log" role="log" aria-live="polite" aria-label="Conversation"></div>
  <p class="chat-note">For information only — not medical advice. In an emergency call <a href="${site.phoneHref}">${site.phone}</a>.</p>
  <form class="chat-form" autocomplete="off">
    <input type="text" name="message" aria-label="Type your question" placeholder="Type a doctor, problem or question…" enterkeyhint="send">
    <button class="chat-mic" type="button" aria-label="Speak your question" hidden>${icon("mic")}</button>
    <button class="chat-send" type="submit" aria-label="Send message">${icon("send")}</button>
  </form>
</section>
<script src="assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------- components */
const ecgDeco = `<svg class="ecg-deco" viewBox="0 0 520 120" aria-hidden="true"><path pathLength="900" d="M0 70H170l20 0 16-32 22 66 22-90 22 68 14-12H520"/></svg>`;

const pageHero = ({ crumb, eyebrow, title, lead }) => `
<section class="page-hero">
  <div class="aurora" aria-hidden="true"></div>
  <div class="container">
    <span class="eyebrow">${eyebrow}</span>
    <h1>${title}</h1>
    <p class="lead">${lead}</p>
    ${ecgDeco}
  </div>
</section>`;

const sectionHead = ({ eyebrow, title, lead, link }) => `
<div class="section-head">
  <div ${r()}>
    <span class="eyebrow">${eyebrow}</span>
    <h2 class="h2">${title}</h2>
    ${lead ? `<p class="lead">${lead}</p>` : ""}
  </div>
  ${link ? `<a class="text-link" href="${link[0]}" ${r(1)}>${link[1]}${icon("arrow")}</a>` : ""}
</div>`;

const deptCard = (d, i = 0) => {
  const cat = categories.find((c) => c.id === d.cat).label;
  return `<a class="card dept-card" href="appointment.html?dept=${q(d.name)}" data-item data-cat="${d.cat}" data-search="${esc((d.name + " " + d.desc + " " + cat).toLowerCase())}" ${r(i % 4)}>
  <span class="icon-tile">${icon(d.icon)}</span>
  <span class="dept-tag">${cat}</span>
  <h3>${esc(d.name)}</h3>
  <p>${esc(d.desc)}</p>
  <span class="go">Book a visit ${icon("arrow")}</span>
</a>`;
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const docCard = (d, i = 0) => `<article class="card doc-card" data-item data-cat="${slugify(d.dept)}" data-search="${esc((d.name + " " + d.dept + " " + (d.role || "") + " " + d.quals).toLowerCase())}" ${r(i % 3)}>
  <div class="doc-photo"><span class="doc-initials" aria-hidden="true">${initials(d.name)}</span>${d.isNew ? '<span class="doc-badge">New doctor</span>' : ""}</div>
  <div class="doc-body">
    <span class="doc-dept">${esc(d.dept)}</span>
    <h3>${esc(d.name)}</h3>
    ${d.role ? `<p class="doc-role">${esc(d.role)}</p>` : ""}
    <p class="doc-quals">${esc(d.quals)}</p>
    <a class="btn btn-sm" href="appointment.html?doctor=${q(d.name)}&amp;dept=${q(d.dept)}">Book appointment ${icon("arrow", "icon-arrow")}</a>
  </div>
</article>`;

const packageCard = (p, i) => `<article class="card pkg" ${r(i)}>
  <span class="icon-tile">${icon("clipboard")}</span>
  <h3 class="h3">${esc(p.name)}</h3>
  <div class="price">₹${p.price}</div>
  <div class="actions">
    <a class="btn btn-sm" href="appointment.html?package=${q(p.name)}">Enquire</a>
    <a class="btn btn-sm btn-ghost" href="${wa(`Hello, I would like to enquire about the "${p.name}" (₹${p.price}).`)}" target="_blank" rel="noopener">${icon("chat")}WhatsApp</a>
  </div>
</article>`;

const faqBlock = `<div class="faq" ${r()}>
${faqs.map((f) => `  <details><summary>${f.q}</summary><div class="answer">${f.a}</div></details>`).join("\n")}
</div>`;

const journey = `<div class="journey" data-reveal>
  <div class="step"><span class="dot">${icon("pulse")}</span><h3>Arrive</h3><p>Emergency team ready at the door, 24×7</p></div>
  <div class="step"><span class="dot">${icon("scan")}</span><h3>Diagnose</h3><p>Specialists, scans and tests under one roof</p></div>
  <div class="step"><span class="dot">${icon("heart")}</span><h3>Treat</h3><p>ICU, NICU, cath lab and modular operation theatres</p></div>
  <div class="step"><span class="dot">${icon("run")}</span><h3>Recover</h3><p>Nursing care, physiotherapy and a close watch</p></div>
  <div class="step"><span class="dot">${icon("home")}</span><h3>Home</h3><p>Clear advice and follow-up with your doctor</p></div>
</div>`;

const stats = (items) => `<div class="stats" data-reveal>
${items.map(([n, label]) => `  <div class="stat"><b data-count="${n}">${n}</b><span>${label}</span></div>`).join("\n")}
</div>`;

const cta = (title = "Need to see a doctor?", text = "Request an appointment in a minute. Our team will call to confirm your slot.") => `
<section class="container cta">
  <div class="cta-inner" ${r(0, "scale")}>
    <div style="position:relative;z-index:1"><h2 class="h2">${title}</h2><p>${text}</p></div>
    <div class="actions">
      <a class="btn btn-light btn-lg" href="appointment.html">${icon("calendar")}Book appointment</a>
      <a class="btn btn-ghost-light btn-lg" href="${site.phoneHref}">${icon("phone")}${site.phone}</a>
    </div>
  </div>
</section>`;

const deptOptions = `<option value="">Not sure — guide me</option>${departments.map((d) => `<option>${esc(d.name)}</option>`).join("")}`;

/* ------------------------------------------------------------------ pages */
const pages = {};

// ---- HOME
pages["index.html"] = layout({
  file: "index.html",
  title: "Home",
  desc: `Mahaveer Hospital on Jalna Road, Chhatrapati Sambhajinagar — emergency 24×7, ICU, NICU, cath lab and modular operation theatres with ${site.consultants} consultants across ${departments.length} specialities.`,
  extraHead: `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Hospital",
    name: site.name,
    telephone: site.phone,
    address: { "@type": "PostalAddress", streetAddress: "Bizz Zone, Connaught Place, CIDCO, Jalna Road", addressLocality: "Chhatrapati Sambhajinagar", addressRegion: "Maharashtra", postalCode: "431003", addressCountry: "IN" },
    openingHours: "Mo-Su 00:00-24:00",
    aggregateRating: { "@type": "AggregateRating", ratingValue: site.rating.value, reviewCount: "4400" },
  })}</script>`,
  body: `
<section class="hero">
  <div class="aurora" aria-hidden="true"></div>
  <div class="container hero-grid">
    <div>
      <span class="eyebrow">Multispeciality hospital · CIDCO, Chhatrapati Sambhajinagar</span>
      <h1 class="h1">${words([["A hospital that"], ["never stops caring", "italic-accent"]])}</h1>
      <p class="lead">Day and night, our doctors, nurses and staff work to save lives, heal and bring patients home — with emergency, ICU, NICU, cath lab and modular operation theatres on Jalna Road.</p>
      <form class="search" action="doctors.html" method="get" role="search">
        ${icon("search")}
        <label class="sr-only" for="hero-q">Search a doctor, department or problem</label>
        <input id="hero-q" name="q" type="search" placeholder="Search a doctor, department or problem" autocomplete="off">
        <button class="btn btn-sm" type="submit">Search</button>
      </form>
      <div class="hero-actions">
        <a class="btn btn-accent btn-lg" href="appointment.html">${icon("calendar")}Book appointment</a>
        <a class="btn btn-emergency btn-lg" href="${site.phoneHref}">${icon("phone")}Emergency</a>
      </div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="ring r3"></div><div class="ring"></div><div class="ring r2"></div>
      <div class="orb"><span style="--mark-a:#fff;--mark-b:#f4a6cf;--mark-c:#c4478f;display:contents">${logoMark("orb-mark")}</span></div>
      <div class="orb-clip"><svg class="ecg" viewBox="0 0 400 100"><path pathLength="700" d="M0 60H110l20 0 15-30 20 62 20-84 20 62 13-10H400"/></svg></div>
      <div class="chip c1">${icon("pulse")}<span><b>24×7</b>Emergency &amp; ICU</span></div>
      <div class="chip c2">${icon("users")}<span><b>${site.consultants}</b>Consultants</span></div>
      <div class="chip c3">${icon("shield-check")}<span><b>NABH</b>Accredited hospital</span></div>
    </div>
  </div>
</section>

<section class="quick" aria-label="Quick actions">
  <div class="container quick-grid">
    <a class="card" href="doctors.html" ${r(0)}><span class="icon-tile">${icon("search")}</span><span><strong>Find a doctor</strong><span>${site.consultants} consultants</span></span></a>
    <a class="card" href="appointment.html" ${r(1)}><span class="icon-tile">${icon("calendar")}</span><span><strong>Book appointment</strong><span>Choose a date online</span></span></a>
    <a class="card" href="#packages" ${r(2)}><span class="icon-tile">${icon("clipboard")}</span><span><strong>Health check-ups</strong><span>Packages and tests</span></span></a>
    <a class="card emergency" href="${site.phoneHref}" ${r(3)}><span class="icon-tile">${icon("pulse")}</span><span><strong>Emergency</strong><span>${site.phone}</span></span></a>
  </div>
</section>

<div class="marquee" aria-hidden="true" style="margin-top:3.5rem">
  <div class="marquee-track">
    ${[0, 1].map(() => departments.map((d) => `<span>${icon(d.icon)}${esc(d.name)}</span>`).join("")).join("")}
  </div>
</div>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: "Specialities", title: "Expert care across every department", lead: `${departments.length} specialities, one hospital — so you rarely need to go anywhere else.`, link: ["specialities.html", "All specialities"] })}
    <div class="grid grid-4">
      ${["Cardiology", "Neurology", "Paediatrics & Neonatology", "Orthopaedics, Arthroscopy & Joint Replacement", "Urology", "Obstetrics, Gynaecology & Infertility", "Ophthalmology", "Medicine & Critical Care"].map((n, i) => deptCard(departments.find((d) => d.name === n), i)).join("\n      ")}
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="container">
    ${sectionHead({ eyebrow: "Your stay", title: "From arrival to home", lead: "What happens from the moment you arrive to the day you go home." })}
    ${journey}
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: "Our consultants", title: "Meet our doctors", lead: "Search by name, department or health problem, then book a visit.", link: ["doctors.html", `All ${site.consultants} doctors`] })}
    <div class="doc-scroller">
      ${doctors.map((d, i) => docCard(d, i)).join("\n      ")}
    </div>
  </div>
</section>

<section class="section band-dark">
  <div class="container">
    <div ${r()}>
      <span class="eyebrow">Facilities</span>
      <h2 class="h2">Built for serious care</h2>
      <p class="lead">Critical care, newborn intensive care and operation theatres under one roof on Jalna Road.</p>
    </div>
    ${stats([[site.beds, "Beds"], [site.icuBeds, "ICU beds"], [site.nicuBeds, "NICU beds"], [site.majorOT, "Major modular operation theatres"], [site.minorOT, "Minor operation theatres"]])}
    <div class="badge-row" ${r()}><span class="badge">${icon("shield-check")}NABH accredited hospital</span><span class="badge">${icon("pulse")}Emergency &amp; Trauma open 24×7</span></div>
    <p style="margin-top:2rem" ${r(1)}><a class="btn btn-light" href="facilities.html">Explore facilities ${icon("arrow", "icon-arrow")}</a></p>
  </div>
</section>

<section class="section" id="packages">
  <div class="container">
    ${sectionHead({ eyebrow: "Preventive care", title: "Health check-up packages", lead: "Preventive check-ups that find problems early, when they are easier to treat." })}
    <div class="grid grid-3">${packages.map(packageCard).join("")}</div>
  </div>
</section>

<section class="section section-tint">
  <div class="container">
    ${sectionHead({ eyebrow: "Trusted locally", title: "Trusted by families across Marathwada", lead: "What patients say on Google, and the schemes we support." })}
    <div class="trust-grid">
      <div class="card" ${r(0)}>
        <div class="rating">
          <span class="g" aria-hidden="true">G</span>
          <div>
            <small style="color:var(--muted)">Google rating</small>
            <div style="display:flex;align-items:center;gap:.8rem"><big>${site.rating.value}</big><span class="stars" aria-label="5 star rating">${icon("star")}${icon("star")}${icon("star")}${icon("star")}${icon("star")}</span></div>
          </div>
        </div>
        <p style="margin-top:1rem;font-weight:600;color:var(--indigo)">${site.rating.count} Google reviews</p>
        <p style="color:var(--muted);font-size:.9rem">as of ${site.rating.asOf}</p>
        <a class="btn btn-sm" style="margin-top:1.2rem" href="${site.mapsUrl}" target="_blank" rel="noopener">${icon("pin")}See us on Google Maps</a>
      </div>
      <div class="card scheme" ${r(1)}>
        <span class="icon-tile">${icon("shield-check")}</span>
        <div>
          <h3 class="h3">Government health schemes</h3>
          <p style="color:var(--muted);margin-top:.5rem">Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY) — limited beds reserved.</p>
          <p style="margin-top:1rem"><a class="text-link" href="contact.html">Ask reception about eligibility${icon("arrow")}</a></p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container faq-layout">
    <div ${r(0, "left")}>
      <span class="eyebrow">Help</span>
      <h2 class="h2">Common questions</h2>
      <p class="lead">Quick answers for patients and families. Still unsure? Our team is a call away.</p>
      <p style="margin-top:1.6rem"><a class="btn btn-ghost" href="${site.phoneHref}">${icon("phone")}${site.phone}</a></p>
    </div>
    ${faqBlock}
  </div>
</section>
${cta()}
`,
});

// ---- ABOUT
pages["about.html"] = layout({
  file: "about.html",
  title: "About us",
  desc: `About ${site.name}: a NABH accredited multispeciality hospital on Jalna Road, Chhatrapati Sambhajinagar, built around seva, swasthya, shanti and prem.`,
  body: `
${pageHero({ crumb: "About", eyebrow: "About us", title: `A hospital that <span class="italic-accent">never stops</span> caring`, lead: "Mahaveer Hospital is a multispeciality hospital at CIDCO on Jalna Road. Day and night, our doctors, nurses and staff work to save lives, heal and bring patients home." })}

<section class="section">
  <div class="container split">
    <div ${r(0, "left")}>
      <span class="eyebrow">Who we are</span>
      <h2 class="h2">Specialists, intensive care and surgery under one roof</h2>
      <p class="lead">We bring ${site.consultants} consultants across ${departments.length} specialities together with emergency care, ICU, NICU, a cath lab and modular operation theatres, so families get answers and treatment in the same place.</p>
      <ul class="feature-list">
        <li>${icon("check")}<span><strong>Emergency &amp; ICU open 24×7</strong> — a team ready at the door, every day.</span></li>
        <li>${icon("check")}<span><strong>${site.beds} beds</strong> including ${site.icuBeds} ICU beds and a ${site.nicuBeds}-bed NICU.</span></li>
        <li>${icon("check")}<span><strong>NABH accredited</strong> hospital.</span></li>
        <li>${icon("check")}<span><strong>Clear advice and follow-up</strong> with your doctor after you go home.</span></li>
      </ul>
      <p style="margin-top:2rem"><a class="btn btn-accent" href="doctors.html">Meet our doctors ${icon("arrow", "icon-arrow")}</a></p>
    </div>
    <div class="about-visual" ${r(1, "right")} aria-hidden="true">
      <span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
      <div class="quote">“A hospital that never stops caring.”<small>Mahaveer Hospital · Jalna Road</small></div>
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="container">
    ${sectionHead({ eyebrow: "What guides us", title: `<span lang="mr">सेवा · स्वास्थ्य · शांती · प्रेम</span>`, lead: "Four words behind everything we do." })}
    <div class="grid grid-4 values">
      ${[
        ["सेवा", "Seva", "Emergency care, day and night."],
        ["स्वास्थ्य", "Swasthya", "Specialists across every department."],
        ["शांती", "Shanti", "Calm, clear communication when you need it most."],
        ["प्रेम", "Prem", "Compassion for every patient and every family."],
      ]
        .map(([m, l, t], i) => `<div class="card value-card" ${r(i)}><span class="value-word" lang="mr">${m}</span><span class="value-latin">${l}</span><p>${t}</p></div>`)
        .join("\n      ")}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: "Your stay", title: "From arrival to home", lead: "What happens from the moment you arrive to the day you go home." })}
    ${journey}
  </div>
</section>

<section class="section section-tint">
  <div class="container split">
    <div ${r(0, "left")}>
      <span class="eyebrow">Access for everyone</span>
      <h2 class="h2">Government health schemes</h2>
      <p class="lead">We have a limited number of beds reserved under the Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY). Call reception to check availability and eligibility.</p>
      <p style="margin-top:1.6rem"><a class="btn" href="contact.html">${icon("phone")}Contact reception</a></p>
    </div>
    <div class="card" ${r(1, "right")}>
      <div class="rating">
        <span class="g" aria-hidden="true">G</span>
        <div><div style="display:flex;align-items:center;gap:.8rem"><big>${site.rating.value}</big><span class="stars" aria-label="5 star rating">${icon("star")}${icon("star")}${icon("star")}${icon("star")}${icon("star")}</span></div></div>
      </div>
      <p style="margin-top:1rem;font-weight:600;color:var(--indigo)">${site.rating.count} Google reviews</p>
      <p style="color:var(--muted);font-size:.9rem">as of ${site.rating.asOf}</p>
    </div>
  </div>
</section>
${cta()}
`,
});

// ---- SPECIALITIES
pages["specialities.html"] = layout({
  file: "specialities.html",
  title: "Specialities",
  desc: `Explore all ${departments.length} specialities at ${site.name}, from cardiology, neurology and orthopaedics to paediatrics, oncology and physiotherapy.`,
  body: `
${pageHero({ crumb: "Specialities", eyebrow: "Departments", title: "Specialities for every need", lead: `${departments.length} departments, from emergency and critical care to everyday check-ups. Find yours and book a visit.` })}
<section class="section" style="padding-top:1rem">
  <div class="container" data-filter>
    <div class="filters" ${r()}>
      <label class="search">${icon("search")}<span class="sr-only">Search specialities</span><input type="search" data-filter-search placeholder="Search a speciality or problem" autocomplete="off"></label>
      <div class="pills" role="group" aria-label="Filter by type">
        <button class="pill" type="button" data-filter-pill="all" aria-pressed="true">All</button>
        ${categories.map((c) => `<button class="pill" type="button" data-filter-pill="${c.id}" aria-pressed="false">${c.label}</button>`).join("\n        ")}
      </div>
    </div>
    <p style="color:var(--muted);margin-bottom:1.2rem" aria-live="polite">Showing <strong data-filter-count>${departments.length}</strong> specialities</p>
    <div class="grid grid-3">
      ${departments.map((d, i) => deptCard(d, i)).join("\n      ")}
    </div>
    <div class="empty-state" data-filter-empty hidden>
      <h3 class="h3">No match found</h3>
      <p style="margin-top:.5rem">Not sure where to go? <a class="text-link" href="${site.phoneHref}">Call ${site.phone}</a> and we will guide you.</p>
    </div>
  </div>
</section>
${cta("Not sure which specialist?", "Tell us your problem and our team will guide you to the right doctor.")}
`,
});

// ---- DOCTORS
const doctorDepts = [...new Map(doctors.map((d) => [d.dept, d])).values()];
pages["doctors.html"] = layout({
  file: "doctors.html",
  title: "Doctors",
  desc: `Find a consultant at ${site.name}. Search by name, department or health problem, then book a visit.`,
  body: `
${pageHero({ crumb: "Doctors", eyebrow: "Our consultants", title: "Find your doctor", lead: "Search by name, department or health problem, then book a visit." })}
<section class="section" style="padding-top:1rem">
  <div class="container" data-filter>
    <div class="filters" ${r()}>
      <label class="search">${icon("search")}<span class="sr-only">Search doctors</span><input type="search" data-filter-search placeholder="Search by name, department or problem" autocomplete="off"></label>
      <div class="pills" role="group" aria-label="Filter by department">
        <button class="pill" type="button" data-filter-pill="all" aria-pressed="true">All</button>
        ${doctorDepts.map((d) => `<button class="pill" type="button" data-filter-pill="${slugify(d.dept)}" aria-pressed="false">${esc(d.dept)}</button>`).join("\n        ")}
      </div>
    </div>
    <p style="color:var(--muted);margin-bottom:1.2rem" aria-live="polite">Showing <strong data-filter-count>${doctors.length}</strong> doctors</p>
    <div class="grid grid-4">
      ${doctors.map((d, i) => docCard(d, i)).join("\n      ")}
    </div>
    <div class="empty-state" data-filter-empty hidden>
      <h3 class="h3">No doctor matches that search</h3>
      <p style="margin-top:.5rem">Try a department name, or <a class="text-link" href="${site.phoneHref}">call ${site.phone}</a> and we will find the right consultant.</p>
    </div>
    <div class="note-card" ${r()}>${icon("alert")}<p><strong>Looking for a specific consultant?</strong> Our ${site.consultants} consultants cover ${departments.length} specialities. Call reception on <a class="text-link" href="tel:02403505761">0240 350 5761</a> and we will help you book the right doctor.</p></div>
  </div>
</section>
${cta()}
`,
});

// ---- FACILITIES
const facilities = [
  ["cross", "Emergency & Trauma", "Open 24×7", "A trained emergency team ready at the door, day and night."],
  ["heart", "Cath Lab", "Heart & blood vessel procedures", "Diagnosis and treatment of heart and blood vessel conditions."],
  ["bed", "Intensive Care Unit (ICU)", `${site.icuBeds} beds`, "Round-the-clock monitoring and intensive care for critically ill patients."],
  ["baby", "Neonatal Intensive Care (NICU)", `${site.nicuBeds} beds`, "Specialised care for premature and sick newborn babies."],
  ["baby", "Paediatric ICU (PICU)", "For children", "Intensive care for children who need close monitoring."],
  ["theatre", "Modular Operation Theatres", `${site.majorOT} major + ${site.minorOT} minor`, "Modular theatres for major and minor surgery."],
  ["scan", "Radiology", "Scans & imaging", "Imaging that helps your doctor reach an accurate diagnosis."],
  ["flask", "Pathology & Microbiology", "Laboratory", "Laboratory tests to detect, confirm and monitor illness."],
  ["run", "Physionic Clinic", "Physiotherapy", "Exercise-based recovery after surgery, injury or illness."],
];
pages["facilities.html"] = layout({
  file: "facilities.html",
  title: "Facilities",
  desc: `${site.name} facilities: ${site.beds} beds, ${site.icuBeds} ICU beds, ${site.nicuBeds}-bed NICU, cath lab, ${site.majorOT} major modular operation theatres and 24×7 emergency care.`,
  body: `
${pageHero({ crumb: "Facilities", eyebrow: "Infrastructure", title: "Built for serious care", lead: "Critical care, newborn intensive care and operation theatres under one roof on Jalna Road." })}
<section class="section band-dark" style="padding-block:clamp(3rem,6vw,4.5rem)">
  <div class="container">
    ${stats([[site.beds, "Beds"], [site.icuBeds, "ICU beds"], [site.nicuBeds, "NICU beds"], [site.majorOT, "Major modular operation theatres"], [site.minorOT, "Minor operation theatres"]])}
    <div class="badge-row" ${r()}><span class="badge">${icon("shield-check")}NABH accredited hospital</span></div>
  </div>
</section>
<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: "What we offer", title: "Everything your treatment needs", lead: "Emergency, diagnostics, surgery and recovery — all in one building." })}
    <div class="grid grid-3">
      ${facilities
        .map(([ic, name, meta, text], i) => `<article class="card facility-card" ${r(i % 3)}><span class="icon-tile">${icon(ic)}</span><span class="meta">${meta}</span><h3 class="h3">${name}</h3><p>${text}</p></article>`)
        .join("\n      ")}
    </div>
  </div>
</section>
<section class="section section-tint">
  <div class="container">
    ${sectionHead({ eyebrow: "Your stay", title: "From arrival to home", lead: "What happens from the moment you arrive to the day you go home." })}
    ${journey}
  </div>
</section>
${cta("Planning a visit?", "Book a consultation, or call us if you need help finding the right department.")}
`,
});

// ---- CONTACT
pages["contact.html"] = layout({
  file: "contact.html",
  title: "Contact & directions",
  desc: `Contact ${site.name} — emergency ${site.phone}, reception 0240 350 5761, and directions to our hospital on Jalna Road, Chhatrapati Sambhajinagar.`,
  body: `
${pageHero({ crumb: "Contact", eyebrow: "Visit us or call", title: "We are here, day and night", lead: "Call us, visit us, or request a call back and our team will get in touch." })}
<section class="section" style="padding-top:1rem">
  <div class="container layout-2">
    <div class="aside-stack">
      <div class="card" ${r(0, "left")}>
        <div class="info-list">
          <div class="info-item"><span class="icon-tile">${icon("pulse")}</span><div><small>Emergency 24×7</small><a class="val" href="${site.phoneHref}">${site.phone}</a></div></div>
          <div class="info-item"><span class="icon-tile">${icon("pin")}</span><div><small>Address</small><p class="val" style="font-weight:500">${site.addressLine}</p><a class="text-link" style="margin-top:.5rem" href="${site.mapsUrl}" target="_blank" rel="noopener">Get directions${icon("arrow")}</a></div></div>
          <div class="info-item"><span class="icon-tile">${icon("phone")}</span><div><small>Reception</small>${site.reception.map((p) => `<a class="val" href="${p.href}">${p.label}</a>`).join(" &nbsp;·&nbsp; ")}</div></div>
          <div class="info-item"><span class="icon-tile">${icon("clock")}</span><div><small>Timings</small><p class="val" style="font-weight:500">${site.timings}</p></div></div>
        </div>
      </div>
      <div class="card map-card" ${r(1, "left")}>
        <div>
          <div class="pin">${icon("pin")}</div>
          <h3 class="h3">Mahaveer Hospital</h3>
          <p style="color:var(--muted);margin:.4rem 0 1.2rem">Connaught Place, CIDCO, Jalna Road</p>
          <a class="btn" href="${site.mapsUrl}" target="_blank" rel="noopener">${icon("pin")}Open in Google Maps</a>
        </div>
      </div>
    </div>
    <div ${r(0, "right")}>
      <div class="card form-card">
        <h2 class="h3" style="font-size:1.7rem">Request a call back</h2>
        <p style="color:var(--muted);margin:.4rem 0 1.4rem">Share a few details and we will call you.</p>
        <form data-whatsapp="callback" novalidate>
          <div class="form-grid">
            <div class="field"><label for="c-name">Patient name</label><input id="c-name" name="name" required autocomplete="name"></div>
            <div class="field"><label for="c-phone">Mobile number</label><input id="c-phone" name="phone" type="tel" inputmode="tel" required pattern="\\+?[0-9 ]{10,16}" autocomplete="tel" placeholder="10-digit number"></div>
            <div class="field"><label for="c-dept">Department or doctor</label><select id="c-dept" name="dept">${deptOptions}</select></div>
            <div class="field"><label for="c-when">Preferred day or time</label><input id="c-when" name="when" placeholder="e.g. Monday morning"></div>
            <div class="field full"><label for="c-note">Tell us briefly <span class="opt">(optional)</span></label><textarea id="c-note" name="note"></textarea></div>
          </div>
          <div class="form-foot"><button class="btn btn-accent btn-lg" type="submit">${icon("chat")}Request call back</button><small>Opens WhatsApp with your details ready to send. Your number is only used to call you back.</small></div>
        </form>
        <div class="form-status" data-form-status hidden tabindex="-1" role="status">Thank you — tap <strong>Send</strong> in WhatsApp and our team will call you back. For emergencies, call <a href="${site.phoneHref}"><strong>${site.phone}</strong></a>.</div>
      </div>
    </div>
  </div>
</section>
`,
});

// ---- APPOINTMENT
pages["appointment.html"] = layout({
  file: "appointment.html",
  title: "Book appointment",
  desc: `Request an appointment at ${site.name}. Choose a department, doctor and preferred date — our team will confirm your slot.`,
  body: `
${pageHero({ crumb: "Book appointment", eyebrow: "Appointments", title: "Book your visit", lead: "Choose a department, a doctor and a date. Our team will confirm your slot with you." })}
<section class="section" style="padding-top:1rem">
  <div class="container layout-2">
    <div ${r(0, "left")}>
      <div class="card form-card">
        <form data-whatsapp="appointment" novalidate>
          <div class="form-grid">
            <div class="field"><label for="a-name">Patient name</label><input id="a-name" name="name" required autocomplete="name"></div>
            <div class="field"><label for="a-phone">Mobile number</label><input id="a-phone" name="phone" type="tel" inputmode="tel" required pattern="\\+?[0-9 ]{10,16}" autocomplete="tel" placeholder="10-digit number"></div>
            <div class="field"><label for="a-dept">Department</label><select id="a-dept" name="dept">${deptOptions}</select></div>
            <div class="field"><label for="a-doctor">Doctor <span class="opt">(optional)</span></label><select id="a-doctor" name="doctor"><option value="">Any available doctor</option>${doctors.map((d) => `<option value="${esc(d.name)}" data-dept="${esc(d.dept)}">${esc(d.name)} — ${esc(d.dept)}</option>`).join("")}</select></div>
            <div class="field"><label for="a-date">Preferred date</label><input id="a-date" name="date" type="date" required></div>
            <div class="field"><span class="label-like" style="font-size:.86rem;font-weight:600;color:var(--indigo)" id="slot-label">Preferred time</span>
              <div class="slots" role="radiogroup" aria-labelledby="slot-label">
                <input type="radio" name="slot" id="s1" value="Morning" checked><label for="s1">Morning</label>
                <input type="radio" name="slot" id="s2" value="Afternoon"><label for="s2">Afternoon</label>
                <input type="radio" name="slot" id="s3" value="Evening"><label for="s3">Evening</label>
              </div>
            </div>
            <div class="field full"><label for="a-package">Health check-up package <span class="opt">(optional)</span></label><select id="a-package" name="package"><option value="">None — doctor consultation</option>${packages.map((p) => `<option value="${esc(p.name)}">${esc(p.name)} — ₹${p.price}</option>`).join("")}</select></div>
            <div class="field full"><label for="a-note">Tell us briefly <span class="opt">(optional)</span></label><textarea id="a-note" name="note" placeholder="Symptoms, existing reports, or anything we should know"></textarea></div>
          </div>
          <div class="form-foot"><button class="btn btn-accent btn-lg" type="submit">${icon("calendar")}Request appointment</button><small>Opens WhatsApp with your request ready to send. OPD timings vary by doctor, so we confirm your slot.</small></div>
        </form>
        <div class="form-status" data-form-status hidden tabindex="-1" role="status">Thank you — tap <strong>Send</strong> in WhatsApp and our team will confirm your appointment. Prefer to talk? Call <a href="tel:02403505761"><strong>0240 350 5761</strong></a>.</div>
      </div>
    </div>
    <div class="aside-stack" ${r(0, "right")}>
      <div class="card">
        <h2 class="h3">How booking works</h2>
        <ol class="steps-list">
          <li><div><strong>Send your request</strong><span>Fill in the form — it takes about a minute.</span></div></li>
          <li><div><strong>We confirm your slot</strong><span>Our team contacts you to confirm the doctor and time.</span></div></li>
          <li><div><strong>Visit the hospital</strong><span>Bring previous reports. Reception is on Jalna Road, CIDCO.</span></div></li>
        </ol>
      </div>
      <div class="alert">
        <h3>${icon("alert")}Is it an emergency?</h3>
        <p>Do not wait for an appointment. Our emergency department is open 24×7.</p>
        <a class="btn btn-emergency" href="${site.phoneHref}">${icon("phone")}Call ${site.phone}</a>
      </div>
      <div class="card">
        <h3 class="h3">Prefer to talk?</h3>
        <p style="color:var(--muted);margin:.5rem 0 1rem">${site.reception.map((p) => `<a class="text-link" style="border:0" href="${p.href}">${p.label}</a>`).join(" · ")}</p>
        <p style="color:var(--muted);font-size:.93rem">${site.timings}</p>
      </div>
    </div>
  </div>
</section>
`,
});

/* ------------------------------------------------------------------ output */
rmSync(out, { recursive: true, force: true });
mkdirSync(resolve(out, "assets/js"), { recursive: true });

// Copy source assets (CSS, fonts, main.js) into the deploy folder
cpSync(resolve(root, "assets"), resolve(out, "assets"), {
  recursive: true,
  filter: (src) => !src.replace(/\\/g, "/").endsWith("assets/js/chat.js"), // regenerated below
});

for (const [file, html] of Object.entries(pages)) writeFileSync(resolve(out, file), html);

// Help-desk assistant: bake the current hospital data into the deploy copy of chat.js
const chatData = {
  phone: site.phone,
  phoneHref: site.phoneHref,
  whatsapp: site.whatsapp,
  reception: site.reception,
  address: site.addressLine,
  mapsUrl: site.mapsUrl,
  facts: { beds: site.beds, icu: site.icuBeds, nicu: site.nicuBeds, majorOT: site.majorOT, minorOT: site.minorOT, consultants: site.consultants },
  categories,
  departments: departments.map((d) => ({ name: d.name, desc: d.desc, cat: d.cat, catLabel: categories.find((c) => c.id === d.cat).label })),
  doctors: doctors.map((d) => ({ name: d.name, dept: d.dept, role: d.role || "", quals: d.quals })),
  packages,
};
const chatSrc = readFileSync(resolve(root, "build/chat.src.js"), "utf8");
writeFileSync(resolve(out, "assets/js/chat.js"), chatSrc.replace("__DATA__", () => JSON.stringify(chatData)));

writeFileSync(
  resolve(out, "assets/favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 50"><path d="M28 3a6 6 0 0 0 0 12z" fill="#2a1260"/><path d="M28 3a6 6 0 0 1 0 12z" fill="#9d1a5c"/><path d="M2 17C16 14 26 22 28 36v13H2z" fill="#2a1260"/><path d="M54 17C40 14 30 22 28 36v13h26z" fill="#9d1a5c"/><path d="M28 24c5 5 6 16 0 25-6-9-5-20 0-25z" fill="#5e1659" opacity=".9"/></svg>`
);

// Drop any leftover HTML in the project root from earlier builds (site lives in /public now)
for (const f of readdirSync(root)) {
  if (f.endsWith(".html")) rmSync(resolve(root, f), { force: true });
}

console.log(`Built ${Object.keys(pages).length} pages → public/`);
