/**
 * ============================================================================
 * JAVASCRIPT PRINCIPAL - FUNDACIÓN ESPERANZA VIVA
 * Funcionalidades interactivas, validaciones y animaciones sin dependencias externas
 * ============================================================================
 */

/**
 * URL de la aplicación web de Google Apps Script que guarda los mensajes
 * del formulario de contacto en Google Sheets.
 * Ver instrucciones en: google-apps-script/LEEME.md
 */
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxfJ-5qEEvk2yqEjRuk2tVT9MB4fc6yvSj95SkjbgFpBeddY03Iq0zpsym9sX9D63P0Aw/exec';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Navegación Móvil (Menú hamburguesa)
  initMobileMenu();

  // 2. Efecto de cabecera al hacer scroll
  initHeaderScroll();

  // 3. Enlaces activos en navegación según la sección visible
  initScrollSpy();

  // 4. Animación de números / estadísticas de impacto
  initCounterAnimation();

  // 5. Calculadora / Selector de donaciones interactivo
  initDonationWidget();

  // 6. Validación y envío del formulario de contacto
  initContactForm();

  // 7. Formulario de Newsletter (Pie de página)
  initNewsletterForm();

  // 8. Botón flotante para subir (Scroll to top)
  initScrollTop();

  // 9. Sistema de modales
  initModals();

  // 10. Videos de YouTube en las galerías (se cargan solo al hacer clic)
  initGalleryVideos();

  // 11. Franja de logos de aliados: solo se mueve cuando está en pantalla
  initLogoMarquee();

  // 12. Enlaces de correo: en computador abren Gmail, en celular la app de correo
  initMailLinks();

  // 13. Filtros de categorías en Noticias
  initNewsFilters();

  // 14. Documento dinámico de Noticias (desde Google Sheets)
  initNewsDocument();
});

/* ==========================================================================
   13. FILTROS DE NOTICIAS
   Filtra las tarjetas de noticias por categoría en noticias.html.
   ========================================================================== */
function initNewsFilters() {
  const buttons = document.querySelectorAll('.news-filter-btn');
  const cards = document.querySelectorAll('.news-card[data-category]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach((item) => {
        const isCurrent = item === btn;
        item.classList.toggle('active', isCurrent);
        item.setAttribute('aria-pressed', String(isCurrent));
      });

      cards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });
}

/* ==========================================================================
   14. DOCUMENTO DINÁMICO EN NOTICIAS
   Permite actualizar el documento (enlace, título, descripción y etiqueta)
   desde la pestaña "Noticias" de Google Sheets sin modificar el código.
   ========================================================================== */
function isSafeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getDocumentEmbedUrl(rawUrl) {
  if (!isSafeHttpUrl(rawUrl)) return null;
  try {
    const url = new URL(rawUrl);
    if (url.hostname.endsWith('canva.com')) {
      const match = url.pathname.match(/^(\/design\/[^/]+\/[^/]+)/);
      if (match) return `https://www.canva.com${match[1]}/view?embed`;
    }
    if (url.hostname === 'drive.google.com') {
      const match = url.pathname.match(/\/file\/d\/([^/]+)/);
      if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    if (url.pathname.toLowerCase().endsWith('.pdf')) {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function renderDocumentEmbed(embedBox, url, title) {
  if (!embedBox) return;
  const embedUrl = getDocumentEmbedUrl(url);
  if (!embedUrl) {
    embedBox.hidden = true;
    embedBox.replaceChildren();
    return;
  }

  const currentIframe = embedBox.querySelector('iframe');
  if (currentIframe && currentIframe.src === embedUrl) {
    embedBox.hidden = false;
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.src = embedUrl;
  iframe.title = title || 'Vista previa del documento de Noticias';
  iframe.loading = 'lazy';
  iframe.allowFullscreen = true;
  embedBox.replaceChildren(iframe);
  embedBox.hidden = false;
}

function initNewsDocument() {
  const card = document.getElementById('newsDocumentCard');
  if (!card) return;

  const titleEl = document.getElementById('newsDocTitle');
  const descEl = document.getElementById('newsDocDescription');
  const labelEl = document.getElementById('newsDocLabel');
  const updatedEl = document.getElementById('newsDocUpdated');
  const linkEl = document.getElementById('newsDocLink');
  const embedBox = document.getElementById('newsDocEmbed');

  if (linkEl) {
    renderDocumentEmbed(embedBox, linkEl.getAttribute('href'), titleEl?.textContent);
  }

  if (!GOOGLE_SHEET_URL || !isSafeHttpUrl(GOOGLE_SHEET_URL)) return;

  const endpoint = `${GOOGLE_SHEET_URL}?tipo=noticias`;
  fetch(endpoint, { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || data.result !== 'success') return;

      if (titleEl && data.title) titleEl.textContent = data.title;
      if (descEl && data.description) descEl.textContent = data.description;
      if (labelEl && data.label) labelEl.textContent = data.label;
      if (updatedEl && data.updated) updatedEl.textContent = data.updated;

      if (linkEl && data.url && isSafeHttpUrl(data.url)) {
        linkEl.setAttribute('href', data.url);
        renderDocumentEmbed(embedBox, data.url, data.title || titleEl?.textContent);
      }
    })
    .catch(() => {
      // Mantiene el enlace predeterminado si aún no está configurado doGet o sin conexión
    });
}

/* ==========================================================================
   12. ENLACES DE CORREO
   En muchos computadores un enlace "mailto:" no hace nada si no hay un
   programa de correo configurado. Por eso, en computador se abre un
   mensaje nuevo en Gmail (en otra pestaña). En celulares y tabletas se
   deja el "mailto:", que abre la aplicación de correo del teléfono.
   ========================================================================== */
function initMailLinks() {
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouchDevice) return;

  document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
    link.addEventListener('click', (event) => {
      const address = link.getAttribute('href').replace('mailto:', '').split('?')[0];
      const gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(address);
      const win = window.open(gmailUrl, '_blank', 'noopener');
      // Si el navegador bloquea la pestaña nueva, se usa el enlace normal
      if (win !== null) event.preventDefault();
    });
  });
}

/* ==========================================================================
   11. FRANJA DE LOGOS
   Pausa la animación mientras la franja no se ve, para no gastar
   procesador ni batería en el celular.
   ========================================================================== */
function initLogoMarquee() {
  const marquee = document.querySelector('.logo-marquee');
  if (!marquee) return;

  const track = marquee.querySelector('.logo-marquee-track');
  if (track && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        marquee.classList.toggle('is-offscreen', !entry.isIntersecting);
      });
    });
    observer.observe(marquee);
  }

  marquee.querySelectorAll('.logo-marquee-arrow').forEach(button => {
    button.addEventListener('click', () => scrollLogoMarquee(button.dataset.direction));
  });
}

function scrollLogoMarquee(direction) {
  const track = document.querySelector('.logo-marquee-track');
  const group = track && track.querySelector('.logo-marquee-group');
  if (!track || !group) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const amount = group.offsetWidth;
  const currentX = new DOMMatrixReadOnly(window.getComputedStyle(track).transform).m41;
  const targetX = direction === 'next' ? currentX - amount : currentX + amount;

  track.style.animation = 'none';
  track.style.transition = 'transform 0.6s ease';
  track.style.transform = `translateX(${targetX}px)`;

  const onTransitionEnd = (event) => {
    if (event.propertyName !== 'transform') return;
    track.style.transition = '';
    track.style.transform = '';
    track.style.animation = '';
  };
  track.addEventListener('transitionend', onTransitionEnd);
}

/* ==========================================================================
   10. VIDEOS EN GALERÍAS
   Muestra la portada del video y, al hacer clic, la reemplaza por el
   reproductor de YouTube dentro de la misma casilla de la galería.
   ========================================================================== */
function initGalleryVideos() {
  document.querySelectorAll('.gallery-video[data-youtube-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.youtubeId;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = button.getAttribute('aria-label') || 'Video de YouTube';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;

      const wrapper = document.createElement('div');
      wrapper.className = button.className.replace('gallery-video', 'gallery-video gallery-video--playing');
      wrapper.appendChild(iframe);
      button.replaceWith(wrapper);
      iframe.focus();
    });
  });
}

