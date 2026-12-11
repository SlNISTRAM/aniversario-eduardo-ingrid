/* ==========================================================================
   Configuración editable de la invitación
   ========================================================================== */
const EVENT_DATE = new Date('2026-12-13T16:00:00-05:00'); // Domingo 13 de diciembre, 4:00 PM (Lima)

// Galería Polaroid: cuando agregues tus fotos a assets/fotos/,
// actualizaremos estos nombres y frases con tus recuerdos reales.
const GALLERY_PHOTOS = [
  {
    src: 'assets/fotos/foto1.jpg',
    caption: 'El comienzo de nuestra historia',
    year: '1987',
    tilt: '-2.4deg',
    position: 'center 20%'
  },
  {
    src: 'assets/fotos/foto2.jpg',
    caption: 'Construyendo un hogar lleno de amor',
    year: 'Recuerdo',
    tilt: '2deg',
    position: 'center 15%'
  },
  {
    src: 'assets/fotos/foto3.jpg',
    caption: 'Risas y momentos inolvidables',
    year: 'Celebrando juntos',
    tilt: '-1.6deg',
    position: 'center 55%'
  },
  {
    src: 'assets/fotos/foto4.jpg',
    caption: 'Nuestra familia',
    year: 'Todos juntos',
    tilt: '2.3deg',
    position: 'center 35%'
  },
  {
    src: 'assets/fotos/foto5.jpg',
    caption: 'El amor que se multiplica',
    year: 'Con sus nietos',
    tilt: '-2deg',
    position: 'center 15%'
  },
  {
    src: 'assets/fotos/foto6.jpg',
    caption: 'Por muchos atardeceres más',
    year: 'Siempre juntos',
    tilt: '1.7deg',
    position: '85% 35%'
  }
];

/* ==========================================================================
   Empezar siempre desde arriba al recargar
   ========================================================================== */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

/* ==========================================================================
   Sobre interactivo + Arranque de música
   ========================================================================== */
const envelopeScreen = document.getElementById('envelope-screen');
const openEnvelopeBtn = document.getElementById('open-envelope-btn');
const invitationContent = document.getElementById('invitation-content');
const musicWidget = document.getElementById('music-widget');
const musicToggle = document.getElementById('music-toggle');
const musicStatus = document.getElementById('music-status');
const bgAudio = document.getElementById('bg-audio');

let audioAvailable = true;

bgAudio.addEventListener('error', () => {
  audioAvailable = false;
  musicStatus.textContent = 'Sin canción aún';
  musicToggle.classList.remove('is-playing');
});

function fadeInAudio(audioEl, targetVolume = 0.72) {
  audioEl.volume = 0;
  const playPromise = audioEl.play();
  if (!playPromise) return;

  playPromise
    .then(() => {
      musicToggle.classList.add('is-playing');
      musicToggle.setAttribute('aria-pressed', 'true');
      musicStatus.textContent = 'Alan Jackson';

      let vol = 0;
      const step = setInterval(() => {
        vol = Math.min(targetVolume, vol + 0.06);
        audioEl.volume = vol;
        if (vol >= targetVolume) clearInterval(step);
      }, 90);
    })
    .catch(() => {
      musicStatus.textContent = 'Tocar música';
    });
}

openEnvelopeBtn.addEventListener('click', () => {
  if (openEnvelopeBtn.classList.contains('is-opening')) return;
  openEnvelopeBtn.classList.add('is-opening');

  if (audioAvailable) {
    fadeInAudio(bgAudio);
  }

  setTimeout(() => {
    envelopeScreen.classList.add('is-dismissed');
    document.body.classList.remove('locked');
    window.scrollTo(0, 0);
    invitationContent.classList.add('is-visible');
    invitationContent.setAttribute('aria-hidden', 'false');
    musicWidget.hidden = false;
    observeReveals();
  }, 1050);
});

musicToggle.addEventListener('click', () => {
  if (!audioAvailable) return;

  if (bgAudio.paused) {
    fadeInAudio(bgAudio);
  } else {
    bgAudio.pause();
    musicToggle.classList.remove('is-playing');
    musicToggle.setAttribute('aria-pressed', 'false');
    musicStatus.textContent = 'En pausa';
  }
});

/* ==========================================================================
   Cuenta regresiva
   ========================================================================== */
const cdDays = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMins = document.getElementById('cd-mins');
const cdSecs = document.getElementById('cd-secs');
const cdMessage = document.getElementById('countdown-message');

