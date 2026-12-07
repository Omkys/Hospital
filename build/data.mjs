// All site content lives here. Edit this file, then run:  node build/build.mjs

export const site = {
  name: "Mahaveer Hospital",
  tagline: "A hospital that never stops caring",
  phone: "+91 92601 08108",
  phoneHref: "tel:+919260108108",
  whatsapp: "919260108108", // keep in sync with CONFIG.whatsapp in assets/js/main.js
  reception: [
    { label: "0240 350 5761", href: "tel:02403505761" },
    { label: "0240 353 9438", href: "tel:02403539438" },
  ],
  address: ["Bizz Zone, Connaught Place, CIDCO,", "Jalna Road, Chhatrapati Sambhajinagar,", "Maharashtra 431003"],
  addressLine: "Bizz Zone, Connaught Place, CIDCO, Jalna Road, Chhatrapati Sambhajinagar, Maharashtra 431003",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mahaveer+Hospital+Bizz+Zone+Connaught+Place+CIDCO+Jalna+Road+Chhatrapati+Sambhajinagar",
  timings: "Emergency and ICU open 24×7. OPD timings vary by doctor.",
  rating: { value: "4.9", count: "4,400+", asOf: "Nov 2026" },
  consultants: 65,
  beds: 125,
  icuBeds: 30,
  nicuBeds: 14,
  majorOT: 6,
  minorOT: 3,
};

// icon = id in the SVG sprite (see build.mjs)
// cat: medical | surgical | women-child | diagnostics | therapy
export const categories = [
  { id: "medical", label: "Medical" },
  { id: "surgical", label: "Surgical" },
  { id: "women-child", label: "Women & child" },
  { id: "diagnostics", label: "Diagnostics" },
  { id: "therapy", label: "Therapy & wellness" },
];

export const departments = [
  { name: "Medicine & Critical Care", icon: "stethoscope", cat: "medical", desc: "Adult medicine and round-the-clock intensive care for serious illness." },
  { name: "Cardiology", icon: "heart", cat: "medical", desc: "Heart check-ups, ECG and echo, and treatment for heart disease with cath lab support." },
  { name: "Cardiac Surgery (CVTS)", icon: "heart", cat: "surgical", desc: "Surgery for the heart and the blood vessels of the chest." },
  { name: "Neurology", icon: "brain", cat: "medical", desc: "Care for stroke, epilepsy, headaches and other brain and nerve conditions." },
  { name: "Neurosurgery", icon: "brain", cat: "surgical", desc: "Surgical treatment for problems of the brain, spine and nerves." },
  { name: "Medical Gastroenterology", icon: "gut", cat: "medical", desc: "Treatment for stomach, liver and digestive problems." },
  { name: "Surgical Gastroenterology", icon: "gut", cat: "surgical", desc: "Surgery for the digestive tract, liver and pancreas." },
  { name: "General & Laparoscopic Surgery", icon: "scalpel", cat: "surgical", desc: "Everyday surgical care, including keyhole (laparoscopic) surgery." },
  { name: "Orthopaedics, Arthroscopy & Joint Replacement", icon: "bone", cat: "surgical", desc: "Care for fractures, joint pain and sports injuries, including joint replacement." },
  { name: "Urology", icon: "drop", cat: "surgical", desc: "Treatment for kidney stones, prostate enlargement, urine infections and other urinary tract problems." },
  { name: "Proctology", icon: "shield", cat: "surgical", desc: "Treatment for piles, fissure, fistula and other anal and rectal problems, with care taken to protect privacy." },
  { name: "Obstetrics, Gynaecology & Infertility", icon: "female", cat: "women-child", desc: "Pregnancy care, delivery, women's health and fertility treatment." },
  { name: "Paediatrics & Neonatology", icon: "baby", cat: "women-child", desc: "Care for newborns and children, with a 14-bed NICU for premature and sick babies and a PICU for children who need intensive care." },
  { name: "Ophthalmology", icon: "eye", cat: "medical", desc: "Eye check-ups, cataract surgery and treatment for eye problems caused by diabetes and ageing." },
  { name: "ENT (Ear, Nose & Throat)", icon: "ear", cat: "medical", desc: "Diagnosis and treatment of ear, nose and throat problems." },
  { name: "Dental & Orthodontics", icon: "tooth", cat: "medical", desc: "Treatment for tooth pain, cavities and gum problems, plus dental implants and braces." },
  { name: "Oral & Maxillofacial Surgery", icon: "tooth", cat: "surgical", desc: "Surgery for the jaws, mouth and face, including facial injuries." },
  { name: "Dermatology", icon: "pill", cat: "medical", desc: "Care for skin, hair and nail conditions." },
  { name: "Rheumatology", icon: "bone", cat: "medical", desc: "Treatment for arthritis and other autoimmune and joint conditions." },
  { name: "Medical Oncology", icon: "ribbon", cat: "medical", desc: "Chemotherapy and other medical treatment for cancer." },
  { name: "Onco Surgery", icon: "ribbon", cat: "surgical", desc: "Surgery for cancer." },
  { name: "Radiology", icon: "scan", cat: "diagnostics", desc: "Scans and imaging that help your doctor reach an accurate diagnosis." },
  { name: "Pathology & Microbiology", icon: "flask", cat: "diagnostics", desc: "Laboratory tests to detect, confirm and monitor illness." },
  { name: "Physiotherapy (Physionic Clinic)", icon: "run", cat: "therapy", desc: "Exercise-based recovery after surgery, injury or illness." },
  { name: "Ayurveda & Panchakarma", icon: "leaf", cat: "therapy", desc: "Traditional Ayurvedic care and Panchakarma therapies." },
  { name: "Homeopathy", icon: "pill", cat: "therapy", desc: "Homeopathic consultation and treatment." },
];

