// ==========================================================
// UNIVERSITIES DIRECTORY: FILTERS, SEARCH & PAGINATION ENGINE
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Filter Drawer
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

  // 2. Elements
  const gridContainer = document.querySelector('.uni-cards-grid');
  if (!gridContainer) return;

  const originalCards = Array.from(gridContainer.querySelectorAll('.uni-card'));
  const countryPills = document.querySelectorAll('.country-pill');
  const searchInput = document.getElementById('uniSearchInput');
  const sortSelects = document.querySelectorAll('.sort-select');
  const clearAllBtn = document.querySelector('.clear-all-btn');
  const resultsCounter = document.querySelector('.showing-results-text');
  const paginationWrapper = document.querySelector('.pagination-wrapper');

  const ITEMS_PER_PAGE = 12;
  let currentPage = 1;
  let currentCountry = 'all';
  let searchQuery = '';
  let currentSort = 'recommended';

  // Helper to get active matching cards
  function getFilteredCards() {
    let cards = [...originalCards];

    // Filter by country
    if (currentCountry && currentCountry !== 'all') {
      const q = currentCountry.toLowerCase();
      cards = cards.filter(card => {
        const cAttr = (card.getAttribute('data-country') || '').toLowerCase();
        const text = (card.textContent || '').toLowerCase();
        return cAttr.includes(q) || text.includes(q);
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      cards = cards.filter(card => {
        const text = (card.textContent || '').toLowerCase();
        return text.includes(q);
      });
    }

    // Sort cards
    if (currentSort === 'name') {
      cards.sort((a, b) => {
        const nameA = (a.querySelector('h3')?.textContent || '').trim().toLowerCase();
        const nameB = (b.querySelector('h3')?.textContent || '').trim().toLowerCase();
        return nameA.localeCompare(nameB);
      });
    } else if (currentSort === 'ranking') {
      cards.sort((a, b) => {
        const tagA = a.querySelector('.tag-pill')?.textContent || '';
        const tagB = b.querySelector('.tag-pill')?.textContent || '';
        return tagA.localeCompare(tagB);
      });
    }

    return cards;
  }

  // Render cards and pagination
  function renderView(shouldScroll = false) {
    const filtered = getFilteredCards();
    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1;

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const visibleCards = filtered.slice(startIndex, endIndex);

    // Hide all original cards first
    originalCards.forEach(card => {
      card.style.display = 'none';
    });

    // Show only the current page's slice in proper order
    visibleCards.forEach(card => {
      card.style.display = '';
      gridContainer.appendChild(card);
    });

    // Update results text
    if (resultsCounter) {
      if (totalItems === 0) {
        resultsCounter.textContent = 'No universities found';
      } else {
        const displayStart = startIndex + 1;
        const displayEnd = Math.min(endIndex, totalItems);
        resultsCounter.textContent = `Showing ${displayStart}–${displayEnd} of ${totalItems} universities`;
      }
    }

    // Render pagination controls
    renderPagination(totalPages);

    if (shouldScroll) {
      const listingSection = document.querySelector('.uni-listing-section');
      if (listingSection) {
        const top = listingSection.getBoundingClientRect().top + window.scrollY - 80;
        if (window.scrollY > top) {
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    }
  }

  // Render pagination buttons
  function renderPagination(totalPages) {
    if (!paginationWrapper) return;
    paginationWrapper.innerHTML = '';

    if (totalPages <= 1) {
      const prevBtn = document.createElement('button');
      prevBtn.className = 'page-arrow disabled';
      prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
      prevBtn.disabled = true;

      const pageBtn = document.createElement('button');
      pageBtn.className = 'page-num active';
      pageBtn.textContent = '1';

      const nextBtn = document.createElement('button');
      nextBtn.className = 'page-arrow disabled';
      nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
      nextBtn.disabled = true;

      paginationWrapper.appendChild(prevBtn);
      paginationWrapper.appendChild(pageBtn);
      paginationWrapper.appendChild(nextBtn);
      return;
    }

    // Prev Button
    const prevBtn = document.createElement('button');
    prevBtn.className = `page-arrow ${currentPage === 1 ? 'disabled' : ''}`;
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
    if (currentPage === 1) {
      prevBtn.disabled = true;
    } else {
      prevBtn.addEventListener('click', () => {
        currentPage--;
        renderView(true);
      });
    }
    paginationWrapper.appendChild(prevBtn);

    // Number Buttons
    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.className = `page-num ${i === currentPage ? 'active' : ''}`;
      pageBtn.textContent = i;
      pageBtn.addEventListener('click', () => {
        if (currentPage !== i) {
          currentPage = i;
          renderView(true);
        }
      });
      paginationWrapper.appendChild(pageBtn);
    }

    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = `page-arrow ${currentPage === totalPages ? 'disabled' : ''}`;
    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
    if (currentPage === totalPages) {
      nextBtn.disabled = true;
    } else {
      nextBtn.addEventListener('click', () => {
        currentPage++;
        renderView(true);
      });
    }
    paginationWrapper.appendChild(nextBtn);
  }

  // Event Listeners for Filters
  countryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      countryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      currentCountry = pill.getAttribute('data-country') || 'all';
      currentPage = 1;
      renderView(false);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      currentPage = 1;
      renderView(false);
    });
  }

  if (sortSelects.length) {
    sortSelects.forEach(sel => {
      sel.addEventListener('change', (e) => {
        currentSort = e.target.value;
        sortSelects.forEach(other => {
          if (other !== sel) other.value = currentSort;
        });
        currentPage = 1;
        renderView(false);
      });
    });
  }

  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      currentCountry = 'all';
      searchQuery = '';
      currentSort = 'recommended';
      if (searchInput) searchInput.value = '';
      sortSelects.forEach(sel => {
        sel.value = 'recommended';
      });
      if (typeof window.refreshCustomSelects === 'function') {
        window.refreshCustomSelects();
      }
      countryPills.forEach(p => {
        if (p.getAttribute('data-country') === 'all') {
          p.classList.add('active');
        } else {
          p.classList.remove('active');
        }
      });
      currentPage = 1;
      renderView(false);
    });
  }

  // Initial render
  renderView(false);
});
