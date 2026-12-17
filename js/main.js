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
  const heroSearchWrapper = document.getElementById('heroSearchWrapper');
  const heroResultsEl = document.getElementById('heroSearchResults');
  const heroClearBtn = document.getElementById('heroSearchClear');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let typingPaused = false;

  function typeSearchEffect() {
    if (!searchInputEl) return;
    if (reducedMotion) {
      searchInputEl.setAttribute('placeholder', 'Search courses, universities, destinations...');
      return;
    }

    if (document.hidden || typingPaused || searchInputEl.value.length > 0) {
      setTimeout(typeSearchEffect, 700);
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

  // Shared Helpers for Highlighting & Result Icons
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(text, rawQuery) {
    const safeText = escapeHtml(text);
    const terms = String(rawQuery || '').trim().split(/\s+/).filter(t => t.length >= 2);
    if (!terms.length) return safeText;
    const escapedTerms = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escapedTerms.join('|')})`, 'gi');
    return safeText.replace(re, '<mark>$1</mark>');
  }

  function buildIconNode(item) {
    const box = document.createElement('div');
    box.className = 'hero-result-icon';
    if (item.flag) {
      const img = document.createElement('img');
      img.src = item.flag;
      img.alt = '';
      img.width = 24;
      img.height = 16;
      img.loading = 'lazy';
      box.appendChild(img);
    } else {
      const icon = document.createElement('i');
      icon.className = `fa-solid ${item.icon || 'fa-graduation-cap'}`;
      box.appendChild(icon);
    }
    return box;
  }

  function getCategoryClass(category) {
    const c = (category || '').toLowerCase();
    if (c === 'country') return 'cat-country';
    if (c === 'university') return 'cat-university';
    if (c === 'course') return 'cat-course';
    return 'cat-guide';
  }

  function buildResultLink(item, rawQuery, className) {
    const a = document.createElement('a');
    a.className = className;
    a.href = item.resolvedUrl || (window.starResolveUrl ? window.starResolveUrl(item.url) : item.url);
    a.setAttribute('role', 'option');
    a.setAttribute('aria-selected', 'false');

    a.appendChild(buildIconNode(item));

    const main = document.createElement('div');
    main.className = 'hero-result-main';

    const titleRow = document.createElement('div');
    titleRow.className = 'hero-result-title-row';

    const titleEl = document.createElement('span');
    titleEl.className = 'hero-result-title';
    titleEl.innerHTML = highlightMatch(item.title, rawQuery);

    const badge = document.createElement('span');
    badge.className = `search-cat-pill ${getCategoryClass(item.category)}`;
    badge.textContent = item.category;

    titleRow.appendChild(titleEl);
    titleRow.appendChild(badge);

    const subEl = document.createElement('div');
    subEl.className = 'hero-result-sub';
    subEl.textContent = item.subtitle || '';

    main.appendChild(titleRow);
    main.appendChild(subEl);
    a.appendChild(main);

    const arrow = document.createElement('i');
    arrow.className = 'fa-solid fa-arrow-right hero-result-arrow';
    a.appendChild(arrow);

    return a;
  }

  function buildFallbackBox(rawQuery, boxClass) {
    const wrap = document.createElement('div');
    wrap.className = boxClass;

    const p = document.createElement('p');
    p.innerHTML = `Showing top recommended programs &amp; destinations for "<strong>${escapeHtml(rawQuery)}</strong>"`;

    const actions = document.createElement('div');
    actions.className = 'fallback-actions-row';

    const waBtn = document.createElement('a');
    waBtn.className = 'fallback-wa-btn';
    waBtn.href = `https://wa.me/919850458236?text=${encodeURIComponent(`Hello Star Overseas, I would like counselling regarding "${rawQuery}".`)}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Ask a Counsellor about "' + escapeHtml(rawQuery) + '" on WhatsApp';

    const enqBtn = document.createElement('a');
    enqBtn.className = 'fallback-counselling-btn';
    enqBtn.href = window.starResolveUrl ? window.starResolveUrl('enquiry.html') : 'enquiry.html';
    enqBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Get Free Counselling';

    actions.appendChild(waBtn);
    actions.appendChild(enqBtn);
    wrap.appendChild(p);
    wrap.appendChild(actions);
    return wrap;
  }

  window.starSearchUI = {
    buildResultLink,
    buildFallbackBox
  };

  // --- HERO LIVE INSTANT SEARCH DROPDOWN ---
  if (searchInputEl && heroResultsEl && heroSearchWrapper) {
    let activeResultIdx = -1;
    let currentTopResult = null;
    let currentIsFallback = false;

    const getHeroOptionItems = () => Array.from(heroResultsEl.querySelectorAll('.hero-result-item'));

    const setActiveItem = (idx) => {
      const items = getHeroOptionItems();
      items.forEach((el, i) => {
        const active = i === idx;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) el.scrollIntoView({ block: 'nearest' });
      });
      activeResultIdx = idx;
    };

    const closeHeroDropdown = () => {
      heroResultsEl.hidden = true;
      searchInputEl.setAttribute('aria-expanded', 'false');
      activeResultIdx = -1;
    };

    const openHeroDropdown = () => {
      renderHeroResults(searchInputEl.value);
      heroResultsEl.hidden = false;
      searchInputEl.setAttribute('aria-expanded', 'true');
    };

    function renderHeroResults(rawQuery) {
      if (heroClearBtn) heroClearBtn.hidden = !String(rawQuery || '').trim();
      heroResultsEl.innerHTML = '';
      activeResultIdx = -1;

      const trimmed = String(rawQuery || '').trim();
      const searchEngine = window.starSmartSearch;

      if (!trimmed) {
        currentTopResult = null;
        currentIsFallback = false;

        const chipsSec = document.createElement('div');
        chipsSec.className = 'hero-chips-section';
        const chipsTitle = document.createElement('span');
        chipsTitle.className = 'hero-chips-title';
        chipsTitle.textContent = 'Popular Quick Picks';
        const chipsRow = document.createElement('div');
        chipsRow.className = 'hero-chips-row';

        (window.STAR_SEARCH_CHIPS || []).forEach(chip => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hero-quick-chip';
          btn.textContent = chip.label;
          btn.addEventListener('click', () => {
            searchInputEl.value = chip.query;
            renderHeroResults(chip.query);
            searchInputEl.focus();
          });
          chipsRow.appendChild(btn);
        });

        chipsSec.appendChild(chipsTitle);
        chipsSec.appendChild(chipsRow);
        heroResultsEl.appendChild(chipsSec);

        if (searchEngine) {
          const topLabel = document.createElement('span');
          topLabel.className = 'hero-group-label';
          topLabel.textContent = 'Featured Destinations & Universities';
          heroResultsEl.appendChild(topLabel);
          const { results } = searchEngine('', 'all');
          results.slice(0, 5).forEach(item => {
            heroResultsEl.appendChild(buildResultLink(item, '', 'hero-result-item'));
          });
        }
        return;
      }

      if (!searchEngine) return;
      const { results, isFallback } = searchEngine(trimmed, 'all');
      currentIsFallback = isFallback;
      currentTopResult = !isFallback && results.length ? results[0] : null;

      if (isFallback) {
        heroResultsEl.appendChild(buildFallbackBox(trimmed, 'hero-fallback-banner'));
        const recLabel = document.createElement('span');
        recLabel.className = 'hero-group-label';
        recLabel.textContent = 'Top Recommended Programs & Destinations';
        heroResultsEl.appendChild(recLabel);
        results.slice(0, 5).forEach(item => {
          heroResultsEl.appendChild(buildResultLink(item, trimmed, 'hero-result-item'));
        });
      } else {
        const grouped = new Map();
        results.slice(0, 8).forEach(item => {
          if (!grouped.has(item.category)) grouped.set(item.category, []);
          grouped.get(item.category).push(item);
        });

        grouped.forEach((items, catName) => {
          const groupLabel = document.createElement('span');
          groupLabel.className = 'hero-group-label';
          groupLabel.textContent = catName === 'Country' ? 'Destinations' : `${catName} Results`;
          heroResultsEl.appendChild(groupLabel);
          items.forEach(item => {
            heroResultsEl.appendChild(buildResultLink(item, trimmed, 'hero-result-item'));
          });
        });
      }

      const footer = document.createElement('div');
      footer.className = 'hero-results-footer';
      const countSpan = document.createElement('span');
      countSpan.style.fontSize = '12px';
      countSpan.style.color = '#64748b';
      countSpan.textContent = isFallback ? 'Need direct advice? Chat with us above' : `${results.length} matching page${results.length === 1 ? '' : 's'}`;

      const fullSearchBtn = document.createElement('button');
      fullSearchBtn.type = 'button';
      fullSearchBtn.innerHTML = 'Open Full Search <i class="fa-solid fa-arrow-up-right-from-square"></i>';
      fullSearchBtn.addEventListener('click', () => {
        closeHeroDropdown();
        if (window.openGlobalSearchWithQuery) window.openGlobalSearchWithQuery(trimmed);
      });

      footer.appendChild(countSpan);
      footer.appendChild(fullSearchBtn);
      heroResultsEl.appendChild(footer);
    }

    searchInputEl.addEventListener('focus', () => {
      typingPaused = true;
      openHeroDropdown();
    });

    searchInputEl.addEventListener('blur', () => {
      typingPaused = false;
    });

    searchInputEl.addEventListener('input', () => {
      openHeroDropdown();
    });

    if (heroClearBtn) {
      heroClearBtn.addEventListener('click', () => {
        searchInputEl.value = '';
        openHeroDropdown();
        searchInputEl.focus();
      });
    }

    searchInputEl.addEventListener('keydown', (e) => {
      const items = getHeroOptionItems();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (heroResultsEl.hidden) openHeroDropdown();
        const nextItems = getHeroOptionItems();
        if (nextItems.length) {
          setActiveItem((activeResultIdx + 1) % nextItems.length);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (heroResultsEl.hidden) openHeroDropdown();
        const nextItems = getHeroOptionItems();
        if (nextItems.length) {
          setActiveItem((activeResultIdx - 1 + nextItems.length) % nextItems.length);
        }
      } else if (e.key === 'Escape') {
        if (!heroResultsEl.hidden) {
          e.preventDefault();
          closeHeroDropdown();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeResultIdx >= 0 && items[activeResultIdx]) {
          window.location.href = items[activeResultIdx].href;
          return;
        }
        const q = searchInputEl.value.trim();
        if (!q) {
          openHeroDropdown();
          return;
        }
        if (currentTopResult && !currentIsFallback) {
          window.location.href = currentTopResult.resolvedUrl;
        } else if (window.openGlobalSearchWithQuery) {
          closeHeroDropdown();
          window.openGlobalSearchWithQuery(q);
        }
      }
    });

    if (heroSearchBtn) {
      heroSearchBtn.addEventListener('click', () => {
        const items = getHeroOptionItems();
        if (!heroResultsEl.hidden && activeResultIdx >= 0 && items[activeResultIdx]) {
          window.location.href = items[activeResultIdx].href;
          return;
        }
        const q = searchInputEl.value.trim();
        closeHeroDropdown();
        if (window.openGlobalSearchWithQuery) {
          window.openGlobalSearchWithQuery(q);
        } else if (!q) {
          openHeroDropdown();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!heroSearchWrapper.contains(e.target)) {
        closeHeroDropdown();
      }
    });
  } else if (heroSearchBtn) {
    heroSearchBtn.addEventListener('click', () => {
      const q = searchInputEl ? searchInputEl.value.trim() : '';
      if (window.openGlobalSearchWithQuery) window.openGlobalSearchWithQuery(q);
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
  const windowEl = track ? track.parentElement : null;
  const dotsContainer = document.getElementById('reviewsDots');
  const cards = track ? track.querySelectorAll('.review-card') : [];

  if (!track || !windowEl || cards.length === 0) return;

  let currentIndex = 0;
  let cardsPerPage = window.innerWidth <= 992 ? 1 : 3;
  let totalPages = Math.ceil(cards.length / cardsPerPage);
  let autoTimer;

  function buildDots() {
    if (!dotsContainer) return;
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
    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.dot');
      dots.forEach(d => d.classList.remove('active'));
      if (dots[currentIndex]) dots[currentIndex].classList.add('active');
    }

    // Align target card with maxOffset clamp so the final slide fills cleanly with zero blank gaps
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

  buildDots();
  goToPage(0);
  resetAutoRotate();

  window.addEventListener('resize', () => {
    const nextCardsPerPage = window.innerWidth <= 992 ? 1 : 3;
    if (nextCardsPerPage !== cardsPerPage) {
      currentIndex = 0;
      buildDots();
    }
    goToPage(currentIndex);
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

      if (typeof window.submitStarLead === 'function') {
        window.submitStarLead({
          fullName: nameVal,
          phone: phoneVal,
          email: emailVal,
          destination: destLabel,
          message: msgVal,
          sourcePage: 'Home Page',
          formType: 'Homepage Lead Form'
        });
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

// --- GLOBAL SEARCH MODAL INTERACTIVITY (53-PAGE SMART INDEX) ---
document.addEventListener('DOMContentLoaded', () => {
  const modalOverlay = document.getElementById('searchModalOverlay');
  const modalClose = document.getElementById('searchModalClose');
  const searchTriggers = document.querySelectorAll('.search-trigger-btn, .header-search-icon, #globalSearchTrigger');

  if (!modalOverlay) return;

  const modalBody = modalOverlay.querySelector('.search-modal-body');
  let dynamicResultsContainer = document.getElementById('popupDynamicResults');
  if (!dynamicResultsContainer && modalBody) {
    dynamicResultsContainer = document.createElement('div');
    dynamicResultsContainer.id = 'popupDynamicResults';
    dynamicResultsContainer.className = 'popup-dynamic-results';
    dynamicResultsContainer.hidden = true;
    modalBody.prepend(dynamicResultsContainer);
  }

  const filterPills = document.querySelectorAll('.filter-pill');
  const defaultDestSection = modalOverlay.querySelector('.popup-section[data-section="destinations"]');
  const defaultSplitRow = modalOverlay.querySelector('.popup-split-row');
  const popupInputEl = document.getElementById('popupSearchInput');
  const popupSearchBtn = modalOverlay.querySelector('.popup-search-btn');
  let activeFilter = 'all';
  let lastDirectTopUrl = null;

  function setDefaultSectionsVisible(visible) {
    if (defaultDestSection) defaultDestSection.style.display = visible ? '' : 'none';
    if (defaultSplitRow) defaultSplitRow.style.display = visible ? '' : 'none';
  }

  function renderPopupSearchResults() {
    const query = popupInputEl ? popupInputEl.value.trim() : '';
    const hasEngine = typeof window.starSmartSearch === 'function' && window.starSearchUI;

    if (!hasEngine) return;

    if (!query && activeFilter === 'all') {
      if (dynamicResultsContainer) {
        dynamicResultsContainer.hidden = true;
        dynamicResultsContainer.innerHTML = '';
      }
      setDefaultSectionsVisible(true);
      lastDirectTopUrl = null;
      return;
    }

    setDefaultSectionsVisible(false);
    if (!dynamicResultsContainer) return;

    dynamicResultsContainer.hidden = false;
    dynamicResultsContainer.innerHTML = '';

    const { results, isFallback } = window.starSmartSearch(query, activeFilter);
    lastDirectTopUrl = !isFallback && results.length ? results[0].resolvedUrl : null;

    if (isFallback && query) {
      dynamicResultsContainer.appendChild(window.starSearchUI.buildFallbackBox(query, 'popup-fallback-box'));
    }

    const grouped = new Map();
    results.slice(0, 18).forEach(item => {
      if (!grouped.has(item.category)) grouped.set(item.category, []);
      grouped.get(item.category).push(item);
    });

    grouped.forEach((items, catName) => {
      const groupDiv = document.createElement('div');
      groupDiv.className = 'popup-smart-group';

      const head = document.createElement('div');
      head.className = 'popup-section-head';
      const h3 = document.createElement('h3');
      h3.textContent = isFallback
        ? `Recommended ${catName === 'Country' ? 'Destinations' : `${catName}s`}`
        : `${catName === 'Country' ? 'Destinations' : `${catName}s`} (${items.length})`;
      head.appendChild(h3);
      groupDiv.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'popup-smart-grid';
      items.forEach(item => {
        grid.appendChild(window.starSearchUI.buildResultLink(item, query, 'popup-smart-card'));
      });
      groupDiv.appendChild(grid);
      dynamicResultsContainer.appendChild(groupDiv);
    });
  }

  function openModal(initialQuery) {
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (popupInputEl && typeof initialQuery === 'string') {
      popupInputEl.value = initialQuery;
    }
    renderPopupSearchResults();
    setTimeout(() => {
      if (popupInputEl) popupInputEl.focus();
    }, 180);
  }

  window.openGlobalSearchWithQuery = (query) => openModal(query || '');

  searchTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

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

  if (popupInputEl) {
    popupInputEl.addEventListener('input', renderPopupSearchResults);
    popupInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        renderPopupSearchResults();
        if (lastDirectTopUrl) {
          window.location.href = lastDirectTopUrl;
        }
      }
    });
  }

  if (popupSearchBtn) {
    popupSearchBtn.addEventListener('click', () => {
      renderPopupSearchResults();
      if (lastDirectTopUrl) {
        window.location.href = lastDirectTopUrl;
      }
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.getAttribute('data-filter') || 'all';
      renderPopupSearchResults();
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
window.openLegalModal = function (type) {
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

window.closeLegalModal = function () {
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
        video.play().catch(() => { });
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

        modalVideo.play().catch(() => { });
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