// To add a doctor, append an object here and rebuild. `dept` must match a department name above.
export const doctors = [
  { slug: "anant-kulkarni", name: "Dr. Anant Kulkarni", dept: "Medicine & Critical Care", quals: "MBBS, MD (Medicine), PGDHAM, AFIH, LLB, LLM" },
  { slug: "ruturaj-pendkar", name: "Dr. Ruturaj Pendkar", dept: "Urology", quals: "MBBS, MS (General Surgery), MCh (Urology)" },
  { slug: "amol-patil", name: "Dr. Amol Patil", dept: "Cardiology", quals: "MBBS, MD (Medicine), DM (Cardiology)" },
  { slug: "narayan-deshmukh", name: "Dr. Narayan Deshmukh", dept: "Neurology", quals: "MBBS, MD (Medicine), DM (Neurology), FNB (Neurovascular Intervention)" },
  { slug: "mahesh-kedar", name: "Dr. Mahesh H. Kedar", dept: "Cardiac Surgery (CVTS)", role: "Consultant Cardiac Surgeon", quals: "MBBS, MS, FMAS, MCh (CVTS)", isNew: true },
];

export const packages = [
  { name: "Master Health Check-up (Female)", price: "8,000" },
  { name: "Master Health Check-up (Male)", price: "6,600" },
  { name: "Pre-op Fitness — Ortho & Spine with 2D Echo", price: "9,000" },
];

export const faqs = [
  { q: "Is the emergency department open at night?", a: `Yes. Our emergency department and ICU are open 24×7, every day of the year. Call <a href="${site.phoneHref}">${site.phone}</a> and our team will guide you.` },
  { q: "How do I book an appointment?", a: `Use the <a href="appointment.html">online request form</a>, call reception on <a href="tel:02403505761">0240 350 5761</a>, or message us on WhatsApp. OPD timings vary by doctor, so we confirm your slot with you.` },
  { q: "Where is the hospital?", a: `${site.addressLine}. <a href="${site.mapsUrl}" target="_blank" rel="noopener">Get directions</a>.` },
  { q: "Do you accept government health schemes?", a: "Yes — we have a limited number of beds reserved under the Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY). Please call reception to check availability and eligibility." },
];
