document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const navMenu = document.getElementById('navMenu');
  const navOverlay = document.getElementById('navOverlay');
  const navLinks = document.querySelectorAll('.nav-item > .nav-link');

  // Open Mobile Drawer
  const openMenu = () => {
    navMenu.classList.add('active');
    navOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scroll
  };

  // Close Mobile Drawer
  const closeMenu = () => {
    navMenu.classList.remove('active');
    navOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  };

  if (mobileToggle) mobileToggle.addEventListener('click', openMenu);
  if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', closeMenu);
  if (navOverlay) navOverlay.addEventListener('click', closeMenu);

  // Mobile Accordion Dropdowns Handler
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Execute accordion toggle only on mobile view (window width <= 992px)
      if (window.innerWidth <= 992) {
        const dropdown = link.nextElementSibling;

        if (dropdown && dropdown.classList.contains('dropdown-menu')) {
          e.preventDefault(); // Prevent default link navigation for parents

          // Close other open dropdowns inside mobile view
          document.querySelectorAll('.dropdown-menu').forEach(item => {
            if (item !== dropdown) {
              item.classList.remove('mobile-open');
            }
          });

          // Toggle current dropdown
          dropdown.classList.toggle('mobile-open');
        }
      }
    });
  });

  // --- AUTO-HIGHLIGHT CURRENT ACTIVE NAV TAB & TOP BAR LINK ---
  try {
    const currentPath = (window.location.pathname || '').toLowerCase();
    const rawFile = currentPath.split('/').pop().split('?')[0].split('#')[0] || '';
    const currentFile = rawFile || 'index.html';

    const menuNavLinks = document.querySelectorAll('.nav-menu .nav-link');
    const topBarLinks = document.querySelectorAll('.top-bar-links a');

    // 1. Check existing active links and sync their parent item
    document.querySelectorAll('.nav-menu .nav-link.active').forEach(activeLink => {
      const parent = activeLink.closest('.nav-item');
      if (parent) parent.classList.add('active');
    });

    const hasActiveNavLink = document.querySelector('.nav-menu .nav-link.active') !== null;

    if (!hasActiveNavLink) {
      menuNavLinks.forEach(link => {
        const href = (link.getAttribute('href') || '').toLowerCase().trim();
        if (!href || href === '#') return;
        const linkFile = href.split('/').pop().split('?')[0].split('#')[0];

        let isMatch = false;

        if (linkFile === currentFile) {
          isMatch = true;
        } else if ((currentFile === 'studyabroad.html' || currentFile === 'guides.html') && linkFile === 'guides.html') {
          isMatch = true;
        } else if ((currentPath.includes('/countries/') || currentFile.includes('destination')) && linkFile === 'destinations.html') {
          isMatch = true;
        } else if ((currentPath.includes('/universities/') || currentFile.includes('universit')) && linkFile === 'universities.html') {
          isMatch = true;
        }

        if (isMatch) {
          link.classList.add('active');
          const parentItem = link.closest('.nav-item');
          if (parentItem) parentItem.classList.add('active');
        }
      });
    }

    // 2. Highlight Top Bar Links (About Us, Contact)
    topBarLinks.forEach(link => {
      const href = (link.getAttribute('href') || '').toLowerCase().trim();
      if (!href || href === '#') return;
      const linkFile = href.split('/').pop().split('?')[0].split('#')[0];

      if (linkFile === currentFile) {
        link.classList.add('active');
      }
    });
  } catch (err) {
    console.warn('Active nav highlight handler:', err);
  }
});


document.addEventListener('DOMContentLoaded', () => {
  // --- 1. DYNAMIC SEARCH TYPING EFFECT ---
  const searchWords = [
    "Search courses...",
    "Search universities...",
    "Search destinations...",
    "Search careers..."
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpeed = 100;
  const erasingSpeed = 50;
  const delayBetween = 2000;

  const searchInputEl = document.getElementById('dynamicSearchInput');

  function typeSearchEffect() {
    if (!searchInputEl) return;

    const currentWord = searchWords[wordIndex];

    if (isDeleting) {
      searchInputEl.setAttribute('placeholder', currentWord.substring(0, charIndex - 1));
      charIndex--;
    } else {
      searchInputEl.setAttribute('placeholder', currentWord.substring(0, charIndex + 1));
      charIndex++;
    }

    let currentSpeed = isDeleting ? erasingSpeed : typingSpeed;

    if (!isDeleting && charIndex === currentWord.length) {
      currentSpeed = delayBetween;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % searchWords.length;
      currentSpeed = 500;
    }

    setTimeout(typeSearchEffect, currentSpeed);
  }

  typeSearchEffect();

  // --- 2. COUNTRY CAROUSEL (15 Seconds Rotation) ---
  const cards = document.querySelectorAll('.country-card');
  const dots = document.querySelectorAll('.dot');
  let currentCard = 0;
  let carouselTimer = null;

  function showSlide(index) {
    if (cards.length === 0) return;

    cards.forEach(card => card.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    // Safe index handling
    const safeIndex = index % cards.length;

    if (cards[safeIndex]) cards[safeIndex].classList.add('active');
    if (dots[safeIndex]) dots[safeIndex].classList.add('active');

    currentCard = safeIndex;
  }

  function startCarousel() {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = setInterval(() => {
      showSlide(currentCard + 1);
    }, 15000); // 15 Seconds
  }

  if (cards.length > 0) {
    showSlide(0);
    startCarousel();

    // Manual Dot Clicks
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showSlide(index);
        startCarousel(); // Timer reset on click
      });
    });
  }
});


