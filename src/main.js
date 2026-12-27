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

/* ---------- Hero camera: 3D tilt follows the mouse ---------- */
const hero = document.querySelector('.hero');
const heroMedia = hero?.querySelector('.hero-media');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (hero && heroMedia && finePointer && !reduceMotion) {
  const MAX_TILT_X = 8;
  const MAX_TILT_Y = 10;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  const clampTilt = (value) => Math.min(1, Math.max(-1, value));

  const tick = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    heroMedia.style.setProperty('--cam-rx', `${currentX.toFixed(2)}deg`);
    heroMedia.style.setProperty('--cam-ry', `${currentY.toFixed(2)}deg`);

    if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const startTilt = () => {
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const rect = hero.getBoundingClientRect();
    const x = clampTilt(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    const y = clampTilt(((event.clientY - rect.top) / rect.height - 0.5) * 2);
    targetX = y * MAX_TILT_X;
    targetY = -x * MAX_TILT_Y;
    startTilt();
  });

  const resetTilt = () => {
    targetX = 0;
    targetY = 0;
    startTilt();
  };

  hero.addEventListener('pointerleave', resetTilt);
  hero.addEventListener('pointercancel', resetTilt);
  window.addEventListener('blur', resetTilt);
}

/* ---------- Hero camera: click the camera for a flash ---------- */
const camImg = heroMedia?.querySelector('img');
const camHotspot = hero?.querySelector('.camera-hotspot');

if (hero && camImg && camHotspot) {
  // Camera box inside hero.jpg, as a share of the image width and height.
  const CAM = { x0: 0.405, x1: 0.63, y0: 0.55, y1: 0.87, lensX: 0.523, lensY: 0.725 };
  const ORIGIN_X = 0.5;
  const ORIGIN_Y = 0.68;
  const MEDIA_SCALE = 1.1;
  const MEDIA_SHIFT_Y = 0.005;

  const placeCamera = () => {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (!width || !height) return;

    const naturalW = camImg.naturalWidth || 1392;
    const naturalH = camImg.naturalHeight || 752;

    // Same maths as object-fit: cover; object-position: center 62%.
    const cover = Math.max(width / naturalW, height / naturalH);
    const shownW = naturalW * cover;
    const shownH = naturalH * cover;
    const offX = (width - shownW) * 0.5;
    const offY = (height - shownH) * 0.62;

    const toHero = (nx, ny) => {
      const u = offX + nx * shownW;
      const v = offY + ny * shownH;
      return {
        x: width * ORIGIN_X + (u - width * ORIGIN_X) * MEDIA_SCALE,
        y: height * ORIGIN_Y + (v - height * ORIGIN_Y) * MEDIA_SCALE + height * MEDIA_SHIFT_Y,
      };
    };

    const center = toHero((CAM.x0 + CAM.x1) / 2, (CAM.y0 + CAM.y1) / 2);
    const lens = toHero(CAM.lensX, CAM.lensY);

    hero.style.setProperty('--cam-x', `${center.x.toFixed(1)}px`);
    hero.style.setProperty('--cam-y', `${center.y.toFixed(1)}px`);
    hero.style.setProperty('--cam-w', `${(shownW * (CAM.x1 - CAM.x0) * MEDIA_SCALE).toFixed(1)}px`);
    hero.style.setProperty('--cam-h', `${(shownH * (CAM.y1 - CAM.y0) * MEDIA_SCALE).toFixed(1)}px`);
    hero.style.setProperty('--flash-x', `${lens.x.toFixed(1)}px`);
    hero.style.setProperty('--flash-y', `${lens.y.toFixed(1)}px`);
  };

  placeCamera();
  camImg.addEventListener('load', placeCamera);
  window.addEventListener('resize', placeCamera);
  if ('ResizeObserver' in window) {
    new ResizeObserver(placeCamera).observe(hero);
  }

  let flashTimer = 0;
  camHotspot.addEventListener('click', () => {
    if (reduceMotion) return;
    hero.classList.remove('is-flashing');
    void hero.offsetWidth;
    hero.classList.add('is-flashing');
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => hero.classList.remove('is-flashing'), 700);
  });
}
