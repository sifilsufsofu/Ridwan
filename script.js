/**
 * ==========================================================================
 * PORTFOLIO RIDWAN — INTERACTIVE SCRIPT
 * Fitur Utama:
 * 1. Filter Kategori Real-Time (All, #Photography, #Typography)
 * 2. Pop-up Modal Detail Karya (Klik Kartu, Backdrop, & Tombol ESC)
 * 3. Dukungan Aksesibilitas Keyboard
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  try {
    initCategoryFilter();
    initProjectModal();
    initCustomCursor();
    initEditorialReveal();
    initScrollProgress();
    initMagneticButtons();
  } catch (error) {
    console.error('Terjadi kesalahan saat inisialisasi skrip portofolio:', error);
  }
});

/**
 * --------------------------------------------------------------------------
 * 1. SISTEM FILTER KATEGORI (#TAG)
 * - Mode "All": maksimal 3 Photography + 3 Typography (total 6 karya)
 * - Mode "#Photography" / "#Typography": menampilkan seluruh karya kategori tsb
 * --------------------------------------------------------------------------
 */
function initCategoryFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterButtons.length || !projectCards.length) return;

  const MAX_PER_CATEGORY_IN_ALL = 3;

  const applyFilter = (selectedCategory) => {
    // Perbarui status tombol aktif
    filterButtons.forEach((btn) => {
      const isCurrent = (btn.dataset.filter || 'all') === selectedCategory;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    // Penghitung kuota per kategori khusus saat tab "All" aktif
    const shownPerCategory = {
      photography: 0,
      typography: 0,
    };

    let visibleIndex = 0;

    projectCards.forEach((card) => {
      const cardCategory = (card.dataset.category || '').toLowerCase();
      let isMatch = false;

      if (selectedCategory === 'all') {
        if (
          Object.prototype.hasOwnProperty.call(shownPerCategory, cardCategory) &&
          shownPerCategory[cardCategory] < MAX_PER_CATEGORY_IN_ALL
        ) {
          isMatch = true;
          shownPerCategory[cardCategory] += 1;
        }
      } else {
        isMatch = cardCategory === selectedCategory;
      }

      if (isMatch) {
        card.classList.remove('is-hidden');

        // Reset dan jalankan ulang animasi cardReveal dari style.css
        card.style.animation = 'none';
        void card.offsetWidth; // Trigger reflow agar animasi terulang
        card.style.animation = '';
        card.style.animationDelay = `${visibleIndex * 55}ms`;

        visibleIndex += 1;
      } else {
        card.classList.add('is-hidden');
        card.style.animationDelay = '0ms';
      }
    });
  };

  // Terapkan aturan filter "All" langsung saat halaman pertama kali dibuka
  applyFilter('all');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCategory = button.dataset.filter || 'all';
      applyFilter(selectedCategory);
    });
  });
}

/**
 * --------------------------------------------------------------------------
 * 2. MODAL POP-UP DETAIL KARYA
 * Menampilkan gambar penuh, deskripsi, dan tools saat kartu karya diklik
 * --------------------------------------------------------------------------
 */
function initProjectModal() {
  const modalOverlay = document.getElementById('projectModal');
  const modalDialog = modalOverlay ? modalOverlay.querySelector('.modal-dialog') : null;
  const modalCloseBtn = document.getElementById('modalClose');
  const modalImage = document.getElementById('modalImage');
  const modalTag = document.getElementById('modalTag');
  const modalYear = document.getElementById('modalYear');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalTools = document.getElementById('modalTools');
  const projectCards = document.querySelectorAll('.project-card');

  if (!modalOverlay || !modalCloseBtn || !projectCards.length) return;

  let lastFocusedCard = null;
  let closeTimer = null;

  // Fungsi membuka modal dengan kompensasi scrollbar agar halaman tidak bergeser
  const openModal = (card) => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    const thumbImg = card.querySelector('.project-thumb img');

    const title = card.dataset.title || 'Untitled Project';
    const tag = card.dataset.tag || '';
    const year = card.dataset.year || '';
    const tools = card.dataset.tools || '-';
    const description = card.dataset.description || '';

    if (thumbImg && modalImage) {
      modalImage.src = thumbImg.src;
      modalImage.alt = thumbImg.alt || title;
    }

    if (modalTag) modalTag.textContent = tag;
    if (modalYear) modalYear.textContent = year;
    if (modalTitle) modalTitle.textContent = title;
    if (modalDescription) modalDescription.textContent = description;
    if (modalTools) modalTools.textContent = tools;

    lastFocusedCard = card;

    // Sembunyikan custom cursor saat modal detail terbuka
    const customCursor = document.getElementById('customCursor');
    if (customCursor) customCursor.classList.remove('is-active');

    // Kompensasi lebar scrollbar sebelum mengunci scroll halaman belakang
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = 'hidden';

    if (modalDialog) {
      modalDialog.scrollTop = 0;
    }

    // Jalankan transisi buka pada frame berikutnya agar animasi terbaca mulus
    requestAnimationFrame(() => {
      modalOverlay.classList.add('is-open');
      modalOverlay.setAttribute('aria-hidden', 'false');
      modalCloseBtn.focus({ preventScroll: true });
    });
  };

  // Fungsi menutup modal secara halus dan mengembalikan scroll setelah transisi selesai
  const closeModal = () => {
    if (!modalOverlay.classList.contains('is-open')) return;

    modalOverlay.classList.remove('is-open');
    modalOverlay.setAttribute('aria-hidden', 'true');

    if (lastFocusedCard) {
      lastFocusedCard.focus({ preventScroll: true });
    }

    closeTimer = setTimeout(() => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      closeTimer = null;
    }, 420);
  };

  // Pasang event klik & keyboard (Enter/Space) pada setiap kartu karya
  projectCards.forEach((card) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');

    card.addEventListener('click', () => openModal(card));

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(card);
      }
    });
  });

  // Tutup saat tombol "Close [ESC]" diklik
  modalCloseBtn.addEventListener('click', closeModal);

  // Tutup saat area gelap di luar kotak dialog diklik
  modalOverlay.addEventListener('click', (event) => {
    if (event.target === modalOverlay) {
      closeModal();
    }
  });

  // Tutup saat tombol Escape ditekan di keyboard
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalOverlay.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/**
 * --------------------------------------------------------------------------
 * 3. CUSTOM VIEWFINDER CURSOR ("VIEW [ + ]")
 * Muncul halus mengikuti kursor dengan efek pegas saat hover di atas karya
 * --------------------------------------------------------------------------
 */
