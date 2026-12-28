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
  const reveal = (el) => el.classList.add('is-visible');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  // A clip-path wipe hides the element's own box, so watch its parent block instead.
  const wipeObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.reveal.clip-wipe').forEach(reveal);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -8% 0px' }
  );

  revealElements.forEach((el) => {
    if (el.classList.contains('clip-wipe') && el.parentElement) {
      wipeObserver.observe(el.parentElement);
    } else {
      observer.observe(el);
    }
  });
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
const CONTACT_EMAIL = 'pgmedia192004@gmail.com';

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

/* ---------- Hero background: pointer spotlight ---------- */
const hero = document.querySelector('.hero');
const heroSpot = hero?.querySelector('.hero-spot');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (hero && heroSpot && finePointer && !reduceMotion) {
  const moveSpot = (clientX, clientY) => {
    const rect = hero.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width * 0.5);
    const dy = clientY - (rect.top + rect.height * 0.42);
    heroSpot.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    moveSpot(event.clientX, event.clientY);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { heroSpot.style.transform = 'translate3d(0, 0, 0)'; });
  hero.addEventListener('pointercancel', () => { heroSpot.style.transform = 'translate3d(0, 0, 0)'; });
}

/* ---------- Hero camera: real 3D object, idle fidget, pointer tilt, click kick + burst ---------- */
const camButton = hero?.querySelector('.camera-button');
const camEl = hero?.querySelector('.cam');
const camHint = hero?.querySelector('.camera-hint');
const camSparks = hero?.querySelector('.camera-sparks');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const randomBetween = (min, max) => min + Math.random() * (max - min);

