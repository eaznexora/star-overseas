/**
 * Star Overseas — Editorial Media Gallery & Unified Photo/Video Lightbox
 */
(function () {
    'use strict';

    const MEDIA_ITEMS = [
        // ── Featured Honor & Felicitation Milestone ──
        {
            id: 'felicitation-aziz-shaikh-ias-haj-house',
            type: 'photo',
            src: 'new-image-1.jpeg',
            title: 'Felicitation of Honourable Mr. Aziz Shaikh (IAS) at Haj House, Mumbai',
            alt: 'Felicitation of Honourable Mr Aziz Shaikh Saheb IAS by Shakeel Sir, Farukh Khatik Sir and Dr Sadique Patel at Haj House Mumbai',
            badge: 'Events & Office',
            category: 'events',
            band: 'navy',
            bento: 'tall',
            portrait: true,
            objectPosition: 'center 22%',
            caption: 'Honourable Mr Aziz Shaikh Saheb (IAS Officer) is felicitated by Shakeel Sir (CEO, Star Overseas Education), Farukh Khatik Sir & Honourable Dr. Sadique Patel (Dean, JJ Medical College Mumbai) at Haj House, Mumbai.'
        },

        // ── Featured Additions from asset/gallery-asset/ ──
        {
            id: 'arrival-manas-airport-1',
            type: 'photo',
            src: 'asset/gallery-asset/WhatsApp Image 2026-11-27 at 9.06.49 PM.jpeg',
            title: 'Student Arrival Welcome at Manas International Airport',
            badge: 'Kyrgyzstan Arrival',
            category: 'batches',
            band: 'blue',
            bento: 'wide',
            caption: 'Director Shakeel Sir personally welcoming newly landed Indian MBBS students at Manas International Airport, Bishkek.'
        },
        {
            id: 'skma-student-review-video',
            type: 'video',
            duration: '04:05',
            src: 'asset/gallery-asset/WhatsApp Video 2026-11-27 at 9.07.11 PM.mp4',
            title: 'Indian MBBS Student Review at South Kazakhstan Medical Academy',
            badge: 'Kazakhstan Campus',
            category: 'campus',
            band: 'teal',
            bento: 'tall',
            caption: 'Candid academic and campus walkthrough shared by an Indian MBBS student outside South Kazakhstan Medical Academy (SKMA), Shymkent.'
        },
        {
            id: 'mumbai-corporate-office',
            type: 'photo',
            src: 'asset/gallery-asset/WhatsApp Image 2026-11-27 at 9.07.03 PM.jpeg',
            title: 'Star Overseas Kurla Corporate Office Showcase',
            badge: 'Mumbai Office',
            category: 'events',
            band: 'charcoal',
            bento: 'wide',
            caption: 'Festive celebration at Star Overseas / SOE Consultants Corporate Office (UGB 49, Phoenix Paragon Plaza, Kurla West, Mumbai).'
        },
        {
            id: 'director-student-checkin-video',
            type: 'video',
            duration: '01:43',
            src: 'asset/gallery-asset/WhatsApp Video 2026-11-27 at 9.06.15 PM.mp4',
            title: 'On-Ground Student Welfare Check-In Abroad',
            badge: 'Student Welfare',
            category: 'batches',
            band: 'navy',
            bento: 'tall',
            caption: 'Director Shakeel Sir meeting an Indian female MBBS student right outside her university hostel to review academics and accommodation.'
        },
        {
            id: 'bishkek-central-mosque-batch',
            type: 'photo',
            src: 'asset/gallery-asset/WhatsApp Image 2026-11-27 at 9.07.03 PM (2).jpeg',
            title: 'Cultural Orientation Tour at Bishkek Central Mosque',
            badge: 'Student Life',
            category: 'batches',
            band: 'steel',
            bento: '',
            caption: 'Director Shakeel Sir guiding first-year Indian medical students during their cultural orientation walk in Bishkek, Kyrgyzstan.'
        },
        {
            id: 'arrival-manas-airport-2',
            type: 'photo',
            src: 'asset/gallery-asset/WhatsApp Image 2026-11-27 at 9.07.03 PM (1).jpeg',
            title: 'Safe Airport Reception & Batch Transfer',
            badge: 'Travel Support',
            category: 'batches',
            band: 'teal',
            bento: '',
            caption: 'Direct airport pickup, SIM card setup, and hostel transfer support for Indian students arriving in Kyrgyzstan.'
        },

        // ── Curated Delegation & Batch Photos from asset/images/gallery/ ──
        {
            id: 'bukhara-delegation-1',
            type: 'photo',
            src: 'asset/images/gallery/shakeel-sir-bukhara.jpg',
            title: 'Director Shakeel Sir at Bukhara State Medical Institute',
            badge: 'University Delegation',
            category: 'campus',
            band: 'blue',
            bento: 'wide',
            caption: 'Official international partnership delegation at Bukhara State Medical Institute, Uzbekistan.'
        },
        {
            id: 'bukhara-hospital-visit',
            type: 'photo',
            src: 'asset/images/gallery/shakeel-sir-bukhara-2.jpg',
            title: 'Campus Inspection & Hospital Delegation Visit',
            badge: 'Uzbekistan Visit',
            category: 'campus',
            band: 'charcoal',
            bento: '',
            caption: 'Inspecting affiliated teaching hospitals, laboratories, and student hostels to ensure high clinical standards.'
        },
        {
            id: 'felicitation-award',
            type: 'photo',
            src: 'asset/images/gallery/shakeel-sir-falicitated-by-mraaka.jpg',
            title: 'Prestigious Felicitation Ceremony by Mr. Aaka',
            badge: 'Honor & Recognition',
            category: 'events',
            band: 'navy',
            bento: '',
            caption: 'Honoring Star Overseas leadership for transparent admissions and student welfare across overseas medical universities.'
        },
        {
            id: 'leadership-strategy',
            type: 'photo',
            src: 'asset/images/gallery/shakeel-sir-zahid-sir.jpg',
            title: 'Star Overseas Leadership & Counseling Strategy',
            badge: 'Leadership Meeting',
            category: 'events',
            band: 'blue',
            bento: '',
            caption: 'Senior leadership reviewing admissions checklists, NMC/WHO university compliance, and personalized counseling workflows.'
        },
        {
            id: 'georgia-student-batch',
            type: 'photo',
            src: 'asset/images/gallery/student-georgia.jpg',
            title: 'Star Overseas Indian Medical Students in Georgia',
            badge: 'Student Batch',
            category: 'batches',
            band: 'steel',
            bento: 'wide',
            caption: 'Smiling cohort of Indian MBBS scholars flourishing across accredited medical campuses in Tbilisi, Georgia.'
        },
        {
            id: 'russia-federal-tour',
            type: 'photo',
            src: 'asset/images/gallery/russian-university.jpg',
            title: 'Russian Federal Medical University Tour',
            badge: 'Russia Campus',
            category: 'campus',
            band: 'teal',
            bento: '',
            caption: 'Campus visit showcasing lecture halls, simulation centers, and Indian student dormitories in Russia.'
        },
        {
            id: 'cyberjaya-partnership',
            type: 'photo',
            src: 'asset/images/gallery/university-cyberjava-malaysia.jpg',
            title: 'University of Cyberjaya Malaysia Global Partnership',
            badge: 'International Tie-up',
            category: 'campus',
            band: 'blue',
            bento: '',
            caption: 'Formalizing global academic exchange and student support avenues with University of Cyberjaya.'
        },
        {
            id: 'rmc-aviation-visit',
            type: 'photo',
            src: 'asset/images/gallery/rmc-aviation-academy-sa.jpg',
            title: 'RMC Aviation Academy Delegation Visit',
            badge: 'Aviation Training',
            category: 'events',
            band: 'charcoal',
            bento: '',
            caption: 'Expanding specialized pilot and commercial aviation pathway programs alongside international partner academies.'
        },

        // ── Student Video Reels from asset/videos/ ──
        {
            id: 'reel-campus-life',
            type: 'video',
            duration: '01:35',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.07 AM.mp4',
            title: 'Medical Campus & Student Life Abroad',
            badge: 'Campus Life',
            category: 'campus',
            band: 'steel',
            bento: '',
            caption: 'Daily student life, international classrooms, and supportive peer community abroad.'
        },
        {
            id: 'reel-director-advice',
            type: 'video',
            duration: '00:44',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.07 AM (1).mp4',
            title: 'Director Shakeel Sir Advising MBBS Aspirants',
            badge: 'Director Message',
            category: 'events',
            band: 'navy',
            bento: '',
            caption: 'Key guidance from Founder & Managing Director Shakeel Sir on selecting recognized NMC-compliant universities.'
        },
        {
            id: 'reel-clinical-rotations',
            type: 'video',
            duration: '00:31',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM.mp4',
            title: 'Life & Clinical Rotations for Indian Students',
            badge: 'Student Experience',
            category: 'batches',
            band: 'teal',
            bento: '',
            caption: 'Practical ward exposure and supervised clinical training for international MBBS cohorts.'
        },
        {
            id: 'reel-visa-airport',
            type: 'video',
            duration: '00:44',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM (1).mp4',
            title: 'Seamless Visa Stamping & Airport Reception',
            badge: 'Visa Success',
            category: 'batches',
            band: 'charcoal',
            bento: '',
            caption: 'From transparent documentation in Mumbai to smooth airport reception and hostel check-in.'
        },
        {
            id: 'reel-hostel-mess',
            type: 'video',
            duration: '00:52',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM (2).mp4',
            title: 'On-Campus Hostels & Indian Food Mess',
            badge: 'Hostel Tour',
            category: 'batches',
            band: 'steel',
            bento: '',
            caption: 'Safe, heated student accommodations and hygienic Indian dining halls on campus.'
        },
        {
            id: 'reel-anatomy-labs',
            type: 'video',
            duration: '00:34',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM (3).mp4',
            title: 'Overseas Medical Classrooms & Anatomy Labs',
            badge: 'Academic Labs',
            category: 'campus',
            band: 'navy',
            bento: '',
            caption: 'Modern digital anatomy tables, smart lecture theatres, and simulation training labs.'
        },
        {
            id: 'reel-counseling-session',
            type: 'video',
            duration: '01:21',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM (4).mp4',
            title: 'Personalized 1-on-1 MBBS Counseling Session',
            badge: 'Counseling',
            category: 'events',
            band: 'charcoal',
            bento: '',
            caption: 'Transparent budget planning, NEET scorecard review, and university comparison sessions.'
        },
        {
            id: 'reel-next-usmle',
            type: 'video',
            duration: '00:44',
            src: 'asset/videos/WhatsApp Video 2026-11-26 at 10.14.08 AM (5).mp4',
            title: 'Preparing for NExT, USMLE & Global Licensing',
            badge: 'Global Career',
            category: 'campus',
            band: 'teal',
            bento: '',
            caption: 'Academic roadmap and licensing exam readiness built into our partner university programs.'
        }
    ];

    const CATEGORY_FILTERS = [
        { key: 'all', label: 'All Media', icon: 'fa-border-all' },
        { key: 'photos', label: 'Photos', icon: 'fa-camera' },
        { key: 'videos', label: 'Videos', icon: 'fa-circle-play' },
        { key: 'campus', label: 'Campus & Delegations', icon: 'fa-building-columns' },
        { key: 'batches', label: 'Student Batches', icon: 'fa-user-graduate' },
        { key: 'events', label: 'Events & Office', icon: 'fa-award' }
    ];

    let activeFilter = 'all';
    let visibleItems = MEDIA_ITEMS.slice();
    let currentLightboxIndex = 0;
    let lastTriggerEl = null;
    let touchStartX = 0;

    const filterBar = document.getElementById('glFilterTabs');
    const gridEl = document.getElementById('glBentoGrid');
    const showingMetaEl = document.getElementById('glShowingMeta');
    const statTotalEl = document.getElementById('glStatTotal');
    const statPhotosEl = document.getElementById('glStatPhotos');
    const statVideosEl = document.getElementById('glStatVideos');

    // Lightbox DOM elements
    const lightboxEl = document.getElementById('glLightbox');
    const lightboxBackdrop = document.getElementById('glLightboxBackdrop');
    const lightboxClose = document.getElementById('glLightboxClose');
    const lightboxPrev = document.getElementById('glLightboxPrev');
    const lightboxNext = document.getElementById('glLightboxNext');
    const lightboxImg = document.getElementById('glLightboxImg');
    const lightboxVideo = document.getElementById('glLightboxVideo');
    const lightboxType = document.getElementById('glLightboxType');
    const lightboxBadge = document.getElementById('glLightboxBadge');
    const lightboxCounter = document.getElementById('glLightboxCounter');
    const lightboxTitle = document.getElementById('glLightboxTitle');
    const lightboxCaption = document.getElementById('glLightboxCaption');
    const lightboxMetaNote = document.getElementById('glLightboxMetaNote');
    const lightboxFullLink = document.getElementById('glLightboxFullLink');
    const lightboxStage = document.getElementById('glLightboxStage');

    function matchesFilter(item, filterKey) {
        if (filterKey === 'all') return true;
        if (filterKey === 'photos') return item.type === 'photo';
        if (filterKey === 'videos') return item.type === 'video';
        return item.category === filterKey;
    }

    function countForFilter(filterKey) {
        return MEDIA_ITEMS.filter((item) => matchesFilter(item, filterKey)).length;
    }

    function renderHeroStats() {
        const photoCount = MEDIA_ITEMS.filter((item) => item.type === 'photo').length;
        const videoCount = MEDIA_ITEMS.filter((item) => item.type === 'video').length;
        if (statTotalEl) statTotalEl.textContent = String(MEDIA_ITEMS.length);
        if (statPhotosEl) statPhotosEl.textContent = String(photoCount);
        if (statVideosEl) statVideosEl.textContent = String(videoCount);
    }

    function renderFilterTabs() {
        if (!filterBar) return;
        filterBar.innerHTML = '';

        CATEGORY_FILTERS.forEach((filter) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gl-filter-btn' + (filter.key === activeFilter ? ' active' : '');
            btn.dataset.filter = filter.key;
            btn.setAttribute('aria-pressed', filter.key === activeFilter ? 'true' : 'false');

            const icon = document.createElement('i');
            icon.className = 'fa-solid ' + filter.icon;

            const labelSpan = document.createElement('span');
            labelSpan.textContent = filter.label;

            const countSpan = document.createElement('span');
            countSpan.className = 'gl-tab-count';
            countSpan.textContent = String(countForFilter(filter.key));

            btn.appendChild(icon);
            btn.appendChild(labelSpan);
            btn.appendChild(countSpan);

            btn.addEventListener('click', () => {
                if (activeFilter === filter.key) return;
                activeFilter = filter.key;
                renderFilterTabs();
                renderGrid();
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            });

            filterBar.appendChild(btn);
        });
    }

    function stopAllGridPreviewVideos() {
        if (!gridEl) return;
        gridEl.querySelectorAll('video').forEach((v) => {
            try {
                v.pause();
            } catch (_) {}
        });
    }

    function createGalleryCard(item, indexInVisible) {
        const band = item.band || (item.type === 'video' ? 'steel' : 'navy');
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gl-card gl-card--band-' + band;
        if (item.portrait) {
            card.classList.add('gl-card--portrait');
        }
        if (activeFilter === 'all' && item.bento) {
            card.classList.add('gl-card--' + item.bento);
        }
        card.style.animationDelay = Math.min(indexInVisible * 28, 220) + 'ms';
        card.setAttribute('aria-label', (item.type === 'video' ? 'Play video: ' : 'View photo: ') + item.title);

        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'gl-media-wrap';

        if (item.type === 'photo') {
            const img = document.createElement('img');
            img.className = 'gl-media';
            img.src = item.src;
            img.alt = item.alt || item.title;
            img.loading = 'lazy';
            img.decoding = 'async';
            img.style.objectPosition = item.objectPosition || 'center 22%';
            mediaWrap.appendChild(img);

            // Minimal hover-only expand affordance (zero overlay on photos by default)
            const hoverIcon = document.createElement('span');
            hoverIcon.className = 'gl-photo-hover-icon';
            hoverIcon.setAttribute('aria-hidden', 'true');
            hoverIcon.innerHTML = '<i class="fa-solid fa-expand"></i>';
            mediaWrap.appendChild(hoverIcon);
        } else {
            const vid = document.createElement('video');
            vid.className = 'gl-media';
            vid.src = item.src;
            vid.preload = 'metadata';
            vid.muted = true;
            vid.playsInline = true;
            vid.loop = true;
            vid.setAttribute('playsinline', '');
            vid.addEventListener('loadedmetadata', () => {
                try {
                    if (vid.duration && vid.duration > 1) {
                        vid.currentTime = 0.5;
                    }
                } catch (_) {}
            }, { once: true });
            mediaWrap.appendChild(vid);

            // Single clean centered play button + compact top-right duration pill
            const playBtn = document.createElement('span');
            playBtn.className = 'gl-play-overlay';
            playBtn.setAttribute('aria-hidden', 'true');
            const playIcon = document.createElement('i');
            playIcon.className = 'fa-solid fa-play';
            playBtn.appendChild(playIcon);
            mediaWrap.appendChild(playBtn);

            if (item.duration) {
                const durationPill = document.createElement('span');
                durationPill.className = 'gl-duration-pill';
                durationPill.setAttribute('aria-label', 'Video duration ' + item.duration);
                durationPill.textContent = item.duration;
                mediaWrap.appendChild(durationPill);
            }

            // Desktop pointer hover preview only
            const canHover = window.matchMedia('(hover: hover)').matches &&
                !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (canHover) {
                card.addEventListener('mouseenter', () => {
                    const p = vid.play();
                    if (p && typeof p.catch === 'function') p.catch(() => {});
                });
                card.addEventListener('mouseleave', () => {
                    vid.pause();
                    try { vid.currentTime = 0.5; } catch (_) {}
                });
            }
        }

        // Dedicated bottom caption band (unobstructed photo above, clean editorial band below)
        const captionBand = document.createElement('div');
        captionBand.className = 'gl-caption-band gl-caption-band--' + band;

        const tagEl = document.createElement('span');
        tagEl.className = 'gl-cap-tag';
        if (item.type === 'video') {
            tagEl.innerHTML = '<i class="fa-solid fa-video" aria-hidden="true"></i> Video &middot; ';
            tagEl.appendChild(document.createTextNode(item.badge));
        } else if (band === 'navy') {
            tagEl.innerHTML = '<i class="fa-solid fa-award" aria-hidden="true"></i> ';
            tagEl.appendChild(document.createTextNode(item.badge));
        } else if (band === 'blue') {
            tagEl.innerHTML = '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ';
            tagEl.appendChild(document.createTextNode(item.badge));
        } else {
            tagEl.textContent = item.badge;
        }
        captionBand.appendChild(tagEl);

        const titleEl = document.createElement('h3');
        titleEl.className = 'gl-cap-title';
        titleEl.textContent = item.title;
        captionBand.appendChild(titleEl);

        if (item.type === 'photo' && band === 'navy') {
            // Distinguished multi-line caption readable without truncation
            const subEl = document.createElement('p');
            subEl.className = 'gl-cap-text gl-cap-text--full';
            subEl.textContent = item.caption;
            captionBand.appendChild(subEl);
        } else {
            // Clean 1-line light editorial subtitle on rich brand bands
            const subEl = document.createElement('p');
            subEl.className = 'gl-cap-text gl-cap-text--single';
            subEl.textContent = item.caption;
            captionBand.appendChild(subEl);
        }

        card.appendChild(mediaWrap);
        card.appendChild(captionBand);

        card.addEventListener('click', () => {
            openLightbox(indexInVisible, card);
        });

        return card;
    }

    function renderGrid() {
        if (!gridEl) return;
        stopAllGridPreviewVideos();
        visibleItems = MEDIA_ITEMS.filter((item) => matchesFilter(item, activeFilter));

        gridEl.innerHTML = '';
        visibleItems.forEach((item, idx) => {
            gridEl.appendChild(createGalleryCard(item, idx));
        });

        if (showingMetaEl) {
            showingMetaEl.innerHTML = 'Showing <strong>' + visibleItems.length + '</strong> of <strong>' + MEDIA_ITEMS.length + '</strong> moments';
        }
    }

    function resetLightboxMedia() {
        if (lightboxVideo) {
            try { lightboxVideo.pause(); } catch (_) {}
            lightboxVideo.removeAttribute('src');
            lightboxVideo.load();
            lightboxVideo.hidden = true;
        }
        if (lightboxImg) {
            lightboxImg.removeAttribute('src');
            lightboxImg.hidden = true;
        }
    }

    function renderLightboxSlide(index) {
        if (!visibleItems.length || !lightboxEl) return;
        const safeIdx = ((index % visibleItems.length) + visibleItems.length) % visibleItems.length;
        currentLightboxIndex = safeIdx;
        const item = visibleItems[safeIdx];

        resetLightboxMedia();

        if (item.type === 'video') {
            lightboxVideo.hidden = false;
            lightboxVideo.src = item.src;
            lightboxVideo.load();
            const playPromise = lightboxVideo.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {});
            }
            if (lightboxType) {
                lightboxType.innerHTML = '<i class="fa-solid fa-video" aria-hidden="true"></i> Video';
            }
            if (lightboxFullLink) {
                lightboxFullLink.hidden = true;
                lightboxFullLink.removeAttribute('href');
            }
            if (lightboxMetaNote) {
                lightboxMetaNote.hidden = false;
                lightboxMetaNote.textContent = (item.duration ? 'Duration: ' + item.duration + ' · ' : '') + 'Official Star Overseas Video Reel';
            }
        } else {
            lightboxImg.hidden = false;
            lightboxImg.src = item.src;
            lightboxImg.alt = item.alt || item.title;
            if (lightboxType) {
                lightboxType.innerHTML = '<i class="fa-solid fa-camera" aria-hidden="true"></i> Photo';
            }
            if (lightboxFullLink) {
                lightboxFullLink.hidden = false;
                lightboxFullLink.href = item.src;
            }
            if (lightboxMetaNote) {
                lightboxMetaNote.hidden = true;
                lightboxMetaNote.textContent = '';
            }
        }

        if (lightboxBadge) lightboxBadge.textContent = item.badge;
        if (lightboxCounter) lightboxCounter.textContent = (safeIdx + 1) + ' / ' + visibleItems.length;
        if (lightboxTitle) lightboxTitle.textContent = item.title;
        if (lightboxCaption) lightboxCaption.textContent = item.caption;
    }

    function openLightbox(index, triggerEl) {
        if (!lightboxEl) return;
        lastTriggerEl = triggerEl || document.activeElement;
        stopAllGridPreviewVideos();
        renderLightboxSlide(index);
        lightboxEl.classList.add('is-open');
        lightboxEl.setAttribute('aria-hidden', 'false');
        document.body.classList.add('gl-lightbox-open');
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        if (!lightboxEl || !lightboxEl.classList.contains('is-open')) return;
        lightboxEl.classList.remove('is-open');
        lightboxEl.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('gl-lightbox-open');
        document.body.style.overflow = '';
        resetLightboxMedia();
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus();
        }
    }

    function stepSlide(delta) {
        if (!lightboxEl || !lightboxEl.classList.contains('is-open')) return;
        renderLightboxSlide(currentLightboxIndex + delta);
    }

    function bindLightboxEvents() {
        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepSlide(-1));
        if (lightboxNext) lightboxNext.addEventListener('click', () => stepSlide(1));

        document.addEventListener('keydown', (e) => {
            if (!lightboxEl || !lightboxEl.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') stepSlide(-1);
            if (e.key === 'ArrowRight') stepSlide(1);
        });

        if (lightboxStage) {
            lightboxStage.addEventListener('touchstart', (e) => {
                if (e.changedTouches && e.changedTouches.length) {
                    touchStartX = e.changedTouches[0].clientX;
                }
            }, { passive: true });

            lightboxStage.addEventListener('touchend', (e) => {
                if (!e.changedTouches || !e.changedTouches.length) return;
                const deltaX = e.changedTouches[0].clientX - touchStartX;
                if (Math.abs(deltaX) > 45) {
                    stepSlide(deltaX < 0 ? 1 : -1);
                }
            }, { passive: true });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderHeroStats();
        renderFilterTabs();
        renderGrid();
        bindLightboxEvents();
    });
})();
