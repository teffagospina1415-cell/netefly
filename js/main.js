/* ============================================
   Karen Corrales — UGC Creator Website
   main.js  ·  Interactions, 3D, Animations
   ============================================ */
'use strict';

/* ── Entry point ─────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initReveal();
  initPortfolioFilter();
  initCounters();
  initCardTilt();
  initThreeHero();
});

/* ══════════════════════════════════════════
   HEADER — sticky + scroll class
   ══════════════════════════════════════════ */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ══════════════════════════════════════════
   MOBILE NAV
   ══════════════════════════════════════════ */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const nav       = document.getElementById('nav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !hamburger.contains(e.target)) {
      nav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}

/* ══════════════════════════════════════════
   SCROLL REVEAL — IntersectionObserver
   ══════════════════════════════════════════ */
function initReveal() {
  const elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════
   PORTFOLIO FILTER
   ══════════════════════════════════════════ */
function initPortfolioFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards   = document.querySelectorAll('.port-card');
  if (!buttons.length || !cards.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const cat = card.dataset.category;
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeInCard .4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ══════════════════════════════════════════
   COUNTER ANIMATION
   ══════════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.counter-card__num');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    const easeOutQuart = t => 1 - Math.pow(1 - t, 4);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(easeOutQuart(progress) * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ══════════════════════════════════════════
   CARD TILT — CSS 3D on mouse move
   ══════════════════════════════════════════ */
function initCardTilt() {
  const cards = document.querySelectorAll('.tilt-card');
  if (!cards.length) return;

  const MAX_TILT = 12;

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotX = -dy * MAX_TILT;
      const rotY =  dx * MAX_TILT;

      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03,1.03,1.03)`;
      card.style.transition = 'transform 0.08s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale3d(1,1,1)';
      card.style.transition = 'transform 0.5s cubic-bezier(.25,.8,.25,1)';
    });
  });
}

/* ══════════════════════════════════════════
   THREE.JS HERO — floating 3D shapes
   ══════════════════════════════════════════ */
function initThreeHero() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  /* — Scene setup — */
  const scene    = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const W = canvas.clientWidth  || window.innerWidth;
  const H = canvas.clientHeight || window.innerHeight;
  renderer.setSize(W, H);

  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
  camera.position.z = 18;

  /* — Materials — */
  const matPink = new THREE.MeshPhongMaterial({
    color: 0xFFADC4,
    transparent: true,
    opacity: 0.72,
    shininess: 80,
  });
  const matYellow = new THREE.MeshPhongMaterial({
    color: 0xFFF4A3,
    transparent: true,
    opacity: 0.68,
    shininess: 60,
  });
  const matPinkLight = new THREE.MeshPhongMaterial({
    color: 0xFFD6E4,
    transparent: true,
    opacity: 0.55,
    shininess: 40,
    wireframe: true,
  });

  /* — Lights — */
  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const dirLight = new THREE.DirectionalLight(0xFFADC4, 1.2);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);
  const pointLight = new THREE.PointLight(0xFFF4A3, 1.5, 50);
  pointLight.position.set(-8, -4, 6);
  scene.add(pointLight);

  /* — Geometries — */
  const shapes = [];

  const addShape = (geo, mat, x, y, z, rx, ry) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    scene.add(mesh);
    shapes.push(mesh);
    return mesh;
  };

  // Torus (donut)
  addShape(new THREE.TorusGeometry(2, 0.6, 16, 60), matPink, -6, 3, -4, 0.4, 0.3);

  // Icosahedron
  addShape(new THREE.IcosahedronGeometry(1.8, 0), matYellow, 7, -2, -3, 0.2, 0.6);

  // Octahedron
  addShape(new THREE.OctahedronGeometry(1.4, 0), matPink, 4, 5, -6, 0.5, 0.2);

  // Torus knot (small)
  addShape(new THREE.TorusKnotGeometry(0.9, 0.28, 80, 12), matYellow, -8, -4, -5, 0.3, 0.8);

  // Sphere wireframe
  addShape(new THREE.SphereGeometry(1.5, 16, 16), matPinkLight, 5, -5, -2, 0, 0);

  // Small dodecahedron
  addShape(new THREE.DodecahedronGeometry(1, 0), matPink, -4, -6, -3, 0.1, 0.4);

  // Small torus
  addShape(new THREE.TorusGeometry(1, 0.35, 12, 40), matYellow, 0, 6, -8, 1.2, 0.5);

  /* — Mouse parallax — */
  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* — Resize — */
  const onResize = () => {
    const w = canvas.clientWidth  || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);

  /* — Speed and phase offsets for organic motion — */
  const offsets = shapes.map(() => Math.random() * Math.PI * 2);
  const speeds  = shapes.map(() => 0.004 + Math.random() * 0.006);

  /* — Animation loop — */
  let frame = 0;
  const animate = () => {
    requestAnimationFrame(animate);
    frame++;

    shapes.forEach((mesh, i) => {
      const t = frame * speeds[i] + offsets[i];
      mesh.rotation.x += speeds[i] * 0.7;
      mesh.rotation.y += speeds[i];
      mesh.position.y += Math.sin(t) * 0.008;
      mesh.position.x += Math.cos(t * 0.7) * 0.005;
    });

    // Gentle parallax follow
    camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 1.2 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  };

  animate();
}

/* ── CSS keyframe for filter fade — injected once ── */
(function injectFilterAnimation() {
  if (document.getElementById('kc-animations')) return;
  const style = document.createElement('style');
  style.id = 'kc-animations';
  style.textContent = `
    @keyframes fadeInCard {
      from { opacity: 0; transform: translateY(20px) scale(.97); }
      to   { opacity: 1; transform: translateY(0)   scale(1); }
    }
  `;
  document.head.appendChild(style);
})();
