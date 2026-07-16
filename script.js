/* ============================================================
   THEME
   ============================================================ */

const html     = document.documentElement;
const themeBtn = document.getElementById('themeBtn');

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

// Detect system preference on first visit
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  applyTheme(savedTheme);
} else {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

themeBtn.addEventListener('click', () => {
  applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});


/* ============================================================
   NAVIGATION — scroll state + active link
   ============================================================ */

const nav    = document.getElementById('nav');
const navLinks = document.querySelectorAll('.nav-link');

function updateNav() {
  nav.classList.toggle('is-scrolled', window.scrollY > 12);
}

// Highlight the nav link whose section is in view
const sections = document.querySelectorAll('section[id]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
      });
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));


/* ============================================================
   MOBILE DRAWER
   ============================================================ */

const hamburger = document.getElementById('hamburger');
const drawer    = document.getElementById('drawer');
let drawerOpen  = false;

function setDrawer(open) {
  drawerOpen = open;
  hamburger.classList.toggle('is-open', open);
  drawer.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  hamburger.setAttribute('aria-expanded', String(open));
}

hamburger.addEventListener('click', () => setDrawer(!drawerOpen));

document.querySelectorAll('.drawer-link').forEach(link => {
  link.addEventListener('click', () => setDrawer(false));
});

// Close on outside click
document.addEventListener('click', e => {
  if (drawerOpen && !drawer.contains(e.target) && !hamburger.contains(e.target)) {
    setDrawer(false);
  }
});


/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */

const progressBar = document.getElementById('scrollProgress');

function updateProgress() {
  const scrollTop  = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(progress, 100)}%`;
}


/* ============================================================
   BACK TO TOP
   ============================================================ */

const topBtn = document.getElementById('topBtn');

function updateTopBtn() {
  topBtn.classList.toggle('is-visible', window.scrollY > 600);
}

topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ============================================================
   SCROLL HANDLER (single rAF loop)
   ============================================================ */

let rafPending = false;

function onScroll() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    updateNav();
    updateProgress();
    updateTopBtn();
    rafPending = false;
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
updateNav();
updateProgress();


/* ============================================================
   REVEAL ANIMATIONS
   ============================================================ */

// Pre-assign staggered delays for grid children
const staggerSelectors = [
  '.work-grid',
  '.highlights-grid',
  '.stack-grid',
  '.contact-links',
  '.about-content',
  '.hero-body',
];

staggerSelectors.forEach(sel => {
  const container = document.querySelector(sel);
  if (!container) return;
  container.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 75}ms`;
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


/* ============================================================
   ANIMATED COUNTERS
   ============================================================ */

function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1600;
  const start    = performance.now();

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);

document.querySelectorAll('.stat-number[data-target]').forEach(el => {
  counterObserver.observe(el);
});


/* ============================================================
   CONTACT FORM
   ============================================================ */

const form      = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const submitTxt = submitBtn.querySelector('.submit-text');

form.addEventListener('submit', e => {
  e.preventDefault();

  submitBtn.disabled = true;
  submitTxt.textContent = 'Sending…';

  // Simulate async send — wire up to a real backend/service here
  setTimeout(() => {
    submitTxt.textContent = 'Message sent';
    submitBtn.style.opacity = '0.7';

    setTimeout(() => {
      submitTxt.textContent = 'Send Message';
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
      form.reset();
    }, 3000);
  }, 900);
});


/* ============================================================
   SMOOTH SCROLL — respect prefers-reduced-motion
   ============================================================ */

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.style.scrollBehavior = 'auto';
  document.querySelectorAll('.reveal').forEach(el => {
    el.style.transition = 'none';
    el.classList.add('is-visible');
  });
}
