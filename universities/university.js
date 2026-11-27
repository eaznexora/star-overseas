/**
 * Star Overseas - University Detail Page Interactive Script
 * Middlesex University Dubai
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. STICKY SUB-NAVIGATION & ACTIVE SCROLLSPY
       ========================================================================== */
    const subnavLinks = document.querySelectorAll('#subnavList li a');
    const subnavItems = document.querySelectorAll('#subnavList li');
    const sections = ['overview', 'courses', 'fees', 'admissions', 'campus'];
    const sectionEls = sections.map(id => document.getElementById(id)).filter(Boolean);

    // Smooth scroll with offset compensation
    subnavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    const subnavHeight = document.getElementById('uniSubnav')?.offsetHeight || 60;
                    const headerHeight = document.querySelector('.site-header')?.offsetHeight || 80;
                    const totalOffset = subnavHeight + headerHeight + 10;
                    
                    const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
                    const offsetPosition = elementPosition - totalOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });

                    // Immediate active update
                    subnavItems.forEach(item => item.classList.remove('active'));
                    link.parentElement.classList.add('active');
                }
            }
        });
    });

    // ScrollSpy to update active tab on scroll
    let isScrolling = false;
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(() => {
                updateActiveSubnav();
                isScrolling = false;
            });
            isScrolling = true;
        }
    }, { passive: true });

    const campusSection = document.getElementById('campus');
    const subnavEl = document.getElementById('uniSubnav');
    const floatingBar = document.getElementById('floatingCounselBar');
    const footerEl = document.querySelector('.site-footer');

    function updateActiveSubnav() {
        const scrollPos = window.scrollY + 220;
        let currentId = '';

        // 1. Hide sticky subnav as soon as user scrolls past Campus section
        if (campusSection && subnavEl) {
            const campusRect = campusSection.getBoundingClientRect();
            if (campusRect.bottom <= 70) {
                subnavEl.classList.add('subnav-hidden');
                subnavItems.forEach(item => item.classList.remove('active'));
            } else {
                subnavEl.classList.remove('subnav-hidden');
            }
        }

        // 2. Hide bottom floating counsel bar when footer enters viewport so it never covers footer
        if (footerEl && floatingBar) {
            const footerRect = footerEl.getBoundingClientRect();
            if (footerRect.top <= window.innerHeight - 20) {
                floatingBar.classList.add('footer-hide');
            } else {
                floatingBar.classList.remove('footer-hide');
            }
        }

        // 3. Highlight active tab if within the 5 main sections
        if (campusSection && campusSection.getBoundingClientRect().bottom > 70) {
            sectionEls.forEach(section => {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                if (scrollPos >= top && scrollPos < top + height) {
                    currentId = section.getAttribute('id');
                }
            });

            if (currentId) {
                subnavItems.forEach(item => {
                    const sec = item.getAttribute('data-section');
                    if (sec === currentId) {
                        item.classList.add('active');
                    } else {
                        item.classList.remove('active');
                    }
                });
            }
        }
    }


    /* ==========================================================================
       2. COURSES FILTERING & SORTING
       ========================================================================== */
    const catPills = document.querySelectorAll('.courses-category-pills .cat-pill');
    const courseCards = document.querySelectorAll('.courses-cards-stack .course-horizontal-card');
    const countText = document.getElementById('courseCountText');
    const noCoursesMsg = document.getElementById('noCoursesMsg');
    const sortSelect = document.getElementById('courseSortSelect');
    const cardsContainer = document.getElementById('courseCardsStack');

    let currentFilter = 'all';

    function filterAndSortCourses() {
        let visibleCount = 0;
        const cardsArray = Array.from(courseCards);

        // Filter
        cardsArray.forEach(card => {
            const category = card.getAttribute('data-category');
            const matches = (currentFilter === 'all' || category === currentFilter);
            if (matches) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Update count & empty state
        if (countText) {
            countText.textContent = `Showing ${visibleCount} course${visibleCount === 1 ? '' : 's'}`;
        }
        if (noCoursesMsg) {
            noCoursesMsg.style.display = (visibleCount === 0) ? 'block' : 'none';
        }

        // Sort visible cards
        if (sortSelect && cardsContainer) {
            const sortVal = sortSelect.value;
            cardsArray.sort((a, b) => {
                const feeA = parseInt(a.getAttribute('data-fee') || '0', 10);
                const feeB = parseInt(b.getAttribute('data-fee') || '0', 10);
                const durA = parseInt(a.getAttribute('data-duration') || '0', 10);
                const durB = parseInt(b.getAttribute('data-duration') || '0', 10);

                if (sortVal === 'fee-low') return feeA - feeB;
                if (sortVal === 'fee-high') return feeB - feeA;
                if (sortVal === 'duration') return durA - durB;
                return 0; // default order
            });

            cardsArray.forEach(card => cardsContainer.appendChild(card));
        }
    }

    catPills.forEach(pill => {
        pill.addEventListener('click', () => {
            catPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentFilter = pill.getAttribute('data-filter') || 'all';
            filterAndSortCourses();
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener('change', filterAndSortCourses);
    }


    /* ==========================================================================
       3. COURSE TUITION FEES CURRENCY TOGGLE (AED / UZS / BDT / RUB / GEL / EGP / KZT / NPR / INR)
       ========================================================================== */
    const currBtns = document.querySelectorAll('.currency-toggle-pill .curr-toggle-btn');
    const feeTable = document.querySelector('.fees-data-table');

    if (currBtns.length && feeTable) {
        currBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                currBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const curr = btn.getAttribute('data-curr');

                const localHead = feeTable.querySelector('.col-fee-local-head, .col-fee-aed-head, .col-fee-uzs-head, .col-fee-bdt-head, .col-fee-rub-head, .col-fee-gel-head, .col-fee-egp-head, .col-fee-kzt-head, .col-fee-npr-head');
                const inrHead = feeTable.querySelector('.col-fee-inr-head');
                const localCells = feeTable.querySelectorAll('.fee-local, .fee-aed, .fee-uzs, .fee-bdt, .fee-rub, .fee-gel, .fee-egp, .fee-kzt, .fee-npr');
                const inrCells = feeTable.querySelectorAll('.fee-inr');

                if (curr === 'inr') {
                    if (localHead) localHead.style.opacity = '0.45';
                    if (inrHead) inrHead.style.opacity = '1';
                    localCells.forEach(cell => { cell.style.opacity = '0.45'; cell.style.fontWeight = '500'; });
                    inrCells.forEach(cell => { cell.style.opacity = '1'; cell.style.fontWeight = '700'; cell.style.color = '#0046ad'; });
                } else {
                    if (localHead) localHead.style.opacity = '1';
                    if (inrHead) inrHead.style.opacity = '0.65';
                    localCells.forEach(cell => { cell.style.opacity = '1'; cell.style.fontWeight = '700'; cell.style.color = '#0f172a'; });
                    inrCells.forEach(cell => { cell.style.opacity = '0.7'; cell.style.fontWeight = '500'; cell.style.color = ''; });
                }
            });
        });
    }


    /* ==========================================================================
       4. MONTHLY / YEARLY LIVING EXPENSES TOGGLE
       ========================================================================== */
    const livingBtns = document.querySelectorAll('.living-toggle-pill .living-toggle-btn');
    const livingTable = document.querySelector('.living-data-table');

    if (livingBtns.length && livingTable) {
        livingBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                livingBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const period = btn.getAttribute('data-period'); // 'monthly' or 'yearly'

                livingTable.querySelectorAll('tbody tr').forEach(row => {
                    ['acc', 'food', 'trans', 'other', 'tot-local', 'tot-aed', 'tot-uzs', 'tot-bdt', 'tot-rub', 'tot-gel', 'tot-egp', 'tot-kzt', 'tot-npr', 'tot-inr'].forEach(key => {
                        const el = row.querySelector(`.col-${key}`);
                        if (el) {
                            const val = period === 'yearly' ? el.getAttribute('data-y') : el.getAttribute('data-m');
                            if (val) el.textContent = val;
                        }
                    });
                });
            });
        });
    }


    /* ==========================================================================
       5. ENTRY REQUIREMENTS UG / PG TOGGLE
       ========================================================================== */
    const reqTabBtns = document.querySelectorAll('.req-tab-btn');
    const reqAcademicVal = document.getElementById('reqAcademicVal');
    const reqEnglishVal = document.getElementById('reqEnglishVal');
    const reqAddVal = document.getElementById('reqAddVal');

    const requirementsData = {
        ug: {
            academic: "High school diploma or equivalent (e.g. A Levels, IB, CBSE, ISC, State Board or other recognised certifications with minimum 65% aggregate).",
            english: "IELTS Academic 6.0 (with no individual band below 5.5) or equivalent (e.g. TOEFL iBT 72+, Duolingo 105+, PTE 51+).",
            additional: "Some programmes (e.g. Computer Science) require grade 12 Mathematics. Art & Design courses may require a digital creative portfolio and interview."
        },
        pg: {
            academic: "An honours degree from an accredited university with an equivalent classification to a UK Second Class Honours (2:2) or higher (minimum 55&ndash;60% in Bachelor's).",
            english: "IELTS Academic 6.5 (with no individual band below 6.0) or equivalent (e.g. TOEFL iBT 87+, Duolingo 115+, PTE 58+).",
            additional: "Postgraduate programmes may request 2 Letters of Recommendation (LOR), an updated CV, and relevant work experience for MBA programmes."
        }
    };

    if (reqTabBtns.length && reqAcademicVal) {
        reqTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                reqTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const level = btn.getAttribute('data-level');
                if (requirementsData[level]) {
                    reqAcademicVal.innerHTML = requirementsData[level].academic;
                    reqEnglishVal.innerHTML = requirementsData[level].english;
                    reqAddVal.innerHTML = requirementsData[level].additional;
                }
            });
        });
    }


    /* ==========================================================================
       6. ADMISSION GUIDANCE FORM VALIDATION & INPUT RESTRICTIONS
       ========================================================================== */
    const form = document.getElementById('uniGuidanceLeadForm');
    const nameInput = document.getElementById('guidanceName');
    const emailInput = document.getElementById('guidanceEmail');
    const phoneInput = document.getElementById('guidancePhone');
    const countryCodeSelect = document.getElementById('guidanceCodeSelect');
    const flagImg = document.getElementById('guidanceFlagImg');
    const studyLevelInput = document.getElementById('guidanceStudyLevel');
    const levelBtns = document.querySelectorAll('#studyLevelPills .level-btn');
    const courseSelect = document.getElementById('guidanceCourse');
    const intakeSelect = document.getElementById('guidanceIntake');
    const submitBtn = document.getElementById('guidanceSubmitBtn');
    const successMsg = document.getElementById('guidanceSuccessMsg');

    // Country flags and phone rules map
    const countryData = {
        '+91': { flag: 'in', min: 10, max: 10, placeholder: '98504 58236', name: 'India' },
        '+971': { flag: 'ae', min: 9, max: 9, placeholder: '50 123 4567', name: 'UAE' },
        '+1': { flag: 'us', min: 10, max: 10, placeholder: '202 555 0123', name: 'USA/Canada' },
        '+44': { flag: 'gb', min: 10, max: 11, placeholder: '7911 123456', name: 'UK' },
        '+61': { flag: 'au', min: 9, max: 9, placeholder: '412 345 678', name: 'Australia' },
        '+49': { flag: 'de', min: 10, max: 11, placeholder: '151 23456789', name: 'Germany' },
        '+353': { flag: 'ie', min: 9, max: 9, placeholder: '85 123 4567', name: 'Ireland' }
    };

    // Update Flag & Placeholder on country change
    if (countryCodeSelect && flagImg && phoneInput) {
        countryCodeSelect.addEventListener('change', () => {
            const code = countryCodeSelect.value;
            const data = countryData[code] || { flag: 'in', min: 7, max: 15, placeholder: 'Phone Number' };
            flagImg.src = `https://flagcdn.com/w40/${data.flag}.png`;
            phoneInput.placeholder = data.placeholder;
            phoneInput.maxLength = data.max;
            validatePhone(false);
        });
    }

    // Phone Input: STRICT NUMERIC ONLY (reject letters, handle paste, preserve leading zeros)
    if (phoneInput) {
        // Block invalid characters on keydown
        phoneInput.addEventListener('keydown', (e) => {
            // Allow control keys: Backspace, Tab, Enter, Escape, Arrow keys, Delete, Home, End
            const allowedControlKeys = [
                'Backspace', 'Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight',
                'ArrowUp', 'ArrowDown', 'Delete', 'Home', 'End'
            ];
            if (allowedControlKeys.includes(e.key)) return;

            // Allow Ctrl / Cmd combinations: A, C, V, X, Z
            if (e.ctrlKey || e.metaKey) return;

            // Reject any non-digit
            if (!/^\d$/.test(e.key)) {
                e.preventDefault();
            }
        });

        // Clean on input event (handles virtual keyboards, IME, etc.)
        phoneInput.addEventListener('input', () => {
            const rawVal = phoneInput.value;
            const cleanVal = rawVal.replace(/\D/g, '');
            if (rawVal !== cleanVal) {
                phoneInput.value = cleanVal;
            }
            validatePhone(false);
        });

        // Handle Paste event safely: extract numeric digits only
        phoneInput.addEventListener('paste', (e) => {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            const cleanDigits = pastedText.replace(/\D/g, '');
            const start = phoneInput.selectionStart;
            const end = phoneInput.selectionEnd;
            const currentVal = phoneInput.value;
            const max = parseInt(phoneInput.maxLength || '15', 10);
            
            const newVal = (currentVal.substring(0, start) + cleanDigits + currentVal.substring(end)).slice(0, max);
            phoneInput.value = newVal;
            validatePhone(false);
        });
    }

    // Study Level Pills Toggle
    if (levelBtns.length && studyLevelInput) {
        levelBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                levelBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                studyLevelInput.value = btn.getAttribute('data-level');
            });
        });
    }

    // Individual Field Validation Functions
    function showError(inputEl, errorId, show, message) {
        const errorEl = document.getElementById(errorId);
        if (!errorEl) return;

        if (show) {
            inputEl.classList.add('error');
            errorEl.classList.add('visible');
            if (message) {
                errorEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
            }
        } else {
            inputEl.classList.remove('error');
            errorEl.classList.remove('visible');
        }
    }

    function validateName(showFeedback = true) {
        if (!nameInput) return true;
        const val = nameInput.value.trim();
        // Name must have at least 2 chars and cannot be numbers only
        const nameRegex = /^[a-zA-Z\s.'-]{2,60}$/;
        const isValid = nameRegex.test(val);

        if (showFeedback) {
            if (!val) {
                showError(nameInput, 'nameError', true, 'Full name is required.');
            } else if (/^\d+$/.test(val)) {
                showError(nameInput, 'nameError', true, 'Name cannot contain only numbers.');
            } else if (!isValid) {
                showError(nameInput, 'nameError', true, 'Please enter a valid full name (letters only, min 2 characters).');
            } else {
                showError(nameInput, 'nameError', false);
            }
        }
        return isValid;
    }

    function validateEmail(showFeedback = true) {
        if (!emailInput) return true;
        const val = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const isValid = emailRegex.test(val);

        if (showFeedback) {
            if (!val) {
                showError(emailInput, 'emailError', true, 'Email address is required.');
            } else if (!isValid) {
                showError(emailInput, 'emailError', true, 'Please enter a valid email address (e.g. name@example.com).');
            } else {
                showError(emailInput, 'emailError', false);
            }
        }
        return isValid;
    }

    function validatePhone(showFeedback = true) {
        if (!phoneInput) return true;
        const val = phoneInput.value.trim();
        const code = countryCodeSelect ? countryCodeSelect.value : '+91';
        const rules = countryData[code] || { min: 7, max: 15, name: 'Country' };

        const isNumeric = /^\d+$/.test(val);
        const hasCorrectLength = val.length >= rules.min && val.length <= rules.max;
        const isValid = isNumeric && hasCorrectLength;

        if (showFeedback) {
            if (!val) {
                showError(phoneInput, 'phoneError', true, 'Phone number is required.');
            } else if (!isNumeric) {
                showError(phoneInput, 'phoneError', true, 'Phone number must contain numeric digits only.');
            } else if (val.length < rules.min) {
                showError(phoneInput, 'phoneError', true, `Please enter a valid ${rules.name} number (${rules.min} digits required).`);
            } else if (val.length > rules.max) {
                showError(phoneInput, 'phoneError', true, `Phone number cannot exceed ${rules.max} digits for ${rules.name}.`);
            } else {
                showError(phoneInput, 'phoneError', false);
            }
        }
        return isValid;
    }

    function validateCourse(showFeedback = true) {
        if (!courseSelect) return true;
        const val = courseSelect.value;
        const isValid = (val !== '' && val !== null);
        if (showFeedback) {
            showError(courseSelect, 'courseError', !isValid, 'Please select your preferred course.');
        }
        return isValid;
    }

    function validateIntake(showFeedback = true) {
        if (!intakeSelect) return true;
        const val = intakeSelect.value;
        const isValid = (val !== '' && val !== null);
        if (showFeedback) {
            showError(intakeSelect, 'intakeError', !isValid, 'Please select an intake period.');
        }
        return isValid;
    }

    // Real-time blur listeners
    if (nameInput) nameInput.addEventListener('blur', () => validateName(true));
    if (emailInput) emailInput.addEventListener('blur', () => validateEmail(true));
    if (phoneInput) phoneInput.addEventListener('blur', () => validatePhone(true));
    if (courseSelect) courseSelect.addEventListener('change', () => validateCourse(true));
    if (intakeSelect) intakeSelect.addEventListener('change', () => validateIntake(true));

    // Form Submit Handler
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const isNameValid = validateName(true);
            const isEmailValid = validateEmail(true);
            const isPhoneValid = validatePhone(true);
            const isCourseValid = validateCourse(true);
            const isIntakeValid = validateIntake(true);

            if (!isNameValid || !isEmailValid || !isPhoneValid || !isCourseValid || !isIntakeValid) {
                // Scroll to first invalid field
                const firstError = form.querySelector('.uni-form-input.error, select.error');
                if (firstError) {
                    firstError.focus();
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }

            // Prevent duplicate submissions
            if (submitBtn) {
                submitBtn.disabled = true;
                const originalHtml = submitBtn.innerHTML;
                submitBtn.innerHTML = `<span>Submitting Request...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;

                // Prepare enquiry submission payload
                const payload = {
                    university: 'Middlesex University Dubai',
                    fullName: nameInput.value.trim(),
                    email: emailInput.value.trim(),
                    countryCode: countryCodeSelect ? countryCodeSelect.value : '+91',
                    phone: phoneInput.value.trim(),
                    studyLevel: studyLevelInput ? studyLevelInput.value : 'undergraduate',
                    preferredCourse: courseSelect.value,
                    preferredIntake: intakeSelect.value,
                    submittedAt: new Date().toISOString()
                };

                console.log('[Star Overseas] Admission Enquiry Payload Ready for CRM/API:', payload);

                // Simulate robust server response
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalHtml;

                    // Show success confirmation
                    if (successMsg) {
                        successMsg.classList.add('visible');
                        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }

                    // Reset inputs safely without clearing invalid state mid-typing
                    form.reset();
                    if (flagImg) flagImg.src = 'https://flagcdn.com/w40/in.png';
                    if (studyLevelInput) studyLevelInput.value = 'undergraduate';
                    levelBtns.forEach((b, i) => b.classList.toggle('active', i === 0));

                    // Hide success message after 10 seconds
                    setTimeout(() => {
                        if (successMsg) successMsg.classList.remove('visible');
                    }, 10000);
                }, 750);
            }
        });
    }


    /* ==========================================================================
       7. BROCHURE DOWNLOAD & HELPER INTERACTIONS
       ========================================================================== */
    const downloadBtns = document.querySelectorAll('a[href="#"]:has(i.fa-download), .btn-secondary-outline:has(i.fa-download)');
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Provide friendly download notification
            const existingToast = document.getElementById('uniToastMsg');
            if (existingToast) existingToast.remove();

            const toast = document.createElement('div');
            toast.id = 'uniToastMsg';
            toast.style.cssText = `
                position: fixed; bottom: 80px; right: 24px; z-index: 9999;
                background: #0f172a; color: #fff; padding: 14px 20px;
                border-radius: 12px; font-size: 13px; font-weight: 600;
                box-shadow: 0 10px 25px rgba(0,0,0,0.2); display: flex;
                align-items: center; gap: 10px; animation: fadeInToast 0.3s ease;
            `;
            toast.innerHTML = `<i class="fa-solid fa-file-pdf" style="color:#ef4444;font-size:16px;"></i> Middlesex University Dubai Prospectus 2026/27 download initiated!`;
            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.5s ease';
                setTimeout(() => toast.remove(), 500);
            }, 4000);
        });
    });

    // Ensure all internal CTAs linking to form scroll smoothly
    document.querySelectorAll('a[href="#guidanceSection"], a[href="#admissions"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

});