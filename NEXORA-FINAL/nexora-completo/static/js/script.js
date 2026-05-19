/**
 * NEXORA - JavaScript Interactions
 * Solo comportamiento — los estilos están en script-styles.css
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // ---------- 1. MENÚ PARA MÓVIL ----------
  const navbar   = document.querySelector('.navbar');
  const navLinks = document.querySelector('.nav-links');

  const menuBtn = document.createElement('button');
  menuBtn.className = 'mobile-menu-btn';
  menuBtn.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
  menuBtn.setAttribute('aria-label', 'Abrir menú');
  menuBtn.setAttribute('aria-expanded', 'false');
  navbar.appendChild(menuBtn);

  let menuOpen = false;

  function toggleMenu(open) {
    menuOpen = open;
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = open
      ? '<i class="fas fa-times" aria-hidden="true"></i>'
      : '<i class="fas fa-bars"  aria-hidden="true"></i>';
  }

  menuBtn.addEventListener('click', () => toggleMenu(!menuOpen));

  window.addEventListener('resize', () => {
    if (window.innerWidth > 800 && menuOpen) toggleMenu(false);
  });


  // ---------- 2. SCROLL SUAVE ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '#!') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (menuOpen && window.innerWidth <= 800) toggleMenu(false);
      }
    });
  });


  // ---------- 3. NAV ACTIVO POR SCROLL ----------
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  function updateActiveNav() {
    let current = '';
    const scrollPos = window.scrollY + 160;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.clientHeight) {
        current = sec.getAttribute('id');
      }
    });
    navItems.forEach(link => {
      link.classList.remove('active-nav');
      const href = link.getAttribute('href').substring(1);
      if (href === current || (!current && link.getAttribute('href') === '#')) {
        link.classList.add('active-nav');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();


  // ---------- 4. CONTADOR ANIMADO DE ESTADÍSTICAS ----------
  const statNumbers = document.querySelectorAll('.stat-number');
  let animated = false;

  function animateNumbers() {
    if (animated) return;
    animated = true;
    statNumbers.forEach(stat => {
      const text   = stat.innerText;
      const raw    = parseInt(text.replace(/[^0-9]/g, ''), 10);
      const suffix = text.replace(/[0-9]/g, '');
      if (isNaN(raw)) return;
      let current = 0;
      const inc = raw / 50;
      const tick = () => {
        current += inc;
        if (current < raw) {
          stat.innerText = Math.floor(current) + suffix;
          requestAnimationFrame(tick);
        } else {
          stat.innerText = raw + suffix;
        }
      };
      tick();
    });
  }

  const aboutSection = document.querySelector('#nosotros');
  if (aboutSection) {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { animateNumbers(); obs.disconnect(); }
    }, { threshold: 0.4 });
    obs.observe(aboutSection);
  }


  // ---------- 5. EFECTO TYPING EN HERO-SUBHEAD ----------
  const heroSubhead = document.querySelector('.hero-subhead');
  if (heroSubhead && !heroSubhead.hasAttribute('data-typed')) {
    heroSubhead.setAttribute('data-typed', 'true');
    // textContent preserva espacios correctamente; innerText colapsa whitespace
    const original = heroSubhead.textContent;
    heroSubhead.textContent = '';
    let i = 0;
    const iv = setInterval(() => {
      if (i < original.length) { heroSubhead.textContent += original[i++]; }
      else clearInterval(iv);
    }, 16);
  }


  // ---------- 6. BOTÓN SCROLL TO TOP ----------
  const scrollBtn = document.createElement('button');
  scrollBtn.className = 'scroll-top-btn';
  scrollBtn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
  scrollBtn.setAttribute('aria-label', 'Volver arriba');
  document.body.appendChild(scrollBtn);

  scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });


  // ---------- 7. MODAL DEMO ----------
  function showDemoModal(msg) {
    document.querySelector('.nexora-modal')?.remove();

    const modal = document.createElement('div');
    modal.className = 'nexora-modal';

    modal.innerHTML = `
      <div class="nexora-modal__box">
        <i class="fas fa-rocket nexora-modal__icon" aria-hidden="true"></i>
        <h3 class="nexora-modal__title">Nexora</h3>
        <p class="nexora-modal__body">
          ${msg}
          <small class="nexora-modal__note">Por ahora es una simulación. ¡Pronto más novedades!</small>
        </p>
        <button class="nexora-modal__close" id="closeModalBtn">Entendido</button>
      </div>
    `;

    document.body.appendChild(modal);

    // Forzar reflow para que la transición CSS funcione
    requestAnimationFrame(() => modal.classList.add('visible'));

    const close = () => {
      modal.classList.remove('visible');
      modal.addEventListener('transitionend', () => modal.remove(), { once: true });
    };

    modal.querySelector('#closeModalBtn').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
    });
  }

  const ctaBtn = document.querySelector('.btn-cta');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', e => {
      e.preventDefault();
      showDemoModal('¡Gracias por tu interés! Un especialista de Nexora se pondrá en contacto para coordinar tu diagnóstico de seguridad.');
    });
  }

  document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
    if (btn.classList.contains('btn-cta')) return;
    btn.addEventListener('click', e => {
      const keywords = ['Explorar', 'Impulsa', 'Conoce', 'Solicitar', 'Contáctanos'];
      if (keywords.some(k => btn.innerText.includes(k))) {
        e.preventDefault();
        showDemoModal('Descubre cómo Nexora puede proteger y potenciar tu empresa. Nuestro equipo está listo para asesorarte.');
      }
    });
  });


  // ---------- 8. FADE-UP EN TARJETAS ----------
  const cards = document.querySelectorAll('.service-card, .testimonial');
  const fadeObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  cards.forEach(card => fadeObs.observe(card));


  // ---------- 9. TOOLTIPS EN REDES SOCIALES ----------
  const platformNames = {
    'linkedin-in': 'LinkedIn',
    'twitter':     'Twitter',
    'instagram':   'Instagram',
    'github':      'GitHub'
  };

  document.querySelectorAll('.social-icons a').forEach(icon => {
    icon.addEventListener('mouseenter', () => {
      const iconEl = icon.querySelector('i');
      if (!iconEl) return;
      const cls = Array.from(iconEl.classList).find(c => c.startsWith('fa-') && c !== 'fa-brands');
      const label = cls ? (platformNames[cls.replace('fa-', '')] || cls.replace('fa-', '').toUpperCase()) : '';
      if (!label) return;

      const tip = document.createElement('span');
      tip.className = 'social-tooltip';
      tip.innerText = label;
      icon.style.position = 'relative';
      icon.appendChild(tip);

      // Se elimina al terminar la animación CSS
      tip.addEventListener('animationend', () => tip.remove());
    });
  });


  console.log('%cNexora · Soluciones Tecnológicas ✓', 'color:#2AB8D4;font-weight:bold;font-size:13px;');
});