// --- TESTIMONIALS 7-SECOND CAROUSEL ---
document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('reviewsTrack');
  const dotsContainer = document.getElementById('reviewsDots');
  const cards = document.querySelectorAll('.review-card');

  if (!track || cards.length === 0) return;

  let currentIndex = 0;
  let cardsPerPage = window.innerWidth <= 992 ? 1 : 3;
  let totalPages = Math.ceil(cards.length / cardsPerPage);

  // Build Dots
  function buildDots() {
    dotsContainer.innerHTML = '';
    cardsPerPage = window.innerWidth <= 992 ? 1 : 3;
    totalPages = Math.ceil(cards.length / cardsPerPage);

    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('span');
      dot.classList.add('dot');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToPage(i));
      dotsContainer.appendChild(dot);
    }
  }

  function goToPage(pageIndex) {
    currentIndex = pageIndex;
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach(d => d.classList.remove('active'));
    if (dots[pageIndex]) dots[pageIndex].classList.add('active');

    // Slide distance
    const percentage = pageIndex * 100;
    track.style.transform = `translateX(-${percentage}%)`;
  }

  // Auto Rotation every 7 Seconds
  setInterval(() => {
    currentIndex = (currentIndex + 1) % totalPages;
    goToPage(currentIndex);
  }, 7000);

  buildDots();

  window.addEventListener('resize', () => {
    buildDots();
    goToPage(0);
  });
});


// --- VIDEO REELS 7-SECOND CAROUSEL ---
document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('videoTrack');
  const windowEl = track ? track.parentElement : null;
  const dotsContainer = document.getElementById('videoDots');
  const prevBtn = document.getElementById('reelPrevBtn');
  const nextBtn = document.getElementById('reelNextBtn');
  const cards = track ? track.querySelectorAll('.reel-card') : [];

  if (!track || !windowEl || cards.length === 0) return;

  let currentIndex = 0;
  let cardsPerPage = window.innerWidth <= 992 ? 1 : 3;
  let totalPages = Math.ceil(cards.length / cardsPerPage);
  let autoTimer;

  function buildDots() {
    dotsContainer.innerHTML = '';
    cardsPerPage = window.innerWidth <= 992 ? 1 : 3;
    totalPages = Math.ceil(cards.length / cardsPerPage);

    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('span');
      dot.classList.add('dot');
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToPage(i);
        resetAutoRotate();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function goToPage(pageIndex) {
    currentIndex = Math.max(0, Math.min(pageIndex, totalPages - 1));
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach(d => d.classList.remove('active'));
    if (dots[currentIndex]) dots[currentIndex].classList.add('active');

    const targetCardIndex = Math.min(currentIndex * cardsPerPage, cards.length - 1);
    const maxOffset = Math.max(0, track.scrollWidth - windowEl.clientWidth);
    const offset = Math.min(cards[targetCardIndex].offsetLeft, maxOffset);
    track.style.transform = `translateX(-${offset}px)`;
  }

  function resetAutoRotate() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      currentIndex = (currentIndex + 1) % totalPages;
      goToPage(currentIndex);
    }, 7000);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + totalPages) % totalPages;
      goToPage(currentIndex);
      resetAutoRotate();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % totalPages;
      goToPage(currentIndex);
      resetAutoRotate();
    });
  }

  buildDots();
  goToPage(0);
  resetAutoRotate();

  window.addEventListener('resize', () => {
    const newCardsPerPage = window.innerWidth <= 992 ? 1 : 3;
    if (newCardsPerPage !== cardsPerPage) {
      currentIndex = 0;
      buildDots();
    }
    goToPage(currentIndex);
  });
});