if (hero && camButton && camEl) {
  const placeCamera = () => {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (!width || !height) return;

    // Fit the camera in the free space between the hero buttons and the marquee.
    const rect = hero.getBoundingClientRect();
    const actions = hero.querySelector('.hero-actions');
    const marquee = hero.querySelector('.hero-marquee');
    const actionsBottom = actions ? actions.getBoundingClientRect().bottom - rect.top : height * 0.6;
    const marqueeTop = marquee ? marquee.getBoundingClientRect().top - rect.top : height;
    const gapTop = actionsBottom + 12;
    const gapBottom = marqueeTop - 42;
    const horizontalFit = width < 640 ? width / 560 : width / 1250;
    const scale = clamp(Math.min(horizontalFit, (gapBottom - gapTop) / 272, 1.15), 0.46, 1.15);
    const mid = (gapTop + gapBottom) / 2;
    const x = width * 0.5;
    const y = mid + 16 * scale;

    hero.style.setProperty('--cam-x', `${x.toFixed(1)}px`);
    hero.style.setProperty('--cam-y', `${y.toFixed(1)}px`);
    hero.style.setProperty('--cam-scale', scale.toFixed(3));
    hero.style.setProperty('--flash-x', `${(x - 24 * scale).toFixed(1)}px`);
    hero.style.setProperty('--flash-y', `${(y + 6 * scale).toFixed(1)}px`);
    if (camHint) {
      camHint.style.setProperty('--hint-x', `${x.toFixed(1)}px`);
      camHint.style.setProperty('--hint-y', `${(y + 132 * scale + 2).toFixed(1)}px`);
    }
  };

  placeCamera();
  window.addEventListener('resize', placeCamera);
  window.addEventListener('load', placeCamera);
  document.fonts?.ready.then(placeCamera);
  if ('ResizeObserver' in window) new ResizeObserver(placeCamera).observe(hero);

  // Pointer tilt targets, eased every frame.
  const tiltTarget = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  // Click momentum, decays back to zero.
  const kick = { rx: 0, ry: 0, rz: 0 };

  if (finePointer && !reduceMotion) {
    hero.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        const rect = hero.getBoundingClientRect();
        const nx = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        const ny = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
        tiltTarget.x = ny * 13;
        tiltTarget.y = -nx * 18;
      },
      { passive: true }
    );
    const resetTilt = () => {
      tiltTarget.x = 0;
      tiltTarget.y = 0;
    };
    hero.addEventListener('pointerleave', resetTilt);
    hero.addEventListener('pointercancel', resetTilt);
    window.addEventListener('blur', resetTilt);
  }

  if (!reduceMotion) {
    let lastTime = performance.now();
    const startedAt = lastTime;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000) || 0.016;
      lastTime = now;
      const t = (now - startedAt) / 1000;

      // Ease tilt toward the pointer, like a heavy object on a spring.
      const follow = Math.min(1, dt * 6);
      tilt.x += (tiltTarget.x - tilt.x) * follow;
      tilt.y += (tiltTarget.y - tilt.y) * follow;

      // Decay click momentum.
      const decay = Math.pow(0.1, dt);
      kick.rx *= decay;
      kick.ry *= decay;
      kick.rz *= decay;

      // Organic idle fidget: layered sines with different speeds, like a held camera.
      const fidgetRx = 4.6 * Math.sin(t * 1.15) + 2.4 * Math.sin(t * 2.1 + 1.3) + 1.1 * Math.sin(t * 3.7 + 0.5);
      const fidgetRy = 7.5 * Math.sin(t * 0.85 + 0.4) + 3.3 * Math.sin(t * 1.62 + 2.2) + 1.6 * Math.sin(t * 2.9);
      const fidgetRz = 2.3 * Math.sin(t * 0.7 + 0.9) + 1.2 * Math.sin(t * 1.9);
      const fidgetX = 7 * Math.sin(t * 0.8 + 0.2) + 2.5 * Math.sin(t * 1.9 + 1.1);
      const fidgetY = 5 * Math.sin(t * 1.05 + 0.6) + 2 * Math.sin(t * 2.3);

      const rx = fidgetRx + tilt.x + kick.rx;
      const ry = fidgetRy + tilt.y + kick.ry;
      const rz = fidgetRz + kick.rz;

      camEl.style.transform = `translate3d(${fidgetX.toFixed(2)}px, ${fidgetY.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // Gold spark burst from the lens on click, then it breaks apart and fades.
  const burst = () => {
    if (!camSparks) return;
    const style = getComputedStyle(hero);
    const lx = parseFloat(style.getPropertyValue('--flash-x')) || hero.clientWidth / 2;
    const ly = parseFloat(style.getPropertyValue('--flash-y')) || hero.clientHeight * 0.7;

    for (let i = 0; i < 22; i += 1) {
      const spark = document.createElement('span');
      const angle = randomBetween(0, Math.PI * 2);
      const distance = randomBetween(70, 230);
      const size = randomBetween(3, 8);
      spark.className = 'spark';
      spark.style.left = `${lx}px`;
      spark.style.top = `${ly}px`;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      camSparks.appendChild(spark);

      const fall = randomBetween(18, 70);
      const drift = Math.cos(angle) * distance;
      const rise = Math.sin(angle) * distance - fall;

      const anim = spark.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${drift.toFixed(1)}px), calc(-50% + ${rise.toFixed(1)}px)) scale(0.15) rotate(${randomBetween(120, 320).toFixed(0)}deg)`, opacity: 0 },
        ],
        { duration: randomBetween(650, 1200), easing: 'cubic-bezier(0.15, 0.72, 0.3, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => spark.remove();
    }
  };

  let flashTimer = 0;
  camButton.addEventListener('click', () => {
    if (reduceMotion) return;

    // Shutter kick: the camera jolts, then settles with momentum.
    kick.rx += 7 + randomBetween(-5, 5);
    kick.ry += randomBetween(-15, 15);
    kick.rz += randomBetween(-5, 5);

    hero.classList.remove('is-flashing');
    void hero.offsetWidth;
    hero.classList.add('is-flashing');
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => hero.classList.remove('is-flashing'), 700);
    burst();
  });
}

/* ---------- Cursor liquid glow (fine pointers only) ---------- */
const liquid = document.querySelector('.cursor-liquid');