function initCustomCursor() {
  const cursor = document.getElementById('customCursor');
  const projectCards = document.querySelectorAll('.project-card');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!cursor || !projectCards.length || !isFinePointer) return;

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let isActive = false;

  // Perbarui koordinat target saat mouse bergerak
  window.addEventListener(
    'mousemove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
    },
    { passive: true }
  );

  // Loop animasi lerp halus 60fps
  const renderCursor = () => {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;

    cursor.style.transform = `translate3d(${currentX + 16}px, ${currentY + 16}px, 0) scale(${isActive ? 1 : 0.85})`;
    requestAnimationFrame(renderCursor);
  };
  requestAnimationFrame(renderCursor);

  projectCards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      isActive = true;
      cursor.classList.add('is-active');
    });

    card.addEventListener('mouseleave', () => {
      isActive = false;
      cursor.classList.remove('is-active');
    });
  });
}

/**
 * --------------------------------------------------------------------------
 * 4. EDITORIAL MASKED TEXT REVEAL & SCROLL STAGGER
 * Memecah bio pembuka menjadi kata bermasker & memunculkan section saat scroll
 * --------------------------------------------------------------------------
 */
function initEditorialReveal() {
  const bioEl = document.querySelector('.intro-bio');

  if (bioEl) {
    const rawText = bioEl.textContent.trim().replace(/\s+/g, ' ');
    const words = rawText.split(' ');

    bioEl.innerHTML = words
      .map(
        (word, index) =>
          `<span class="reveal-mask"><span class="reveal-mask-inner" style="transition-delay: ${index * 32}ms">${word}</span></span>`
      )
      .join(' ');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bioEl.querySelectorAll('.reveal-mask-inner').forEach((span) => {
          span.classList.add('is-revealed');
        });
      });
    });
  }

  // Target elemen untuk animasi stagger saat di-scroll
  const scrollTargets = document.querySelectorAll(
    '.about-label, .about-content p, .capabilities-list li, .footer-inner'
  );

  if (!scrollTargets.length) return;

  scrollTargets.forEach((el, index) => {
    el.classList.add('reveal-on-scroll');
    el.style.transitionDelay = `${(index % 4) * 75}ms`;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    scrollTargets.forEach((el) => observer.observe(el));
  } else {
    scrollTargets.forEach((el) => el.classList.add('is-visible'));
  }
}

/**
 * --------------------------------------------------------------------------
 * 5. SCROLL PROGRESS BAR
 * Mengatur skala garis tipis di bawah navbar sesuai posisi scroll halaman
 * --------------------------------------------------------------------------
 */
function initScrollProgress() {
  const progressBar = document.getElementById('scrollProgress');
  if (!progressBar) return;

  let ticking = false;

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    progressBar.style.transform = `scaleX(${progress})`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
}

/**
 * --------------------------------------------------------------------------
 * 6. MAGNETIC FILTER BUTTONS
 * Tarikan magnet halus pada tombol filter saat kursor mendekat
 * --------------------------------------------------------------------------
 */
function initMagneticButtons() {
  const buttons = document.querySelectorAll('.filter-btn');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!buttons.length || !isFinePointer) return;

  buttons.forEach((btn) => {
    btn.addEventListener('mousemove', (event) => {
      const rect = btn.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left - rect.width / 2) * 0.28;
      const offsetY = (event.clientY - rect.top - rect.height / 2) * 0.35;

      btn.classList.add('is-magnetizing');
      btn.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.classList.remove('is-magnetizing');
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}