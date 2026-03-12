/* ============================================
   Karen Corrales — UGC & Content Creator
   main.js
   ============================================ */

'use strict';

/* ---- Wait for DOM ---- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initHeroThreeJS();
  initHeroGSAP();
  initScrollReveal();
  initPortfolio();
  initCounters();
  initCarousel();
  initTilt();
  initVideoHover();
});

/* ============================================
   1. NAVBAR — scroll effect + mobile menu
   ============================================ */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const burger  = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Scroll effect
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile hamburger
  burger.addEventListener('click', () => {
    const open = !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================
   2. THREE.JS — Hero 3D particle canvas
   ============================================ */
function initHeroThreeJS() {
  if (typeof THREE === 'undefined') return;

  const canvas   = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
  camera.position.z = 5;

  /* ---- Sprite texture: soft glowing circle ---- */
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = spriteCanvas.height = 64;
  const ctx = spriteCanvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0,   'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,180,200,0.8)');
  grad.addColorStop(1,   'rgba(255,180,200,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(32, 32, 32, 0, Math.PI * 2);
  ctx.fill();
  const texture = new THREE.CanvasTexture(spriteCanvas);

  /* ---- Particles ---- */
  const COUNT = 250;
  const geo   = new THREE.BufferGeometry();
  const pos   = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const sizes  = new Float32Array(COUNT);

  const pinkColor   = new THREE.Color('#F4A7B9');
  const yellowColor = new THREE.Color('#FFE082');
  const whiteColor  = new THREE.Color('#FFFFFF');
  const palette = [pinkColor, pinkColor, yellowColor, whiteColor];

  for (let i = 0; i < COUNT; i++) {
    pos[i * 3]     = (Math.random() - .5) * 14;
    pos[i * 3 + 1] = (Math.random() - .5) * 10;
    pos[i * 3 + 2] = (Math.random() - .5) * 6;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = Math.random() * 0.12 + 0.04;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.1,
    map: texture,
    vertexColors: true,
    transparent: true,
    alphaTest: 0.01,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  /* ---- Resize ---- */
  const hero = document.getElementById('hero');
  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ---- Mouse parallax ---- */
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  hero.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - .5) * 1.2;
    mouseY = (e.clientY / window.innerHeight - .5) * 0.8;
  }, { passive: true });

  /* ---- Animate ---- */
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Gentle rotation
    points.rotation.y += 0.0008;
    points.rotation.x += 0.0003;

    // Sinusoidal Z float
    const posAttr = geo.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      posAttr.array[i * 3 + 1] += Math.sin(frame * 0.01 + i) * 0.0006;
    }
    posAttr.needsUpdate = true;

    // Smooth camera parallax
    targetX += (mouseX - targetX) * 0.04;
    targetY += (mouseY - targetY) * 0.04;
    camera.position.x = targetX * 0.8;
    camera.position.y = -targetY * 0.5;

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================
   3. GSAP — Hero text animation
   ============================================ */
function initHeroGSAP() {
  if (typeof gsap === 'undefined') {
    // Fallback: just show without animation
    const title    = document.getElementById('hero-name');
    const subtitle = document.querySelector('.hero__subtitle');
    const actions  = document.querySelector('.hero__actions');
    const eyebrow  = document.querySelector('.hero__eyebrow');
    if (title) title.closest('.hero__title').style.opacity = '1';
    if (subtitle) subtitle.style.opacity = '1';
    if (actions)  actions.style.opacity = '1';
    if (eyebrow)  eyebrow.style.opacity = '1';
    return;
  }

  const tl = gsap.timeline({ delay: .3 });

  // Eyebrow
  tl.to('.hero__eyebrow', { opacity: 1, y: 0, duration: .6, ease: 'power3.out' });

  // Letter-by-letter title
  const nameEl = document.getElementById('hero-name');
  if (nameEl) {
    const text = nameEl.textContent;
    nameEl.innerHTML = '';
    nameEl.closest('.hero__title').style.opacity = '1';

    text.split('').forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      nameEl.appendChild(span);
    });

    tl.to('.char', {
      opacity: 1,
      y: 0,
      duration: .06,
      stagger: .045,
      ease: 'back.out(1.5)'
    }, '-=.2');
  }

  // Subtitle + actions
  tl.to('.hero__subtitle', { opacity: 1, y: 0, duration: .7, ease: 'power3.out' }, '-=.2')
    .to('.hero__actions',  { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, '-=.3');
}

