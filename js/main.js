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
  const heroSearchBtn = document.getElementById('heroSearchBtn');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeSearchEffect() {
    if (!searchInputEl) return;
    if (reducedMotion) {
      searchInputEl.setAttribute('placeholder', 'Search courses, universities, destinations...');
      return;
    }

    if (document.hidden) {
      setTimeout(typeSearchEffect, 1000);
      return;
    }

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

  // Wire Hero Search Button & Enter key to Global Search Modal
  function triggerHeroSearch() {
    const query = searchInputEl ? searchInputEl.value.trim() : '';
    const modalOverlay = document.getElementById('searchModalOverlay');
    const popupInput = document.getElementById('popupSearchInput');

    if (modalOverlay) {
      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (popupInput) {
        popupInput.value = query;
        popupInput.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(() => popupInput.focus(), 180);
      }
    } else if (query) {
      window.location.href = 'universities.html';
    }
  }

  if (heroSearchBtn) {
    heroSearchBtn.addEventListener('click', triggerHeroSearch);
  }
  if (searchInputEl) {
    searchInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerHeroSearch();
      }
    });
  }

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
      if (document.hidden) return;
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

  // Auto Rotation every 7 Seconds (paused when tab hidden)
  setInterval(() => {
    if (document.hidden) return;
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
      if (document.hidden) return;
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


// --- ACCESSIBLE CUSTOM DROPDOWN & HOMEPAGE LEAD FORM ---
document.addEventListener('DOMContentLoaded', () => {
  const trigger = document.getElementById('customSelectTrigger');
  const menu = document.getElementById('customOptionsMenu');
  const hiddenInput = document.getElementById('destinationInput');

  if (trigger && menu) {
    const options = Array.from(menu.querySelectorAll('.option-item'));
    let activeOptIndex = -1;

    const closeDropdown = (restoreFocus) => {
      menu.classList.remove('open');
      trigger.classList.remove('active-trigger');
      trigger.setAttribute('aria-expanded', 'false');
      activeOptIndex = -1;
      if (restoreFocus) trigger.focus();
    };

    const openDropdown = () => {
      document.querySelectorAll('.custom-options-menu').forEach(m => m.classList.remove('open'));
      document.querySelectorAll('.custom-select-trigger').forEach(t => {
        t.classList.remove('active-trigger');
        t.setAttribute('aria-expanded', 'false');
      });
      menu.classList.add('open');
      trigger.classList.add('active-trigger');
      trigger.setAttribute('aria-expanded', 'true');
      trigger.classList.remove('is-error');
    };

    const selectOption = (item) => {
      if (!item) return;
      const value = item.getAttribute('data-value') || '';
      const text = item.querySelector('span') ? item.querySelector('span').innerText.trim() : item.innerText.trim();
      const selectedSpan = trigger.querySelector('.selected-value');

      if (selectedSpan) {
        selectedSpan.innerText = text;
        selectedSpan.style.color = '#1f2937';
      }

      if (hiddenInput) {
        hiddenInput.value = value;
      }

      options.forEach(opt => opt.setAttribute('aria-selected', opt === item ? 'true' : 'false'));
      closeDropdown(true);
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (menu.classList.contains('open')) {
        closeDropdown(false);
      } else {
        openDropdown();
      }
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (menu.classList.contains('open')) closeDropdown(false);
        else {
          openDropdown();
          if (options[0]) {
            activeOptIndex = 0;
            options[0].focus();
          }
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!menu.classList.contains('open')) openDropdown();
        activeOptIndex = Math.min(options.length - 1, activeOptIndex + 1);
        if (options[activeOptIndex]) options[activeOptIndex].focus();
      } else if (e.key === 'Escape' && menu.classList.contains('open')) {
        e.preventDefault();
        closeDropdown(true);
      }
    });

    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDropdown(true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeOptIndex = (activeOptIndex + 1) % options.length;
        if (options[activeOptIndex]) options[activeOptIndex].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeOptIndex = (activeOptIndex - 1 + options.length) % options.length;
        if (options[activeOptIndex]) options[activeOptIndex].focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const focused = document.activeElement;
        if (focused && focused.classList.contains('option-item')) {
          e.preventDefault();
          selectOption(focused);
        }
      }
    });

    menu.addEventListener('click', (e) => {
      const item = e.target.closest('.option-item');
      if (item) selectOption(item);
    });

    document.addEventListener('click', (e) => {
      if (!trigger.contains(e.target) && !menu.contains(e.target)) {
        closeDropdown(false);
      }
    });
  }

  // Homepage Lead Form Validation & Instant WhatsApp Confirmation
  const leadForm = document.getElementById('homepageLeadForm');
  if (leadForm) {
    const nameInput = document.getElementById('leadName');
    const phoneInput = document.getElementById('leadPhone');
    const emailInput = document.getElementById('leadEmail');
    const messageInput = document.getElementById('leadMessage');
    const charCount = document.getElementById('leadCharCount');
    const errorBanner = document.getElementById('leadFormError');
    const confirmCard = document.getElementById('leadConfirmCard');
    const confirmSummary = document.getElementById('leadConfirmSummary');
    const whatsappCta = document.getElementById('leadWhatsappCta');
    const resetBtn = document.getElementById('leadResetBtn');

    if (messageInput && charCount) {
      messageInput.addEventListener('input', () => {
        charCount.textContent = `${messageInput.value.length}/300`;
      });
    }

    const clearFieldError = (el) => {
      if (!el) return;
      const box = el.closest('.input-box');
      if (box) box.classList.remove('is-error');
      el.classList.remove('is-error');
      if (errorBanner) errorBanner.hidden = true;
    };

    [nameInput, phoneInput, emailInput].forEach(el => {
      if (el) el.addEventListener('input', () => clearFieldError(el));
    });

    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = nameInput ? nameInput.value.trim() : '';
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const digitsOnly = phoneVal.replace(/\D/g, '');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const destCode = hiddenInput ? hiddenInput.value.trim() : '';
      const destLabel = trigger && trigger.querySelector('.selected-value')
        ? trigger.querySelector('.selected-value').innerText.trim()
        : destCode;
      const msgVal = messageInput ? messageInput.value.trim() : '';

      const errors = [];
      [nameInput, phoneInput, emailInput, trigger].forEach(el => {
        if (!el) return;
        const box = el.closest('.input-box');
        if (box) box.classList.remove('is-error');
        el.classList.remove('is-error');
      });

      if (nameVal.length < 2) {
        errors.push('Please enter your full name.');
        if (nameInput && nameInput.closest('.input-box')) nameInput.closest('.input-box').classList.add('is-error');
      }
      if (digitsOnly.length < 10) {
        errors.push('Please enter a valid 10+ digit phone number.');
        if (phoneInput && phoneInput.closest('.input-box')) phoneInput.closest('.input-box').classList.add('is-error');
      }
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        errors.push('Please enter a valid email address.');
        if (emailInput && emailInput.closest('.input-box')) emailInput.closest('.input-box').classList.add('is-error');
      }
      if (!destCode) {
        errors.push('Please choose your preferred study destination.');
        if (trigger) trigger.classList.add('is-error');
      }

      if (errors.length > 0) {
        if (errorBanner) {
          errorBanner.textContent = errors[0];
          errorBanner.hidden = false;
        }
        return;
      }

      if (errorBanner) errorBanner.hidden = true;

      if (confirmSummary) {
        confirmSummary.innerHTML = '';
        [
          { icon: 'fa-user', text: nameVal },
          { icon: 'fa-earth-americas', text: destLabel },
          { icon: 'fa-phone', text: phoneVal }
        ].forEach(pill => {
          const span = document.createElement('span');
          span.className = 'lead-confirm-pill';
          const icon = document.createElement('i');
          icon.className = `fa-solid ${pill.icon}`;
          span.appendChild(icon);
          span.appendChild(document.createTextNode(' ' + pill.text));
          confirmSummary.appendChild(span);
        });
      }

      const waLines = [
        'Hello Star Overseas Education Consultants,',
        `Name: ${nameVal}`,
        `Phone: ${phoneVal}`,
        `Preferred Destination: ${destLabel}`
      ];
      if (emailVal) waLines.push(`Email: ${emailVal}`);
      if (msgVal) waLines.push(`Goals / Notes: ${msgVal}`);
      if (whatsappCta) {
        whatsappCta.href = `https://wa.me/919850458236?text=${encodeURIComponent(waLines.join('\n'))}`;
      }

      leadForm.hidden = true;
      if (confirmCard) confirmCard.hidden = false;
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        leadForm.reset();
        if (hiddenInput) hiddenInput.value = '';
        if (trigger && trigger.querySelector('.selected-value')) {
          const span = trigger.querySelector('.selected-value');
          span.innerText = 'Preferred Destination';
          span.style.color = '';
        }
        if (charCount) charCount.textContent = '0/300';
        if (confirmCard) confirmCard.hidden = true;
        leadForm.hidden = false;
      });
    }
  }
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

  // Filter Pills Logic & Live Query Filter inside Search Modal
  const filterPills = document.querySelectorAll('.filter-pill');
  const sections = document.querySelectorAll('.popup-section');
  const popupInputEl = document.getElementById('popupSearchInput');
  const popupSearchBtn = modalOverlay.querySelector('.popup-search-btn');

  if (popupInputEl) {
    popupInputEl.addEventListener('input', () => {
      const q = popupInputEl.value.trim().toLowerCase();
      modalOverlay.querySelectorAll('.popup-list-item, .dest-mini-card').forEach(el => {
        const txt = el.textContent.toLowerCase();
        el.style.display = (!q || txt.includes(q)) ? '' : 'none';
      });
    });

    popupInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = popupInputEl.value.trim().toLowerCase();
        if (q.includes('course') || q.includes('mbbs') || q.includes('mba') || q.includes('computer') || q.includes('business')) {
          window.location.href = 'courses.html';
        } else {
          window.location.href = 'universities.html';
        }
      }
    });
  }

  if (popupSearchBtn && popupInputEl) {
    popupSearchBtn.addEventListener('click', () => {
      const q = popupInputEl.value.trim().toLowerCase();
      if (q.includes('course') || q.includes('mbbs') || q.includes('mba') || q.includes('computer') || q.includes('business')) {
        window.location.href = 'courses.html';
      } else {
        window.location.href = 'universities.html';
      }
    });
  }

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

      // If at or above hero threshold or footer in view: hide earlier on mobile so bottom bar never overlaps footer
      const footerBuffer = window.innerWidth <= 768 ? 20 : 0;
      if (scrollY <= getHeroThreshold() || footerTop <= window.innerHeight + footerBuffer) {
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
                modalVideo.removeAttribute('hidden');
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
        modalVideo.removeAttribute('src');
        modalVideo.load();
        modalVideo.setAttribute('hidden', '');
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
        lightboxImg.removeAttribute('hidden');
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
        lightboxImg.removeAttribute('src');
        lightboxImg.setAttribute('hidden', '');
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
