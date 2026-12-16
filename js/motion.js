/**
 * Star Overseas — Lightweight Scroll Reveal & Stat Counter Motion Engine
 * Uses IntersectionObserver; immediately keeps above-the-fold hero elements visible.
 */
(function () {
    'use strict';

    const REVEAL_SELECTORS = [
        '.section-header',
        '.reviews-header',
        '.video-stories-header',
        '.gallery-header',
        '.process-header',
        '.col-header',
        '.dest-section-head',
        '.dest-section-header',
        '.sec-head',
        '.stats-card-strip',
        '.uni-card',
        '.course-horizontal-card',
        '.dest-card',
        '.showcase-card',
        '.college-card',
        '.field-card',
        '.process-card',
        '.gallery-card',
        '.value-card',
        '.benefit-card',
        '.info-card',
        '.step-card',
        '.faq-item'
    ].join(',');

    const COUNTER_SELECTORS = '.stat-box h2, .stat-box .stat-number, .stat-pill strong';

    function isInsideHero(el) {
        return Boolean(
            el.closest(
                '.hero-section, .courses-hero-section, .uni-hero-section, .dest-hero-section, .about-page-hero, .country-hero, .uni-banner-section'
            )
        );
    }

    function animateCounter(el) {
        if (el.dataset.motionCounted === 'true') return;
        const raw = el.textContent.trim();
        const match = raw.match(/^([^\d]*)([\d,]+)(.*)$/);
        if (!match) return;

        const prefix = match[1];
        const numStr = match[2];
        const suffix = match[3];
        const target = parseInt(numStr.replace(/,/g, ''), 10);
        if (!Number.isFinite(target) || target <= 0) return;

        el.dataset.motionCounted = 'true';
        const useCommas = numStr.includes(',');
        const duration = 900;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            const formatted = useCommas ? current.toLocaleString('en-US') : String(current);
            el.textContent = `${prefix}${formatted}${suffix}`;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = raw;
            }
        }

        requestAnimationFrame(step);
    }

    function initMotion() {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const revealEls = Array.from(document.querySelectorAll(REVEAL_SELECTORS));
        const counterEls = Array.from(document.querySelectorAll(COUNTER_SELECTORS));

        if (reducedMotion || !('IntersectionObserver' in window)) {
            revealEls.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const viewportThreshold = window.innerHeight * 0.94;
        const parentStaggerCount = new WeakMap();

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    el.classList.add('is-visible');
                    observer.unobserve(el);
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );

        revealEls.forEach((el) => {
            // Keep above-the-fold, hero, or hidden/paginated elements visible immediately when shown
            const rect = el.getBoundingClientRect();
            if (isInsideHero(el) || (rect.height > 0 && rect.top < viewportThreshold)) {
                el.classList.add('is-visible');
                return;
            }

            // Skip paginated hidden cards so filtering/pagination never reveals an invisible card
            if (getComputedStyle(el).display === 'none') {
                return;
            }

            const parent = el.parentElement || document.body;
            const idx = parentStaggerCount.get(parent) || 0;
            parentStaggerCount.set(parent, idx + 1);
            el.style.setProperty('--motion-delay', `${Math.min(idx * 50, 250)}ms`);
            el.classList.add('motion-reveal');
            observer.observe(el);
        });

        // Counter animation when stat strip enters view
        if (counterEls.length) {
            const counterObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        animateCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    });
                },
                { threshold: 0.3 }
            );
            counterEls.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (isInsideHero(el) || (rect.height > 0 && rect.top < viewportThreshold)) {
                    animateCounter(el);
                } else {
                    counterObserver.observe(el);
                }
            });
        }

        // Ensure dynamically filtered/re-ordered cards in listings stay visible
        const listingContainers = document.querySelectorAll('.uni-cards-grid, .courses-list-stack, .courses-cards-stack');
        listingContainers.forEach((container) => {
            const listObserver = new MutationObserver(() => {
                container.querySelectorAll('.motion-reveal:not(.is-visible)').forEach((el) => {
                    if (getComputedStyle(el).display !== 'none') {
                        el.classList.add('is-visible');
                    }
                });
            });
            listObserver.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMotion);
    } else {
        initMotion();
    }
})();
