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

  // Fungsi membuka modal dan mengisi data dari atribut kartu yang diklik
  const openModal = (card) => {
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

    // Tampilkan modal dan kunci scroll halaman belakang
    modalOverlay.classList.add('is-open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Pindahkan fokus ke tombol close untuk aksesibilitas
    modalCloseBtn.focus();
  };

  // Fungsi menutup modal dan mengembalikan scroll halaman
  const closeModal = () => {
    if (!modalOverlay.classList.contains('is-open')) return;

    modalOverlay.classList.remove('is-open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastFocusedCard) {
      lastFocusedCard.focus();
    }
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