import './style.css';

/* ---------- Header state ---------- */
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('primary-nav');

const setHeaderState = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
};
setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

/* ---------- Mobile menu ---------- */
const closeMenu = () => {
  if (!menuToggle || !nav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  nav.classList.remove('is-open');
};

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  const next = !isOpen;
  menuToggle.setAttribute('aria-expanded', String(next));
  menuToggle.setAttribute('aria-label', next ? 'Close menu' : 'Open menu');
  nav?.classList.toggle('is-open', next);
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.addEventListener('click', (event) => {
  if (!nav?.classList.contains('is-open')) return;
  const target = event.target;
  if (target instanceof Node && !nav.contains(target) && !menuToggle?.contains(target)) {
    closeMenu();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMenu();
});

/* ---------- Scroll reveal ---------- */
const revealElements = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => observer.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- FAQ: keep one answer open ---------- */
const faqItems = [...document.querySelectorAll('.faq-item')];
faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

/* ---------- Service links pre-fill the contact form ---------- */
const serviceSelect = document.getElementById('service-select');
document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    if (!serviceSelect) return;
    const value = link.dataset.service;
    if ([...serviceSelect.options].some((option) => option.value === value)) {
      serviceSelect.value = value;
    }
  });
});

/* ---------- Contact form: opens an email draft ---------- */
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const CONTACT_EMAIL = 'hello@pgmedia.agency';

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const data = new FormData(form);
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const service = String(data.get('service') ?? 'Not sure yet');
  const budget = String(data.get('budget') ?? 'Not sure yet');
  const message = String(data.get('message') ?? '').trim();

  const subject = `Project enquiry: ${service} - ${name}`;
  const body = [
    'Hi PG Media,',
    '',
    `I would like to talk about: ${service}`,
    `Budget range: ${budget}`,
    '',
    message,
    '',
    `Name: ${name}`,
    `Email: ${email}`,
  ].join('\n');

  if (formStatus) {
    formStatus.classList.remove('is-error');
    formStatus.textContent = `Opening your email app with your brief for ${CONTACT_EMAIL}. If nothing opens, email us directly.`;
  }

  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

/* ---------- Footer year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
