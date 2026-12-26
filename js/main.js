/* ==========================================================================
   ÖZERCAN MERMER — Etkileşimli Bileşenler
   Hero Geçişli Vitrin, Video Modal, Mobil Menü, Galeri Filtresi, Lightbox, Form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* 0. Tema Değiştirici (Yeşil Mermer <-> Beyaz Mermer) */
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    const syncThemeLabel = () => {
      const isLight = document.documentElement.dataset.theme === 'light';
      themeBtn.setAttribute('aria-label', isLight ? 'Yeşil Mermer Temasına Geç' : 'Beyaz Mermer Temasına Geç');
      themeBtn.setAttribute('title', isLight ? 'Yeşil Mermer' : 'Beyaz Mermer');
    };
    syncThemeLabel();
    themeBtn.addEventListener('click', () => {
      const nextIsLight = document.documentElement.dataset.theme !== 'light';
      if (nextIsLight) {
        document.documentElement.dataset.theme = 'light';
        localStorage.setItem('ozercan-theme', 'light');
      } else {
        delete document.documentElement.dataset.theme;
        localStorage.setItem('ozercan-theme', 'dark');
      }
      syncThemeLabel();
    });
  }

  /* 1. Sticky Header Scroll Shadow */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Hero Geçişli Mermer İşleri Slider */
  const heroSlider = document.getElementById('heroSlider');
  if (heroSlider) {
    const slides = Array.from(heroSlider.querySelectorAll('.hero-slide'));
    const dots = Array.from(document.querySelectorAll('.slider-dot'));
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    let current = 0;
    let timerId = null;

    const goToSlide = (idx) => {
      if (!slides.length) return;
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === current));
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === current);
        d.setAttribute('aria-selected', String(i === current));
      });
    };

    const startAuto = () => {
      stopAuto();
      timerId = window.setInterval(() => goToSlide(current + 1), 4500);
    };

    const stopAuto = () => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    prevBtn?.addEventListener('click', () => {
      goToSlide(current - 1);
      startAuto();
    });

    nextBtn?.addEventListener('click', () => {
      goToSlide(current + 1);
      startAuto();
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        startAuto();
      });
    });

    /* Touch Swipe on Hero Slider */
    let touchStartX = 0;
    heroSlider.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
        stopAuto();
      },
      { passive: true }
    );
    heroSlider.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 40) {
          goToSlide(diff < 0 ? current + 1 : current - 1);
        }
        startAuto();
      },
      { passive: true }
    );

    heroSlider.addEventListener('mouseenter', stopAuto);
    heroSlider.addEventListener('mouseleave', startAuto);

    goToSlide(0);
    startAuto();
  }

  /* 4. Tanıtım Videosu Modal */
  const videoModal = document.getElementById('videoModal');
  const modalVideo = document.getElementById('modalVideo');
  const videoClose = document.getElementById('videoModalClose');
  const videoTriggers = document.querySelectorAll('[data-open-video]');

  if (videoModal && modalVideo && videoTriggers.length) {
    const openVideoModal = () => {
      videoModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      modalVideo.currentTime = 0;
      const playPromise = modalVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };

    const closeVideoModal = () => {
      videoModal.classList.remove('open');
      document.body.style.overflow = '';
      modalVideo.pause();
    };

    videoTriggers.forEach((btn) => {
      btn.addEventListener('click', openVideoModal);
    });

    videoClose?.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('open')) {
        closeVideoModal();
      }
    });
  }

  /* 5. Scroll Reveal */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* 6. Gallery Category Filtering (isler.html) */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const workCards = Array.from(document.querySelectorAll('.work-card[data-category]'));

  if (filterButtons.length && workCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        workCards.forEach((card) => {
          const match = category === 'all' || card.dataset.category === category;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* 7. Lightbox Viewer for Works Gallery (with Touch Swipe) */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbDesc = document.getElementById('lightboxDesc');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  const clickableCards = Array.from(document.querySelectorAll('.work-card[data-category]'));
  let activeIndex = 0;

  const getVisibleCards = () =>
    clickableCards.filter((c) => !c.classList.contains('is-hidden'));

  const showLightboxAt = (index) => {
    const visible = getVisibleCards();
    if (!visible.length || !lightbox || !lbImg) return;
    activeIndex = (index + visible.length) % visible.length;
    const card = visible[activeIndex];
    const img = card.querySelector('img');
    const title = card.querySelector('h3')?.textContent || '';
    const desc = card.querySelector('p')?.textContent || '';

    lbImg.src = img.src;
    lbImg.alt = img.alt;
    if (lbTitle) lbTitle.textContent = title;
    if (lbDesc) lbDesc.textContent = desc;

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (lightbox && clickableCards.length) {
    clickableCards.forEach((card) => {
      card.addEventListener('click', () => {
        const visible = getVisibleCards();
        const idx = visible.indexOf(card);
        if (idx !== -1) showLightboxAt(idx);
      });
    });

    lbClose?.addEventListener('click', closeLightbox);
    lbPrev?.addEventListener('click', () => showLightboxAt(activeIndex - 1));
    lbNext?.addEventListener('click', () => showLightboxAt(activeIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    let lbStartX = 0;
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        lbStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - lbStartX;
        if (Math.abs(diff) > 45) {
          showLightboxAt(diff < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightboxAt(activeIndex - 1);
      if (e.key === 'ArrowRight') showLightboxAt(activeIndex + 1);
    });
  }
});
