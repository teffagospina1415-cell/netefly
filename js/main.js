/* ============================================
   BODYS — Luxury Fashion Store
   main.js
   ============================================ */

'use strict';

/* === CART CLASS === */
class Cart {
  constructor() {
    this.items = this._load();
    this._render();
  }

  _load() {
    try {
      return JSON.parse(localStorage.getItem('bodys_cart')) || [];
    } catch {
      return [];
    }
  }

  _save() {
    localStorage.setItem('bodys_cart', JSON.stringify(this.items));
  }

  addItem(id, name, price) {
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      this.items.push({ id, name, price: parseFloat(price), qty: 1 });
    }
    this._save();
    this._render();
    this._bumpBadge();
    showToast(`"${name}" añadido al carrito`);
  }

  removeItem(id) {
    this.items = this.items.filter(i => i.id !== id);
    this._save();
    this._render();
  }

  updateQty(id, delta) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    this._save();
    this._render();
  }

  get totalItems() {
    return this.items.reduce((s, i) => s + i.qty, 0);
  }

  get subtotal() {
    return this.items.reduce((s, i) => s + i.price * i.qty, 0);
  }

  _render() {
    const badge    = document.getElementById('cartBadge');
    const countEl  = document.getElementById('cartCount');
    const itemsEl  = document.getElementById('cartItems');
    const emptyEl  = document.getElementById('cartEmpty');
    const footerEl = document.getElementById('cartFooter');
    const subEl    = document.getElementById('cartSubtotal');
    const shipEl   = document.getElementById('cartShipping');
    const totalEl  = document.getElementById('cartTotal');

    const count = this.totalItems;
    if (badge)   badge.textContent   = count;
    if (countEl) countEl.textContent = `(${count})`;

    if (!itemsEl) return;

    if (this.items.length === 0) {
      if (emptyEl)  emptyEl.style.display  = 'flex';
      if (footerEl) footerEl.style.display = 'none';
      // Clear any previously rendered items (except empty placeholder)
      Array.from(itemsEl.querySelectorAll('.cart-item')).forEach(el => el.remove());
      return;
    }

    if (emptyEl)  emptyEl.style.display  = 'none';
    if (footerEl) footerEl.style.display = 'block';

    // Re-render all items
    Array.from(itemsEl.querySelectorAll('.cart-item')).forEach(el => el.remove());

    this.items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.dataset.id = item.id;
      div.innerHTML = `
        <div class="cart-item__img" style="background: var(--gray-200); border-radius: 8px;"></div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__price">$${(item.price * item.qty).toFixed(2)}</p>
          <div class="cart-item__controls">
            <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-id="${item.id}" title="Eliminar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      `;
      itemsEl.appendChild(div);
    });

    const sub    = this.subtotal;
    const ship   = sub >= 50 ? 'Gratis' : '$4.99';
    const total  = sub >= 50 ? sub : sub + 4.99;

    if (subEl)   subEl.textContent   = `$${sub.toFixed(2)}`;
    if (shipEl)  shipEl.textContent  = ship;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  }

  _bumpBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    badge.classList.remove('bump');
    void badge.offsetWidth; // reflow
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 350);
  }
}

/* === TOAST === */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* === HEADER SCROLL === */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* === MOBILE MENU === */
function initMobileMenu() {
  const btn  = document.getElementById('btnMenu');
  const nav  = document.getElementById('nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';

    // Animate hamburger → X
    const spans = btn.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close nav on link click
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      document.body.style.overflow = '';
      btn.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
}

/* === CART DRAWER === */
function initCartDrawer(cart) {
  const drawer  = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  const btnOpen = document.getElementById('btnCart');
  const btnClose = document.getElementById('cartClose');
  const btnContinue = document.getElementById('continueBtn');
  const btnShop = document.getElementById('continueShopping');

  const open  = () => { drawer?.classList.add('open'); overlay?.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { drawer?.classList.remove('open'); overlay?.classList.remove('open'); document.body.style.overflow = ''; };

  btnOpen?.addEventListener('click', open);
  btnClose?.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  btnContinue?.addEventListener('click', close);
  btnShop?.addEventListener('click', close);

  // Qty & remove buttons (delegated)
  document.getElementById('cartItems')?.addEventListener('click', e => {
    const target = e.target.closest('[data-action],[data-id]');
    if (!target) return;

    if (target.dataset.action === 'inc') {
      cart.updateQty(target.dataset.id, 1);
    } else if (target.dataset.action === 'dec') {
      cart.updateQty(target.dataset.id, -1);
    } else if (target.closest('.cart-item__remove')) {
      cart.removeItem(target.closest('.cart-item__remove').dataset.id || target.dataset.id);
    }
  });
}

/* === PRODUCT FILTERS === */
function initFilters() {
  const btns  = document.querySelectorAll('.filtro-btn');
  const cards = document.querySelectorAll('.prod-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Category cards click
  document.querySelectorAll('.cat-card__link').forEach(link => {
    link.addEventListener('click', () => {
      const filter = link.dataset.filter;
      // Scroll to products
      document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });

      setTimeout(() => {
        const btn = document.querySelector(`.filtro-btn[data-filter="${filter}"]`);
        btn?.click();
      }, 500);
    });
  });
}

/* === QUICK ADD BUTTONS === */
function initQuickAdd(cart) {
  document.querySelectorAll('.btn-quick-add').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      cart.addItem(btn.dataset.id, btn.dataset.name, btn.dataset.price);
    });
  });
}

/* === SCROLL REVEAL === */
function initReveal() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    observer.observe(el);
  });
}

/* === NEWSLETTER === */
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    showToast(`¡Suscripción confirmada! Gracias por unirte.`);
    input.value = '';
  });
}

/* === FOOTER CATEGORY LINKS === */
function initFooterLinks() {
  document.querySelectorAll('.footer__links a[data-filter]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const filter = a.dataset.filter;
      document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const btn = document.querySelector(`.filtro-btn[data-filter="${filter}"]`);
        btn?.click();
      }, 500);
    });
  });
}

/* === INIT === */
document.addEventListener('DOMContentLoaded', () => {
  const cart = new Cart();

  initHeader();
  initMobileMenu();
  initCartDrawer(cart);
  initFilters();
  initQuickAdd(cart);
  initReveal();
  initNewsletter();
  initFooterLinks();
});