// --- GALLERY 10-SECOND IMAGE CROSS-FADE ---
document.addEventListener('DOMContentLoaded', () => {
  const faders = document.querySelectorAll('.card-image-fader');

  if (faders.length === 0) return;

  setInterval(() => {
    faders.forEach(fader => {
      const images = fader.querySelectorAll('.gallery-img');
      if (images.length < 2) return;

      let activeIndex = 0;
      images.forEach((img, idx) => {
        if (img.classList.contains('active')) {
          activeIndex = idx;
        }
      });

      // Switch to next image
      images[activeIndex].classList.remove('active');
      const nextIndex = (activeIndex + 1) % images.length;
      images[nextIndex].classList.add('active');
    });
  }, 10000); // 10 Seconds Interval
});


// --- FIXED CUSTOM DROPDOWN INTERACTIVITY ---
document.addEventListener('DOMContentLoaded', () => {
  const trigger = document.getElementById('customSelectTrigger');
  const menu = document.getElementById('customOptionsMenu');
  const hiddenInput = document.getElementById('destinationInput');

  if (!trigger || !menu) return;

  // Toggle Dropdown Menu
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = menu.classList.contains('open');

    // Close any other open dropdowns first
    document.querySelectorAll('.custom-options-menu').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.custom-select-trigger').forEach(t => t.classList.remove('active-trigger'));

    if (!isOpen) {
      menu.classList.add('open');
      trigger.classList.add('active-trigger');
    }
  });

  // Handle Option Selection using Event Delegation
  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.option-item');
    if (!item) return;

    const value = item.getAttribute('data-value');
    const text = item.querySelector('span') ? item.querySelector('span').innerText : item.innerText;
    const selectedSpan = trigger.querySelector('.selected-value');

    if (selectedSpan) {
      selectedSpan.innerText = text;
      selectedSpan.style.color = '#1f2937';
    }

    if (hiddenInput) {
      hiddenInput.value = value;
    }

    // Close menu after selection
    menu.classList.remove('open');
    trigger.classList.remove('active-trigger');
  });

  // Close when clicking anywhere outside
  document.addEventListener('click', (e) => {
    if (!trigger.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
      trigger.classList.remove('active-trigger');
    }
  });
});

// --- GLOBAL SEARCH MODAL INTERACTIVITY ---
document.addEventListener('DOMContentLoaded', () => {
  const modalOverlay = document.getElementById('searchModalOverlay');
  const modalClose = document.getElementById('searchModalClose');
  // Header me search button or icon search trigger
  const searchTriggers = document.querySelectorAll('.search-trigger-btn, .header-search-icon, #globalSearchTrigger');

  if (!modalOverlay) return;

  // Open Modal
  searchTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden'; // Prevent page background scroll
      setTimeout(() => {
        const input = document.getElementById('popupSearchInput');
        if (input) input.focus();
      }, 200);
    });
  });

  // Close Modal
  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);

  // Close on Backdrop Click
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close on Escape Key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });

  // Destinations Slider Controls inside Popup
  const destTrack = document.getElementById('popupDestTrack');
  const prevBtn = document.getElementById('popupDestPrev');
  const nextBtn = document.getElementById('popupDestNext');

  if (destTrack && prevBtn && nextBtn) {
    nextBtn.addEventListener('click', () => {
      destTrack.scrollBy({ left: 160, behavior: 'smooth' });
    });
    prevBtn.addEventListener('click', () => {
      destTrack.scrollBy({ left: -160, behavior: 'smooth' });
    });
  }

  // Filter Pills Logic
  const filterPills = document.querySelectorAll('.filter-pill');
  const sections = document.querySelectorAll('.popup-section');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.getAttribute('data-filter');

      sections.forEach(sec => {
        const secType = sec.getAttribute('data-section');
        if (filter === 'all' || filter === secType) {
          sec.style.display = 'block';
        } else {
          sec.style.display = 'none';
        }
      });
    });
  });
});

