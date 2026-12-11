'use strict';

import { calcularRoi } from './roi.js';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const hasIO = () => typeof window !== 'undefined' && 'IntersectionObserver' in window;

/* ------------------------------------------------------------------ */
/* Reveal                                                              */
/* ------------------------------------------------------------------ */
function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  const showAll = () => items.forEach((el) => el.classList.add('is-visible'));

  if (prefersReducedMotion() || !hasIO()) {
    showAll();
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -10% 0px' }
  );

  items.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------------ */
/* Contadores                                                          */
/* ------------------------------------------------------------------ */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const formatter = new Intl.NumberFormat('es-PE');
  const reduced = prefersReducedMotion();

  const animate = (el) => {
    const original = el.textContent;
    const match = /^([+\-−]?)(\d+)(.*)$/.exec(original.trim());
    const target = Math.abs(Number(el.dataset.count));

    if (reduced || !Number.isFinite(target)) {
      el.textContent = original;
      return;
    }

    if (!match) {
      el.textContent = original;
      return;
    }

    const prefix = match[1] || '';
    const suffix = match[3] || '';
    const duration = 1100;
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const value = Math.round(easeOutCubic(progress) * target);
      el.textContent = prefix + formatter.format(value) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + formatter.format(target) + suffix;
      }
    };

    requestAnimationFrame(step);
  };

  if (reduced || !hasIO()) {
    counters.forEach((el) => {
      el.textContent = el.textContent;
    });
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------------ */
/* FAQ acordeón                                                        */
/* ------------------------------------------------------------------ */
function initFaq() {
  const questions = document.querySelectorAll('.faq-item .faq-question');
  if (!questions.length) return;

  const setExpanded = (question, expanded) => {
    const item = question.closest('.faq-item');
    if (item) item.classList.toggle('is-open', expanded);
    question.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  };

  questions.forEach((question) => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const isOpen = item && item.classList.contains('is-open');

      questions.forEach((other) => setExpanded(other, false));

      if (!isOpen) {
        setExpanded(question, true);
      }
    });
  });
}

/* ------------------------------------------------------------------ */
/* Sticky CTA                                                          */
/* ------------------------------------------------------------------ */
function initStickyCta() {
  const bar = document.querySelector('.sticky-cta');
  const hero = document.querySelector('.hero');
  if (!bar || !hero) return;

  if (!hasIO()) {
    bar.classList.add('is-visible');
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        bar.classList.toggle('is-visible', !entry.isIntersecting);
      });
    },
    { threshold: 0 }
  );

  io.observe(hero);
}

/* ------------------------------------------------------------------ */
/* Calculadora ROI                                                     */
/* ------------------------------------------------------------------ */
function initCalculadora() {
  const form = document.getElementById('roi-form');
  if (!form) return;

  const out = {
    tareas: document.getElementById('roi-tareas'),
    horas: document.getElementById('roi-horas'),
    mes: document.getElementById('roi-mes'),
    anio: document.getElementById('roi-anio'),
    cons: document.getElementById('roi-cons'),
    opt: document.getElementById('roi-opt'),
  };

  const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });
  const dinero = new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    maximumFractionDigits: 0,
  });

  const val = (name) => {
    const field = form.elements[name];
    return field ? field.value : 0;
  };

  const render = () => {
    const roi = calcularRoi({
      tecnicos: val('tecnicos'),
      tareasPorTecnicoDia: val('tareasPorTecnicoDia'),
      diasMes: val('diasMes'),
      minAdminPorTarea: val('minAdminPorTarea'),
      minRetrabajoPorTarea: val('minRetrabajoPorTarea'),
      pctRetrabajo: val('pctRetrabajo'),
      costoHora: val('costoHora'),
    });

    if (out.tareas) out.tareas.textContent = entero.format(Math.round(roi.tareasMes));
    if (out.horas) {
      out.horas.textContent = entero.format(
        Math.round(roi.horasAdminMes + roi.horasRetrabajoMes)
      );
    }
    if (out.mes) out.mes.textContent = dinero.format(roi.totalMes);
    if (out.anio) out.anio.textContent = dinero.format(roi.totalAnio);
    if (out.cons) out.cons.textContent = dinero.format(roi.conservador.totalAnio);
    if (out.opt) out.opt.textContent = dinero.format(roi.optimista.totalAnio);
  };

  form.addEventListener('input', render);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    render();
  });

  render();
}

/* ------------------------------------------------------------------ */
/* Carrusel                                                            */
/* ------------------------------------------------------------------ */
function initCarousel() {
  const container = document.querySelector('.carousel-container');
  const track = document.querySelector('.carousel-track');
  const slides = document.querySelectorAll('.carousel-slide');
  if (!container || !track || !slides.length) return;

  const dots = document.querySelectorAll('.carousel-dot');
  const prev = container.querySelector('.carousel-control.prev');
  const next = container.querySelector('.carousel-control.next');
  const count = slides.length;
  let index = 0;
  let step = 0;

  const measure = () => {
    if (slides.length > 1) {
      step = slides[1].offsetLeft - slides[0].offsetLeft;
    } else {
      step = slides[0] ? slides[0].offsetWidth : 0;
    }
    if (!step || Number.isNaN(step)) step = slides[0] ? slides[0].offsetWidth : 1;
  };

  const apply = () => {
    track.style.transform = 'translateX(' + (-index * step) + 'px)';
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  };

  const goTo = (i) => {
    index = Math.max(0, Math.min(count - 1, i));
    apply();
  };

  if (prev) prev.addEventListener('click', () => goTo(index - 1));
  if (next) next.addEventListener('click', () => goTo(index + 1));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.slide);
      if (Number.isFinite(target)) goTo(target);
    });
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measure();
      apply();
    }, 150);
  });

  measure();
  apply();
}

/* ------------------------------------------------------------------ */
/* Lightbox                                                            */
/* ------------------------------------------------------------------ */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const lightboxImg = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  const images = Array.from(document.querySelectorAll('.carousel-slide img'));
  if (!lightboxImg || !images.length) return;

  let current = 0;
  let opener = null;
  let isOpen = false;

  const render = (i) => {
    current = ((i % images.length) + images.length) % images.length;
    const img = images[current];
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';
    if (caption) caption.textContent = img.alt || '';
  };

  const open = (srcImg) => {
    if (isOpen) return;
    const idx = images.indexOf(srcImg);
    current = idx >= 0 ? idx : 0;
    opener = srcImg;
    render(current);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    isOpen = true;
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
  };

  const close = () => {
    if (!isOpen) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    isOpen = false;
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  };

  images.forEach((img) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => open(img));
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn) prevBtn.addEventListener('click', () => render(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => render(current + 1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) close();
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowLeft') {
      render(current - 1);
    } else if (event.key === 'ArrowRight') {
      render(current + 1);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Init                                                                */
/* ------------------------------------------------------------------ */
function init() {
  initReveal();
  initCounters();
  initFaq();
  initStickyCta();
  initCalculadora();
  initCarousel();
  initLightbox();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