if (liquid && finePointer && !reduceMotion) {
  const blobs = [...liquid.querySelectorAll('.cursor-liquid__blob')];
  const points = blobs.map(() => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 }));
  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ease = [0.22, 0.11, 0.06];
  let raf = 0;

  const loop = () => {
    let moving = false;
    points.forEach((point, index) => {
      point.x += (target.x - point.x) * ease[index];
      point.y += (target.y - point.y) * ease[index];
      if (Math.hypot(target.x - point.x, target.y - point.y) > 0.4) moving = true;
      blobs[index].style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0)`;
    });
    raf = moving ? requestAnimationFrame(loop) : 0;
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      target.x = event.clientX;
      target.y = event.clientY;
      liquid.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    },
    { passive: true }
  );

  document.addEventListener('pointerover', (event) => {
    const node = event.target;
    const hot = node instanceof Element && node.closest('a, button, .service-card, .case-visual, .industry-item');
    liquid.classList.toggle('is-hot', Boolean(hot));
  });

  document.addEventListener('mouseleave', () => liquid.classList.remove('is-on'));
  document.addEventListener('mouseenter', () => liquid.classList.add('is-on'));
}

/* ---------- Particle text: the gold headline word assembles, and scatters under the pointer ---------- */
const particleWord = document.querySelector('.hero h1 em');

if (particleWord && !reduceMotion) {
  document.fonts.ready.then(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'particle-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    particleWord.appendChild(canvas);

    const PAD = 60; // room around the word for scattered particles
    const pointer = { x: -9999, y: -9999 };
    let particles = [];
    let raf = 0;
    let releaseTimer = 0;

    // Redraw the word off screen and turn its solid pixels into particle "homes".
    const build = () => {
      const style = getComputedStyle(particleWord);
      const width = particleWord.offsetWidth + PAD * 2;
      const height = particleWord.offsetHeight + PAD * 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.left = canvas.style.top = `${-PAD}px`;

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ('letterSpacing' in o) o.letterSpacing = style.letterSpacing;
      o.textBaseline = 'alphabetic';
      const text = particleWord.textContent.trim();
      const m = o.measureText(text);
      const box = particleWord.offsetHeight;
      const baseline = PAD + (box + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      o.fillText(text, PAD, baseline);

      const data = o.getImageData(0, 0, width, height).data;
      const gap = width > 420 ? 3 : 2;
      particles = [];
      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          if (data[(y * width + x) * 4 + 3] > 128) {
            particles.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, size: gap * 0.8 });
          }
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = style.color;
    };

    const draw = () => {
      let moving = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 48 && dist > 0.1) {
          const force = (48 - dist) / 48;
          p.vx += (dx / dist) * force * 2.6;
          p.vy += (dy / dist) * force * 2.6;
        }
        p.vx = (p.vx + (p.hx - p.x) * 0.045) * 0.84;
        p.vy = (p.vy + (p.hy - p.y) * 0.045) * 0.84;
        p.x += p.vx;
        p.y += p.vy;
        if (Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > 0.6 || Math.abs(p.vx) + Math.abs(p.vy) > 0.1) moving = true;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      // At rest, hand back to the real (crisp, selectable) text.
      if (moving) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
        particleWord.classList.remove('is-particles');
      }
    };

    const start = () => {
      particleWord.classList.add('is-particles');
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const scatter = (amount) => {
      for (const p of particles) {
        p.x = p.hx + (Math.random() - 0.5) * amount;
        p.y = p.hy + (Math.random() - 0.5) * amount;
      }
      start();
    };

    const track = (event) => {
      window.clearTimeout(releaseTimer);
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      start();
      // Touch has no "leave", so let go after a moment.
      if (event.pointerType === 'touch') releaseTimer = window.setTimeout(release, 500);
    };
    const release = () => {
      pointer.x = pointer.y = -9999;
    };

    particleWord.addEventListener('pointermove', track, { passive: true });
    particleWord.addEventListener('pointerdown', track, { passive: true });
    particleWord.addEventListener('pointerleave', release);

    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      build();
    });

    build();
    scatter(90);
  });
}