function updateCountdown() {
  const now = new Date();
  const diff = EVENT_DATE - now;

  if (diff <= 0) {
    cdDays.textContent = '00';
    cdHours.textContent = '00';
    cdMins.textContent = '00';
    cdSecs.textContent = '00';
    cdMessage.hidden = false;
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  cdDays.textContent = String(days).padStart(2, '0');
  cdHours.textContent = String(hours).padStart(2, '0');
  cdMins.textContent = String(mins).padStart(2, '0');
  cdSecs.textContent = String(secs).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* ==========================================================================
   Galería Polaroid + Lightbox
   ========================================================================== */
const polaroidGrid = document.getElementById('polaroid-grid');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

function renderGallery() {
  polaroidGrid.innerHTML = '';

  GALLERY_PHOTOS.forEach((item, index) => {
    const card = document.createElement('figure');
    card.className = 'polaroid-card reveal';
    card.style.setProperty('--tilt', item.tilt);

    const media = document.createElement('div');
    media.className = 'polaroid-media';

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.caption;
    img.loading = 'lazy';
    if (item.position) {
      img.style.objectPosition = item.position;
    }

    const placeholder = document.createElement('div');
    placeholder.className = 'photo-placeholder';
    placeholder.innerHTML = `
      <span class="placeholder-label">Foto ${index + 1}</span>
      <span class="placeholder-path">${item.src}</span>
    `;

    img.addEventListener('error', () => {
      img.classList.add('is-missing');
      placeholder.classList.add('is-visible');
    });

    media.appendChild(img);
    media.appendChild(placeholder);

    const caption = document.createElement('figcaption');
    caption.className = 'polaroid-caption';
    caption.innerHTML = `${item.caption}<span class="polaroid-year">${item.year}</span>`;

    card.appendChild(media);
    card.appendChild(caption);

    card.addEventListener('click', () => {
      if (img.classList.contains('is-missing')) return;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption;
      lightboxCaption.textContent = `${item.caption} — ${item.year}`;
      lightbox.hidden = false;
    });

    polaroidGrid.appendChild(card);
  });
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = '';
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
});

renderGallery();

/* ==========================================================================
   Deslizador interactivo 1987 <-> Hoy
   ========================================================================== */
const compareFrame = document.getElementById('compare-frame');
const compareSlider = document.getElementById('compare-slider');

if (compareFrame && compareSlider) {
  const updateCompare = () => {
    compareFrame.style.setProperty('--pos', `${compareSlider.value}%`);
  };
  compareSlider.addEventListener('input', updateCompare);
  updateCompare();
}

/* ==========================================================================
   Animación suave al hacer scroll
   ========================================================================== */
function observeReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-inview'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  els.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   Partículas doradas sutiles de atardecer
   ========================================================================== */
function spawnSunMotes(containerId, count = 14) {
  const container = document.getElementById(containerId);
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const mote = document.createElement('span');
    mote.className = 'sun-mote';
    const size = 4 + Math.random() * 8;
    mote.style.width = `${size}px`;
    mote.style.height = `${size}px`;
    mote.style.left = `${Math.random() * 100}%`;
    mote.style.top = `${15 + Math.random() * 75}%`;
    mote.style.setProperty('--dur', `${7 + Math.random() * 7}s`);
    mote.style.setProperty('--delay', `${Math.random() * 6}s`);
    container.appendChild(mote);
  }
}

spawnSunMotes('intro-motes', 16);
spawnSunMotes('hero-motes', 18);

/* ==========================================================================
   Primeras estrellas suaves sobre el mar (banda azul)
   ========================================================================== */
const twilightStars = document.getElementById('twilight-stars');
if (twilightStars) {
  for (let i = 0; i < 18; i++) {
    const star = document.createElement('span');
    star.className = 'twilight-star';
    const size = 1.6 + Math.random() * 2.2;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${4 + Math.random() * 92}%`;
    star.style.top = `${8 + Math.random() * 72}%`;
    star.style.setProperty('--dur', `${2.8 + Math.random() * 3.5}s`);
    star.style.setProperty('--delay', `${Math.random() * 4}s`);
    twilightStars.appendChild(star);
  }
}

/* ==========================================================================
   Botón discreto "Volver arriba"
   ========================================================================== */
const backToTopBtn = document.getElementById('back-to-top');
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================================
   Brindis interactivo por sus 39 años
   ========================================================================== */
const toastBtn = document.getElementById('toast-btn');
const toastFeedback = document.getElementById('toast-feedback');
const celebrationLayer = document.getElementById('celebration-layer');

const TOAST_MESSAGES = [
  '¡Los amamos muchísimo, Mamá y Papá!',
  '¡Felices 39 años de amor y familia!',
  '¡Nos vemos este domingo frente al mar!'
];
let toastCount = 0;

if (toastBtn) {
  toastBtn.addEventListener('click', () => {
    const rect = toastBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const shapes = ['✦', '•', '♥', '✧'];
    const colors = ['#c86446', '#df9f53', '#e8b382', '#173152'];

    for (let i = 0; i < 24; i++) {
      const p = document.createElement('span');
      p.className = 'spark-particle';
      p.textContent = shapes[i % shapes.length];
      p.style.color = colors[i % colors.length];
      p.style.left = `${originX}px`;
      p.style.top = `${originY}px`;

      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.35;
      const dist = 65 + Math.random() * 125;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 36}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 200}deg`);

      celebrationLayer.appendChild(p);
      setTimeout(() => p.remove(), 1500);
    }

    toastFeedback.textContent = TOAST_MESSAGES[toastCount % TOAST_MESSAGES.length];
    toastCount++;
  });
}

/* ==========================================================================
   Contadores animados: 39 años en números
   ========================================================================== */
function animateStats() {
  const statEls = document.querySelectorAll('.stat-value[data-count]');
  if (!statEls.length) return;

  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString('es-PE');
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    statEls.forEach(runCounter);
    return;
  }

  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  statEls.forEach((el) => statObserver.observe(el));
}

animateStats();

/* ==========================================================================
   Barra sutil de progreso de lectura
   ========================================================================== */
const scrollProgress = document.getElementById('scroll-progress');
if (scrollProgress) {
  window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }, { passive: true });
}

/* ==========================================================================
   Guardar evento en calendario (.ics)
   ========================================================================== */
const calendarBtn = document.getElementById('calendar-btn');
if (calendarBtn) {
  calendarBtn.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Eduardo y Ingrid//39 Aniversario//ES',
      'BEGIN:VEVENT',
      'DTSTART:20261213T210000Z',
      'DTEND:20261214T010000Z',
      'SUMMARY:39 Aniversario Eduardo & Ingrid — Sunset en Barranco',
      'DESCRIPTION:Salimos 4:00 PM rumbo a Restaurante Javier para una cena viendo el sunset por los 39 años de casados de Mamá y Papá.',
      'LOCATION:Restaurante Javier, Bajada de los Baños 408, Barranco, Lima',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Aniversario-Eduardo-y-Ingrid.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}