// --- SMART FLOATING BAR (CENTERED, SHOWS ON SCROLL UP, HIDES ON SCROLL DOWN, HERO & FOOTER) ---
document.addEventListener('DOMContentLoaded', () => {
  const floatingBar = document.getElementById('floatingCounselBar');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const footer = document.querySelector('.site-footer') || document.querySelector('footer');

  if (floatingBar) {
    const getHeroThreshold = () => (window.innerWidth <= 768 ? 160 : 350);
    let lastScrollY = window.scrollY;
    const scrollDelta = 6;

    const updateFloatingBar = () => {
      const scrollY = window.scrollY;
      let footerTop = Infinity;
      if (footer) {
        footerTop = footer.getBoundingClientRect().top;
      }

      // If at or above hero threshold or footer in view: always hide
      if (scrollY <= getHeroThreshold() || footerTop <= window.innerHeight - 40) {
        floatingBar.classList.remove('show-bar');
      } else if (scrollY < lastScrollY - scrollDelta) {
        // Scrolling UP -> SHOW
        floatingBar.classList.add('show-bar');
      } else if (scrollY > lastScrollY + scrollDelta) {
        // Scrolling DOWN -> HIDE
        floatingBar.classList.remove('show-bar');
      }

      // Update lastScroll position
      if (Math.abs(scrollY - lastScrollY) > scrollDelta || scrollY <= 0) {
        lastScrollY = Math.max(0, scrollY);
      }
    };

    window.addEventListener('scroll', updateFloatingBar, { passive: true });
    window.addEventListener('resize', updateFloatingBar, { passive: true });
    updateFloatingBar();

    // Scroll to Top action
    if (scrollTopBtn) {
      const handleScrollTop = (e) => {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      };
      scrollTopBtn.addEventListener('click', handleScrollTop);
    }
  }

  // --- MOBILE FOOTER ACCORDION HANDLER ---
  const accordionHeaders = document.querySelectorAll('.footer-accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      if (window.innerWidth <= 992) {
        const col = header.closest('.footer-nav-col');
        if (col) {
          const wasActive = col.classList.contains('active');
          // Close other columns for a clean single-open accordion experience
          document.querySelectorAll('.footer-nav-col').forEach(c => c.classList.remove('active'));
          if (!wasActive) {
            col.classList.add('active');
          }
        }
      }
    });
  });
});