/* ==========================================================================
   1. NAVEGACIÓN MÓVIL
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = navLinks.classList.toggle('active');
    toggleBtn.setAttribute('aria-expanded', isExpanded);
  });

  // Cerrar al hacer clic en un enlace
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Cerrar al hacer clic fuera del menú
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !toggleBtn.contains(e.target)) {
      navLinks.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ==========================================================================
   2. CABECERA AL HACER SCROLL
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });
}

/* ==========================================================================
   3. SCROLL SPY (Enlace activo según sección)
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        // Solo cambia el enlace activo si la sección está en el menú
        // (así no se pierde el resaltado en páginas como Quiénes somos o los programas).
        const hasLink = [...navLinks].some(link => link.getAttribute('href') === `#${id}`);
        if (!hasLink) return;
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(section => observer.observe(section));
}

/* ==========================================================================
   4. ANIMACIÓN DE NÚMEROS / CONTADORES
   ========================================================================== */
function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  let hasRun = false;

  const runCounters = () => {
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const prefix = counter.getAttribute('data-prefix') || '';
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 1800; // ms
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(easeOut * target);

        counter.textContent = `${prefix}${currentVal.toLocaleString()}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
        }
      };

      requestAnimationFrame(updateCounter);
    });
  };

  const impactBar = document.querySelector('.impact-bar');
  if (!impactBar) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasRun) {
        hasRun = true;
        runCounters();
      }
    });
  }, { threshold: 0.2 });

  observer.observe(impactBar);
}

/* ==========================================================================
   5. CALCULADORA Y SELECTOR DE DONACIONES
   ========================================================================== */
function initDonationWidget() {
  const freqBtns = document.querySelectorAll('.freq-btn');
  const amountBtns = document.querySelectorAll('.amount-btn');
  const customInput = document.getElementById('customAmount');
  const impactDesc = document.getElementById('impactDescription');
  const donateSubmitBtn = document.getElementById('btnStartDonation');

  let selectedFrequency = 'Única vez';
  let selectedAmount = 25;

  const impactEquivalencies = {
    10: 'Permite entregar 1 kit de útiles escolares a un niño de escasos recursos.',
    25: 'Proporciona una canasta de alimentos básicos para una familia durante 1 semana.',
    50: 'Financia atención médica general y medicamentos para 2 niños.',
    100: 'Cubre la beca educativa integral y talleres de nutrición durante 1 mes.'
  };

  function updateImpactText(amount) {
    if (!impactDesc) return;
    if (impactEquivalencies[amount]) {
      impactDesc.textContent = impactEquivalencies[amount];
    } else if (amount > 0) {
      impactDesc.textContent = `Tu aporte de $${amount} USD será destinado directamente a los programas prioritarios de educación y nutrición.`;
    } else {
      impactDesc.textContent = 'Selecciona o ingresa una cantidad para conocer el impacto de tu apoyo.';
    }
  }

  // Frecuencia (Única / Mensual)
  freqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      freqBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedFrequency = btn.getAttribute('data-freq');
    });
  });

  // Botones de monto fijo
  amountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      amountBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedAmount = parseInt(btn.getAttribute('data-amount'), 10);
      if (customInput) customInput.value = '';
      updateImpactText(selectedAmount);
    });
  });

  // Entrada personalizada
  if (customInput) {
    customInput.addEventListener('input', (e) => {
      amountBtns.forEach(b => b.classList.remove('active'));
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val > 0) {
        selectedAmount = val;
      } else {
        selectedAmount = 0;
      }
      updateImpactText(selectedAmount);
    });
  }

  // Botón procesar donación
  if (donateSubmitBtn) {
    donateSubmitBtn.addEventListener('click', () => {
      if (selectedAmount <= 0) {
        showToast('Por favor, selecciona o ingresa un monto válido.', 'error');
        return;
      }

      // Rellenar información en el modal de confirmación
      document.getElementById('modalDonationAmount').textContent = `$${selectedAmount} USD`;
      document.getElementById('modalDonationFreq').textContent = selectedFrequency;
      
      openModal('donationSuccessModal');
    });
  }
}

/* ==========================================================================
   6. FORMULARIO DE CONTACTO Y VOLUNTARIADO
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const typeSelect = document.getElementById('contactType');
  const messageInput = document.getElementById('contactMessage');
  const submitBtn = form.querySelector('button[type="submit"]');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateField(input, condition) {
    if (!condition) {
      input.classList.add('invalid');
      return false;
    } else {
      input.classList.remove('invalid');
      return true;
    }
  }

  // Validaciones en tiempo real
  nameInput.addEventListener('input', () => {
    validateField(nameInput, nameInput.value.trim().length >= 3);
  });

  emailInput.addEventListener('input', () => {
    validateField(emailInput, emailRegex.test(emailInput.value.trim()));
  });

  messageInput.addEventListener('input', () => {
    validateField(messageInput, messageInput.value.trim().length >= 10);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isNameValid = validateField(nameInput, nameInput.value.trim().length >= 3);
    const isEmailValid = validateField(emailInput, emailRegex.test(emailInput.value.trim()));
    const isMessageValid = validateField(messageInput, messageInput.value.trim().length >= 10);

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      showToast('Por favor completa todos los campos requeridos correctamente.', 'error');
      return;
    }

    if (!GOOGLE_SHEET_URL || GOOGLE_SHEET_URL.startsWith('PEGA_AQUI')) {
      console.warn('Configura GOOGLE_SHEET_URL en js/main.js para recibir los mensajes.');
      showToast('El formulario aún no está configurado. Escríbenos a contacto@acsieteochenta.com', 'error');
      return;
    }

    // Datos que se guardan en la hoja de cálculo
    const checkedReason = form.querySelector('input[name="contactType"]:checked');
    const reasonText = checkedReason
      ? checkedReason.closest('label').querySelector('span').textContent.trim()
      : '';
    const visitorName = nameInput.value.trim();

    const data = new URLSearchParams({
      nombre: visitorName,
      correo: emailInput.value.trim(),
      organizacion: document.getElementById('contactOrg').value.trim(),
      motivo: reasonText,
      mensaje: messageInput.value.trim(),
      website: document.getElementById('contactWebsite').value // campo antispam
    });

    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Enviando mensaje...';

    fetch(GOOGLE_SHEET_URL, { method: 'POST', body: data })
      .then(res => res.json())
      .then(result => {
        if (result.result !== 'success') throw new Error(result.error || 'Error al guardar');
        form.reset();
        document.getElementById('thankYouName').textContent = visitorName || 'amigo/a';
        openModal('contactSuccessModal');
      })
      .catch(err => {
        console.error('Error enviando el formulario:', err);
        showToast('No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos a contacto@acsieteochenta.com', 'error');
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      });
  });
}

/* ==========================================================================
   7. FORMULARIO DE NEWSLETTER
   ========================================================================== */
function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  const emailInput = form.querySelector('input[type="email"]');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!emailInput || !emailRegex.test(emailInput.value.trim())) {
      showToast('Ingresa un correo electrónico válido.', 'error');
      return;
    }

    showToast('¡Gracias por unirte a nuestro boletín de noticias!');
    form.reset();
  });
}

/* ==========================================================================
   8. BOTÓN SCROLL TO TOP
   ========================================================================== */
function initScrollTop() {
  const scrollBtn = document.getElementById('scrollTopBtn');
  if (!scrollBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  }, { passive: true });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==========================================================================
   9. MODALES Y NOTIFICACIONES TOAST
   ========================================================================== */
function initModals() {
  const closeBtns = document.querySelectorAll('[data-close-modal]');
  const overlays = document.querySelectorAll('.modal-overlay');

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) closeModal(modal.id);
    });
  });

  // Cerrar al hacer clic en el fondo oscuro
  overlays.forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  // Cerrar con tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      overlays.forEach(modal => {
        if (modal.classList.contains('open')) {
          closeModal(modal.id);
        }
      });
    }
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('appToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'appToast';
    toast.className = 'toast toast-success';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  if (type === 'error') {
    toast.style.borderLeftColor = 'var(--accent)';
  } else {
    toast.style.borderLeftColor = 'var(--primary)';
  }

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
