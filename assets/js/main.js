/* ══════════════════════════════════════════
   DEBARANJAN BEHERA — Personal Website JS
   ══════════════════════════════════════════ */

/* ── Navbar scroll effect ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── Mobile hamburger ── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('active');
});
// Close on nav link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
  });
});

/* ── Active nav link on scroll ── */
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      allNavLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => observer.observe(s));

/* ── Dynamic Years of Experience (Career start: Feb 2014) ── */
function getExperienceYears() {
  const careerStart = new Date(2014, 1, 1); // Feb 2014 (Infosys)
  const now = new Date();
  const diffMs = now - careerStart;
  return Math.max(12, Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25)));
}
const expYears = getExperienceYears();
document.querySelectorAll('.exp-years').forEach(el => {
  el.textContent = expYears;
});
const impactExpEl = document.getElementById('impact-exp-num');
if (impactExpEl) {
  impactExpEl.dataset.target = expYears;
}

/* ── Typed text effect ── */
const phrases = [
  'Technical Architect',
  'Azure Data Engineer',
  'Databricks Specialist',
  'PySpark Developer',
  'Data Platform Architect',
  `Technical Lead – ${expYears}+ Years`
];
let phraseIndex = 0;
let charIndex   = 0;
let isDeleting  = false;
const typedEl   = document.getElementById('typed');

function type() {
  if (!typedEl) return;
  const current = phrases[phraseIndex];

  if (isDeleting) {
    typedEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
  } else {
    typedEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
  }

  let speed = isDeleting ? 50 : 90;

  if (!isDeleting && charIndex === current.length) {
    speed = 1800; // pause at end
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    speed = 300;
  }

  setTimeout(type, speed);
}
setTimeout(type, 600);

/* ── Scroll-reveal (AOS-lite) ── */
function initAOS() {
  const items = document.querySelectorAll('[data-aos]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  items.forEach(item => revealObserver.observe(item));
}
initAOS();

/* ── Counter animation ── */
function animateCount(el, target, duration = 1800) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    // keep suffix (+ or %) that may be inside a <span>
    const spans = el.querySelectorAll('span');
    const suffix = spans.length ? spans[0].outerHTML : '';
    el.childNodes[0].textContent = Math.floor(start);
    if (Math.floor(start) >= target) clearInterval(timer);
  }, 16);
}

const impactCards = document.querySelectorAll('.impact-num[data-target]');
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCount(el, target);
      countObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
impactCards.forEach(c => countObserver.observe(c));

/* ── Footer year ── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Contact form handler ── */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn  = document.getElementById('submit-btn');
  const form = document.getElementById('contact-form');
  const name    = document.getElementById('name').value;
  const email   = document.getElementById('email').value;
  const subject = document.getElementById('subject') ? document.getElementById('subject').value : '';
  const message = document.getElementById('message').value;

  // Open mailto as fallback (works without backend)
  const mailtoBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  const mailtoSubj = encodeURIComponent(subject || `Message from ${name} via your website`);
  window.open(`mailto:debaranjanb1991@gmail.com?subject=${mailtoSubj}&body=${mailtoBody}`, '_blank');

  btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
  btn.style.background = '#22c55e';
  btn.style.borderColor = '#22c55e';

  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    btn.style.background = '';
    btn.style.borderColor = '';
    form.reset();
  }, 3500);
}

/* ── Smooth scroll for all anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── Skill pill hover sparkle (subtle) ── */
document.querySelectorAll('.skill-pills span, .job-tags span').forEach(pill => {
  pill.addEventListener('mouseenter', () => {
    pill.style.transform = 'translateY(-2px) scale(1.04)';
  });
  pill.addEventListener('mouseleave', () => {
    pill.style.transform = '';
  });
});

/* ── GitHub stats loader ── */
async function loadGitHubStats(username) {
  if (!username || username === 'YOUR_GITHUB') return;
  try {
    const res  = await fetch(`https://api.github.com/users/${username}`);
    const data = await res.json();
    const repoEl = document.getElementById('stat-repos');
    const follEl = document.getElementById('stat-followers');
    if (repoEl && data.public_repos !== undefined) repoEl.textContent = data.public_repos;
    if (follEl && data.followers !== undefined) follEl.textContent = data.followers;

    // Load repos to sum stars
    const reposRes  = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
    const repos     = await reposRes.json();
    const totalStars = Array.isArray(repos) ? repos.reduce((s, r) => s + r.stargazers_count, 0) : '–';
    const starEl = document.getElementById('stat-stars');
    if (starEl) starEl.textContent = totalStars;
  } catch (_) {}
}
loadGitHubStats('debaguddu');