/* ============================================
   4. SCROLL REVEAL — Intersection Observer
   ============================================ */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));

  // Stagger for grid children
  document.querySelectorAll('.plans__grid, .metrics__grid').forEach(grid => {
    const children = grid.querySelectorAll(':scope > *');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.1}s`;
      child.classList.add('reveal-up');
    });
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io2.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    children.forEach(child => io2.observe(child));
  });
}

/* ============================================
   5. PORTFOLIO — Filters + Lightbox
   ============================================ */
function initPortfolio() {
  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.video-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbVideo  = document.getElementById('lightbox-video');
  const lbTitle  = document.getElementById('lightbox-title');
  const lbClose  = document.getElementById('lightbox-close');
  const lbBg     = document.getElementById('lightbox-backdrop');

  function openLightbox(src, title) {
    lbVideo.src = src;
    lbTitle.textContent = title || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbVideo.load();
    lbVideo.play().catch(() => {});
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lbVideo.pause();
    lbVideo.src = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-lightbox').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openLightbox(btn.dataset.src, btn.dataset.title);
    });
  });

  // Also open on front card click
  cards.forEach(card => {
    card.querySelector('.video-card__front')?.addEventListener('click', () => {
      const backBtn = card.querySelector('.open-lightbox');
      if (backBtn) openLightbox(backBtn.dataset.src, backBtn.dataset.title);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBg.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });
}

/* ============================================
   6. COUNTERS — Animated number counters
   ============================================ */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  function animateCount(el) {
    const target  = parseFloat(el.dataset.target);
    const suffix  = el.dataset.suffix || '';
    const decimal = el.dataset.decimal === 'true';
    const duration = 2000;
    const start = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value  = target * eased;

      if (decimal) {
        el.textContent = (value / 10).toFixed(1) + suffix;
      } else {
        el.textContent = Math.floor(value) + suffix;
      }

      if (progress < 1) requestAnimationFrame(step);
      else {
        el.textContent = (decimal ? (target / 10).toFixed(1) : target) + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}

/* ============================================
   7. CAROUSEL — Testimonials autoplay
   ============================================ */
function initCarousel() {
  const track    = document.getElementById('carousel-track');
  const prevBtn  = document.getElementById('carousel-prev');
  const nextBtn  = document.getElementById('carousel-next');
  const dotsEl   = document.getElementById('carousel-dots');
  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  const total  = cards.length;
  let current  = 0;
  let autoplay;

  // Responsive: cards per view
  function cardsPerView() {
    if (window.innerWidth < 600) return 1;
    if (window.innerWidth < 900) return 2;
    return 3;
  }

  // Build dots
  function buildDots() {
    dotsEl.innerHTML = '';
    const views = Math.ceil(total / cardsPerView());
    for (let i = 0; i < views; i++) {
      const dot = document.createElement('div');
      dot.className = 'carousel__dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i * cardsPerView()));
      dotsEl.appendChild(dot);
    }
  }

  function updateDots() {
    const dots  = dotsEl.querySelectorAll('.carousel__dot');
    const group = Math.floor(current / cardsPerView());
    dots.forEach((d, i) => d.classList.toggle('active', i === group));
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, total - cardsPerView()));
    const cardW  = cards[0].offsetWidth + 24; // gap = 1.5rem ≈ 24px
    track.style.transform = `translateX(-${current * cardW}px)`;
    updateDots();
  }

  function next() { goTo(current + cardsPerView()); }
  function prev() { goTo(current - cardsPerView()); }

  function startAutoplay() {
    autoplay = setInterval(() => {
      if (current + cardsPerView() >= total) goTo(0);
      else next();
    }, 4000);
  }
  function stopAutoplay() { clearInterval(autoplay); }

  prevBtn.addEventListener('click', () => { stopAutoplay(); prev(); startAutoplay(); });
  nextBtn.addEventListener('click', () => { stopAutoplay(); next(); startAutoplay(); });

  // Touch/drag support
  let dragStart = 0;
  track.addEventListener('touchstart', e => {
    dragStart = e.touches[0].clientX;
    stopAutoplay();
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = dragStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    startAutoplay();
  }, { passive: true });

  window.addEventListener('resize', () => {
    buildDots();
    goTo(0);
  }, { passive: true });

  buildDots();
  startAutoplay();
}

/* ============================================
   8. TILT — 3D tilt effect on cards
   ============================================ */
function initTilt() {
  const cards = document.querySelectorAll('[data-tilt]');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const rotX   = ((y - cy) / cy) * -10;
      const rotY   = ((x - cx) / cx) *  10;

      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .4s cubic-bezier(.4,0,.2,1)';
      card.style.transform = '';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform .1s ease';
    });
  });
}

/* ============================================
   9. VIDEO HOVER — play on hover
   ============================================ */
function initVideoHover() {
  document.querySelectorAll('.video-card').forEach(card => {
    const video = card.querySelector('.video-card__video');
    if (!video) return;

    card.addEventListener('mouseenter', () => {
      video.play().catch(() => {});
    });
    card.addEventListener('mouseleave', () => {
      video.pause();
      video.currentTime = 0;
    });
  });
}
