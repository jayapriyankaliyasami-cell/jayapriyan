// Small, dependency-free interactions for the portfolio.
const root = document.documentElement;
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector(".theme-toggle");
const backToTop = document.querySelector(".back-to-top");
const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");

// Restore the visitor's theme choice when possible.
try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.dataset.theme = savedTheme;
  }
} catch (error) {
  // The page still works when browser storage is unavailable.
}

function updateThemeButton() {
  const isLight = root.dataset.theme === "light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  updateThemeButton();
  try {
    localStorage.setItem("portfolio-theme", root.dataset.theme);
  } catch (error) {
    // Theme switching remains available for this visit without browser storage.
  }
});

function closeMenu() {
  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("is-open", !isOpen);
});

// Close the small-screen menu after choosing a destination.
document.querySelectorAll(".nav-link, .brand, .scroll-cue").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

// Smooth scrolling for in-page links; CSS provides a no-JavaScript fallback.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
});

// Reveal content as it enters the viewport.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Keep the navigation state and utility buttons in sync with scrolling.
const sections = document.querySelectorAll("main section[id]");
const navItems = document.querySelectorAll(".nav-link");
function updateScrollUI() {
  const scrollY = window.scrollY;
  header.classList.toggle("scrolled", scrollY > 12);
  backToTop.classList.toggle("visible", scrollY > 500);

  let currentSection = "home";
  sections.forEach((section) => {
    if (scrollY + 140 >= section.offsetTop) currentSection = section.id;
  });
  navItems.forEach((link) => {
    const active = link.getAttribute("href") === `#${currentSection}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});

// Use the browser to create a simple, factual one-page resume PDF.
function escapePdfText(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function createResumePdf() {
  const lines = [
    "JAYAPRIYAN",
    "Aspiring Full Stack Developer",
    "",
    "PROFILE",
    "Final-year B.Sc. Computer Science student at Government Arts College",
    "(Autonomous), Kumbakonam. Interested in web technologies and building",
    "creative, user-friendly websites while strengthening programming skills.",
    "",
    "EDUCATION",
    "B.Sc. Computer Science - Final Year",
    "Government Arts College (Autonomous), Kumbakonam",
    "",
    "TECHNICAL SKILLS",
    "HTML5, CSS3, JavaScript (beginner)",
    "Python, Java, MySQL (basics)",
    "Visual Studio Code, Git",
    "",
    "PROJECT INTERESTS",
    "Personal portfolio websites",
    "Student management systems",
    "Responsive web development practice",
    "",
    "CONTACT",
    "Email: jeyapriyankaliyasami@gmail.com",
    "Phone: 9047009646"
  ];
  const textCommands = lines.map((line, index) => {
    const position = index === 0 ? 730 : 730 - index * 27;
    const fontSize = index === 0 ? 22 : (index === 1 ? 13 : 10);
    return `BT /F1 ${fontSize} Tf 58 ${position} Td (${escapePdfText(line)}) Tj ET`;
  }).join("\n");
  const stream = `${textCommands}\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

document.querySelector("#resume-download").addEventListener("click", () => {
  const url = URL.createObjectURL(createResumePdf());
  const download = document.createElement("a");
  download.href = url;
  download.download = "Jayapriyan-Resume.pdf";
  document.body.appendChild(download);
  download.click();
  download.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// If no portrait has been supplied yet, keep the designed initials portrait visible.
const portrait = document.querySelector(".portrait-image");
const portraitWrap = portrait.parentElement;
function showPortraitPlaceholder() {
  portrait.hidden = true;
  portraitWrap.classList.remove("has-photo");
}
function showPortraitImage() {
  portraitWrap.classList.add("has-photo");
}
portrait.addEventListener("error", showPortraitPlaceholder);
portrait.addEventListener("load", showPortraitImage);
if (portrait.complete) {
  if (portrait.naturalWidth === 0) showPortraitPlaceholder();
  else showPortraitImage();
}

// Validate locally and hand the message to the visitor's configured email app.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formFeedback.textContent = "";

  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const recipient = "jeyapriyankaliyasami@gmail.com";
  const subject = String(formData.get("subject")).trim();
  const body = [
    `Name: ${String(formData.get("name")).trim()}`,
    `Email: ${String(formData.get("email")).trim()}`,
    "",
    String(formData.get("message")).trim()
  ].join("\n");
  const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
  formFeedback.textContent = "Your email app should open with the message ready. This website does not store messages.";
});
