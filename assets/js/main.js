/* ══════════════════════════════════════════
   DEBARANJAN BEHERA — Personal Website JS
   ══════════════════════════════════════════ */

/* ── Theme Toggle (Dark-first + Optional Light) ── */
const themeToggle = document.getElementById('theme-toggle');
function syncThemeIcon() {
  if (!themeToggle) return;
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  themeToggle.innerHTML = isLight
    ? '<i class="fas fa-moon" aria-hidden="true"></i>'
    : '<i class="fas fa-sun" aria-hidden="true"></i>';
  themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
}
syncThemeIcon();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('theme', 'dark'); } catch (_) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      try { localStorage.setItem('theme', 'light'); } catch (_) {}
    }
    syncThemeIcon();
  });
}

/* ── Mobile hamburger ── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });
}

/* ── Active nav link on scroll ── */
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      allNavLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));

/* ── Dynamic Years of Experience (Career start: Feb 2014) ── */
function getExperienceYears() {
  const careerStart = new Date(2014, 1, 1); // Feb 2014 (Infosys)
  const now = new Date();
  return Math.max(12, Math.floor((now - careerStart) / (1000 * 60 * 60 * 24 * 365.25)));
}
const expYears = getExperienceYears();
document.querySelectorAll('.exp-years').forEach(el => {
  el.textContent = expYears;
});
const impactExpEl = document.getElementById('impact-exp-num');
if (impactExpEl) {
  impactExpEl.dataset.target = expYears;
  if (impactExpEl.firstChild && impactExpEl.firstChild.nodeType === Node.TEXT_NODE) {
    impactExpEl.firstChild.textContent = expYears;
  }
}

/* ── Typed text effect (respects prefers-reduced-motion) ── */
const phrases = [
  'Technical Architect, Cloud & Data Platforms',
  'Azure & Databricks Specialist',
  'AWS & Multi-Cloud Data Architect',
  `Technical Leader – ${expYears}+ Years`
];
const typedEl = document.getElementById('typed');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typedEl && !reducedMotion) {
  let phraseIndex = 0;
  let charIndex   = phrases[0].length;
  let isDeleting  = true;

  function type() {
    const current = phrases[phraseIndex];
    if (isDeleting) {
      charIndex--;
      typedEl.textContent = current.substring(0, charIndex);
    } else {
      charIndex++;
      typedEl.textContent = current.substring(0, charIndex);
    }

    let speed = isDeleting ? 40 : 75;
    if (!isDeleting && charIndex === current.length) {
      speed = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      speed = 260;
    }
    setTimeout(type, speed);
  }
  setTimeout(type, 1800);
}

/* ── Footer year ── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Contact form handler ── */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn     = document.getElementById('submit-btn');
  const form    = document.getElementById('contact-form');
  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject') ? document.getElementById('subject').value.trim() : '';
  const message = document.getElementById('message').value.trim();

  const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  const mailtoSubj = encodeURIComponent(subject || `Message from ${name} via debaguddu.github.io`);
  window.open(`mailto:debaranjanb1991@gmail.com?subject=${mailtoSubj}&body=${mailtoBody}`, '_blank');

  btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Opening Email Client...';
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i> Send Message';
    form.reset();
  }, 3000);
}

/* ── Smooth scroll for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const hash = a.getAttribute('href');
    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });
});

/* ── GitHub stats loader ── */
async function loadGitHubStats(username) {
  if (!username) return;
  try {
    const res = await fetch(`https://api.github.com/users/${username}`);
    if (!res.ok) return;
    const data = await res.json();
    const repoEl = document.getElementById('stat-repos');
    if (repoEl && data.public_repos !== undefined) repoEl.textContent = data.public_repos;

    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
    if (!reposRes.ok) return;
    const repos = await reposRes.json();
    const totalStars = Array.isArray(repos) ? repos.reduce((s, r) => s + r.stargazers_count, 0) : '–';
    const starEl = document.getElementById('stat-stars');
    if (starEl) starEl.textContent = totalStars;
  } catch (_) {}
}
loadGitHubStats('debaguddu');