// --- GLOBAL LEGAL MODAL HANDLER ---
window.openLegalModal = function(type) {
  let title = 'Star Overseas Legal Policy';
  let content = '';

  if (type === 'privacy') {
    title = 'Privacy Policy';
    content = '<p><strong>Effective Date: 2026</strong></p><p>Star Overseas Education Consultants Mumbai (managed under Haji Sultan Ahmed Educational Social Welfare Society) is committed to protecting your personal data and privacy. We collect your contact details, academic background, and study preferences solely to evaluate university eligibility and process your admissions and visa documentation.</p><p>We do not sell, rent, or trade your personal information with unauthorized third parties. All personal records are stored securely with industry-standard encryption.</p><p>For inquiries regarding data protection, reach us at <a href="mailto:info@staroverseas.in">info@staroverseas.in</a>.</p>';
  } else if (type === 'terms') {
    title = 'Terms & Conditions';
    content = '<p><strong>Welcome to Star Overseas Education Consultants</strong></p><p>By accessing our website and utilizing our education counselling and admissions support services, you agree to comply with our code of conduct. We provide accurate, up-to-date institutional information and expert guidance for study abroad programs.</p><p>Admissions, visa issuance, and scholarships remain subject to the sole discretion of partner universities, embassies, and immigration authorities.</p><p>For legal queries, contact: Haji Sultan Ahmed Educational Social Welfare Society, Mumbai, Maharashtra.</p>';
  } else if (type === 'refund') {
    title = 'Refund Policy';
    content = '<p><strong>Star Overseas Transparent Service Guarantee</strong></p><p>Initial career profiling, general course exploration, and university counselling are provided completely free of charge to all aspiring students.</p><p>Any specialized application or documentation processing fees, where applicable, are governed by our written service agreements. University tuition fees, government visa application charges, and third-party credential evaluation costs are paid directly to the respective authorities and are governed by their respective refund policies.</p>';
  }

  let modal = document.getElementById('starLegalModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'starLegalModal';
    modal.className = 'legal-modal-backdrop';
    modal.innerHTML = `
      <div class="legal-modal-card">
        <div class="legal-modal-header">
          <h3 id="legalModalTitle">${title}</h3>
          <button class="legal-modal-close" onclick="closeLegalModal()"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="legal-modal-body" id="legalModalBody">
          ${content}
        </div>
        <div class="legal-modal-footer">
          <button class="legal-modal-btn" onclick="closeLegalModal()">Understood</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    document.getElementById('legalModalTitle').textContent = title;
    document.getElementById('legalModalBody').innerHTML = content;
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

window.closeLegalModal = function() {
  const modal = document.getElementById('starLegalModal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
};

// --- UNIVERSITY PAGE MOBILE FILTER DRAWER ---
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('openMobileFilterBtn');
  const closeBtn = document.getElementById('closeMobileFilterBtn');
  const sidebar = document.getElementById('sidebarFilters');

  if (openBtn && sidebar) {
    openBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  if (closeBtn && sidebar) {
    closeBtn.addEventListener('click', () => {
      sidebar.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
});


// --- COURSES PAGE MOBILE FILTER DRAWER ---
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('openMobileCourseFilterBtn');
  const closeBtn = document.getElementById('closeMobileCourseFilterBtn');
  const sidebar = document.getElementById('sidebarCourseFilters');

  if (openBtn && sidebar) {
    openBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  if (closeBtn && sidebar) {
    closeBtn.addEventListener('click', () => {
      sidebar.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
});

// --- COURSES HERO IMAGE CAROUSEL ---
document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('#coursesHeroTrack .hero-slide');
  const dotsContainer = document.getElementById('coursesHeroDots');

  if (slides.length === 0 || !dotsContainer) return;

  const dots = dotsContainer.querySelectorAll('.dot');
  let currentSlide = 0;

  function showSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
    currentSlide = index;
  }

  // Click on dots
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => showSlide(idx));
  });

  // Auto rotate every 5 seconds
  setInterval(() => {
    let nextIndex = (currentSlide + 1) % slides.length;
    showSlide(nextIndex);
  }, 5000);
});

// ==========================================================================
// STAR OVERSEAS — VIDEO REELS MODAL & HOVER PREVIEW
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const reelCards = document.querySelectorAll('.reel-card');
    const videoModal = document.getElementById('videoPlayerModal');
    const modalVideo = document.getElementById('modalVideoPlayer');
    const modalTitle = document.getElementById('modalVideoTitle');
    const modalCloseBtn = document.getElementById('videoModalCloseBtn');
    const modalBackdrop = document.getElementById('videoModalBackdrop');

    if (!videoModal || !modalVideo) return;

    // Hover to preview video quietly (muted)
    reelCards.forEach(card => {
        const video = card.querySelector('.reel-video');
        if (video) {
            card.addEventListener('mouseenter', () => {
                video.play().catch(() => {});
            });
            card.addEventListener('mouseleave', () => {
                video.pause();
                video.currentTime = 0;
            });
        }

        // Click to open in Full Video Modal with sound
        card.addEventListener('click', () => {
            const videoSrc = card.getAttribute('data-video-src');
            const videoTitle = card.getAttribute('data-video-title') || 'Student Journey';

            if (videoSrc) {
                modalVideo.src = videoSrc;
                modalTitle.textContent = videoTitle;
                videoModal.classList.add('active');
                videoModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';

                modalVideo.play().catch(() => {});
            }
        });
    });

    function closeVideoModal() {
        videoModal.classList.remove('active');
        videoModal.setAttribute('aria-hidden', 'true');
        modalVideo.pause();
        modalVideo.src = '';
        document.body.style.overflow = '';
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeVideoModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeVideoModal);

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal.classList.contains('active')) {
            closeVideoModal();
        }
    });
});

// ==========================================================================
// STAR OVERSEAS — GALLERY FULL-VIEW LIGHTBOX MODAL
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const galleryCards = document.querySelectorAll('.gallery-card');
    const lightboxModal = document.getElementById('galleryLightboxModal');
    const lightboxImg = document.getElementById('lightboxImage');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const backdrop = document.getElementById('lightboxBackdrop');
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');

    if (!lightboxModal || !lightboxImg || galleryCards.length === 0) return;

    // Collect gallery items data
    const galleryItems = [];
    galleryCards.forEach(card => {
        const src = card.getAttribute('data-gallery-src') || (card.querySelector('img') ? card.querySelector('img').src : '');
        const title = card.getAttribute('data-gallery-title') || (card.querySelector('img') ? card.querySelector('img').alt : '');
        if (src) {
            galleryItems.push({ src, title });
        }
    });

    let currentIdx = 0;

    function showItem(idx) {
        if (idx < 0) idx = galleryItems.length - 1;
        if (idx >= galleryItems.length) idx = 0;
        currentIdx = idx;

        const item = galleryItems[currentIdx];
        lightboxImg.src = item.src;
        lightboxImg.alt = item.title;
        if (lightboxTitle) lightboxTitle.textContent = item.title;
        if (lightboxCounter) lightboxCounter.textContent = `${currentIdx + 1} / ${galleryItems.length}`;
    }

    galleryCards.forEach((card, idx) => {
        card.addEventListener('click', () => {
            showItem(idx);
            lightboxModal.classList.add('active');
            lightboxModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeLightbox() {
        lightboxModal.classList.remove('active');
        lightboxModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showItem(currentIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showItem(currentIdx + 1); });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
        if (!lightboxModal.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showItem(currentIdx - 1);
        if (e.key === 'ArrowRight') showItem(currentIdx + 1);
    });
});
