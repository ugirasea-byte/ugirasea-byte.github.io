/* Replace only with details Aphrodice has approved for public release. */
const profile = {
  photo: "", // e.g. "images/profile.jpg"
  email: "", // e.g. an approved professional email address
  linkedin: "",
  scholar: "",
  orcid: ""
};

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const menuButton = document.querySelector("#menu-toggle");
const nav = document.querySelector("#navigation");

function applyTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  themeButton.querySelector("span").textContent = dark ? "☀" : "☾";
}
let saved = "";
try { saved = localStorage.getItem("au-theme"); } catch {}
applyTheme(saved === "light" || saved === "dark" ? saved : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try { localStorage.setItem("au-theme", theme); } catch {}
});
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuButton.focus(); }
});
const links = [...nav.querySelectorAll("a")];
links.forEach(link => link.addEventListener("click", () => setMenu(false)));
const sectionIds = links.map(link => link.getAttribute("href").slice(1));
function updateNav() {
  const position = window.scrollY + 120;
  let current = sectionIds[0];
  sectionIds.forEach(id => {
    const section = document.getElementById(id);
    if (section.offsetTop <= position) current = id;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
  links.forEach(link => {
    const active = link.getAttribute("href") === "#" + current;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateNav, {passive:true});
window.addEventListener("resize", updateNav);
updateNav();

if (profile.photo) {
  const photo = document.getElementById("profile-photo");
  photo.addEventListener("load", () => {
    if (photo.getAttribute("src") === profile.photo) {
      photo.alt = "Aphrodice Ugirase";
      document.querySelector(".portrait-note").hidden = true;
    }
  });
  photo.addEventListener("error", () => {
    if (photo.getAttribute("src") !== "images/profile-placeholder.svg") photo.src = "images/profile-placeholder.svg";
  });
  photo.src = profile.photo;
}
if (profile.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
  document.getElementById("email-value").textContent = profile.email;
  const emailLink = document.getElementById("email-link");
  emailLink.href = "mailto:" + profile.email;
  emailLink.hidden = false;
}
const profileLinks = document.getElementById("profile-links");
for (const [label, value] of [["LinkedIn", profile.linkedin], ["Google Scholar", profile.scholar], ["ORCID", profile.orcid]]) {
  if (!value) continue;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") continue;
    const a = document.createElement("a");
    a.className = "text-link";
    a.href = url.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label + " ↗";
    profileLinks.append(a);
  } catch {}
}
if (profileLinks.childElementCount) document.getElementById("profiles-note").hidden = true;
document.getElementById("year").textContent = new Date().getFullYear();
