/**
 * Star Overseas Education Consultants — Universal Non-Blocking Lead Capture
 * Automatically forwards leads from Home, Enquiry, Contact, Country & University forms to /api/leads.
 */
(function () {
    'use strict';

    function resolveApiBase() {
        if (typeof window.STAR_API_BASE === 'string' && window.STAR_API_BASE.trim()) {
            return window.STAR_API_BASE.replace(/\/+$/, '');
        }
        const meta = document.querySelector('meta[name="star-api-base"]');
        if (meta && meta.content && meta.content.trim()) {
            return meta.content.trim().replace(/\/+$/, '');
        }
        const loc = window.location;
        if (loc.protocol === 'file:') {
            return 'http://localhost:5050';
        }
        if (/^(localhost|127\.0\.0\.1)$/i.test(loc.hostname) && loc.port && loc.port !== '5050') {
            return 'http://localhost:5050';
        }
        return '';
    }

    function detectSourceContext() {
        const path = (window.location.pathname || '/').replace(/\\/g, '/');
        const lower = path.toLowerCase();
        const h1 = document.querySelector('h1');
        const h1Text = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '';

        if (lower === '/' || lower.endsWith('/index.html') || lower === 'index.html') {
            return { sourcePage: 'Home Page', university: '', countryGuess: '' };
        }
        if (lower.includes('enquiry')) {
            return { sourcePage: 'Enquiry Page', university: '', countryGuess: '' };
        }
        if (lower.includes('contact')) {
            return { sourcePage: 'Contact Page', university: '', countryGuess: '' };
        }
        if (lower.includes('/countries/')) {
            const cleanSlug = path.replace(/^.*\/countries\//i, '').replace(/\.html$/i, '');
            const countryName = cleanSlug.charAt(0).toUpperCase() + cleanSlug.slice(1);
            return {
                sourcePage: h1Text ? `${h1Text} (/countries/${cleanSlug})` : `/countries/${cleanSlug}`,
                university: '',
                countryGuess: countryName
            };
        }
        if (lower.includes('/universities/')) {
            const cleanSlug = path.replace(/^.*\/universities\//i, '').replace(/\.html$/i, '');
            const titleParts = (document.title || '').match(/Study\s+(?:MBBS\s+)?in\s+([A-Za-z\s]+?)(?:\s*\||\s*—|$)/i);
            return {
                sourcePage: h1Text ? `${h1Text} (/universities/${cleanSlug})` : `/universities/${cleanSlug}`,
                university: h1Text || cleanSlug,
                countryGuess: titleParts ? titleParts[1].trim() : ''
            };
        }

        return {
            sourcePage: document.title || path,
            university: '',
            countryGuess: ''
        };
    }

    function sendLeadPayload(rawPayload) {
        try {
            const ctx = detectSourceContext();
            const payload = {
                fullName: String(rawPayload.fullName || '').trim(),
                phone: String(rawPayload.phone || '').trim(),
                email: String(rawPayload.email || '').trim(),
                destination: String(rawPayload.destination || ctx.countryGuess || 'General Enquiry').trim() || 'General Enquiry',
                university: String(rawPayload.university || ctx.university || '').trim(),
                course: String(rawPayload.course || '').trim(),
                message: String(rawPayload.message || '').trim(),
                sourcePage: String(rawPayload.sourcePage || ctx.sourcePage).trim(),
                formType: String(rawPayload.formType || 'Counselling Form').trim()
            };

            if (payload.fullName.length < 2 || payload.phone.replace(/\D/g, '').length < 7) {
                return Promise.resolve({ skipped: true });
            }

            const endpoint = `${resolveApiBase()}/api/leads`;
            return fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                keepalive: true
            })
                .then((res) => (res.ok ? res.json() : { ok: false, status: res.status }))
                .catch(() => ({ ok: false, offline: true }));
        } catch (_) {
            return Promise.resolve({ ok: false });
        }
    }

    window.submitStarLead = sendLeadPayload;

    document.addEventListener('DOMContentLoaded', () => {
        const ctx = detectSourceContext();

        // 1. Country Pages (#leadCaptureForm)
        const countryForm = document.getElementById('leadCaptureForm');
        if (countryForm) {
            countryForm.addEventListener('submit', () => {
                const nameEl = countryForm.querySelector('#fullNameInput, input[type="text"]');
                const emailEl = countryForm.querySelector('#emailInput, input[type="email"]');
                const codeEl = countryForm.querySelector('#countryCodeSelect');
                const phoneEl = countryForm.querySelector('#phoneNumberInput, input[type="tel"]');
                const destEl = countryForm.querySelector('#destinationSelect');
                const msgEl = countryForm.querySelector('textarea');

                const destText =
                    destEl && destEl.selectedIndex >= 0
                        ? destEl.options[destEl.selectedIndex].text.trim()
                        : ctx.countryGuess || 'General Enquiry';
                const phoneCombined = `${codeEl ? codeEl.value : ''} ${phoneEl ? phoneEl.value.trim() : ''}`.trim();

                sendLeadPayload({
                    fullName: nameEl ? nameEl.value : '',
                    phone: phoneCombined,
                    email: emailEl ? emailEl.value : '',
                    destination: destText,
                    course: 'MBBS Abroad',
                    message: msgEl ? msgEl.value : '',
                    sourcePage: ctx.sourcePage,
                    formType: 'Country Guidance Form'
                });
            });
        }

        // 2. University Pages (#uniGuidanceLeadForm)
        const uniForm = document.getElementById('uniGuidanceLeadForm');
        if (uniForm) {
            uniForm.addEventListener('submit', () => {
                const nameVal = (document.getElementById('guidanceName') || {}).value || '';
                const emailVal = (document.getElementById('guidanceEmail') || {}).value || '';
                const codeVal = (document.getElementById('guidanceCodeSelect') || {}).value || '+91';
                const phoneVal = (document.getElementById('guidancePhone') || {}).value || '';
                const levelVal = (document.getElementById('guidanceStudyLevel') || {}).value || '';
                const courseEl = document.getElementById('guidanceCourse');
                const intakeEl = document.getElementById('guidanceIntake');

                const digits = phoneVal.replace(/\D/g, '');
                if (nameVal.trim().length < 2 || digits.length < 7 || !emailVal.includes('@')) {
                    return;
                }

                const courseVal =
                    courseEl && courseEl.selectedIndex >= 0
                        ? courseEl.options[courseEl.selectedIndex].text.trim()
                        : '';
                const intakeVal =
                    intakeEl && intakeEl.selectedIndex >= 0
                        ? intakeEl.options[intakeEl.selectedIndex].text.trim()
                        : '';

                const notes = [
                    levelVal ? `Study Level: ${levelVal}` : '',
                    intakeVal && !/select/i.test(intakeVal) ? `Preferred Intake: ${intakeVal}` : ''
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: `${codeVal} ${phoneVal}`.trim(),
                    email: emailVal,
                    destination: ctx.countryGuess || 'General Enquiry',
                    university: ctx.university,
                    course: courseVal && !/select/i.test(courseVal) ? courseVal : '',
                    message: notes,
                    sourcePage: ctx.sourcePage,
                    formType: 'University Guidance Form'
                });
            }, true);
        }

        // 3. Multi-Step Enquiry Wizard (enquiry.html -> #submitFormBtn)
        const enquirySubmitBtn = document.getElementById('submitFormBtn');
        if (enquirySubmitBtn) {
            enquirySubmitBtn.addEventListener('click', () => {
                const consent = document.getElementById('privacyConsentCheck');
                if (consent && !consent.checked) return;

                const nameVal = (document.getElementById('fullNameInput') || {}).value || '';
                const emailVal = (document.getElementById('emailInput') || {}).value || '';
                const codeVal = (document.getElementById('countryCodeSelect') || {}).value || '+91';
                const phoneVal = (document.getElementById('phoneNumberInput') || {}).value || '';
                const checkedDests = Array.from(document.querySelectorAll('input[name="destinations"]:checked')).map((c) => c.value);
                const goalEl = document.querySelector('input[name="studyGoal"]:checked');
                const subjEl = document.querySelector('input[name="subjectArea"]:checked');
                const budgetEl = document.querySelector('input[name="tuitionBudget"]:checked');
                const badgeEl = document.getElementById('contextBadgeText');

                const notes = [
                    goalEl ? `Goal: ${goalEl.value}` : '',
                    budgetEl ? `Budget: ${budgetEl.value}` : '',
                    badgeEl && badgeEl.textContent ? badgeEl.textContent.trim() : ''
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: `${codeVal} ${phoneVal}`.trim(),
                    email: emailVal,
                    destination: checkedDests.join(', ') || 'General Enquiry',
                    course: subjEl ? subjEl.value : '',
                    message: notes,
                    sourcePage: 'Enquiry Page',
                    formType: 'Multi-Step Enquiry Wizard'
                });
            });
        }

        // 4. Contact Page Assessment Wizard (contact.html -> window.submitAssessment)
        if (typeof window.submitAssessment === 'function' && document.getElementById('inp-fullname')) {
            const originalSubmitAssessment = window.submitAssessment;
            window.submitAssessment = function () {
                const nameVal = (document.getElementById('inp-fullname') || {}).value || '';
                const phoneVal = (document.getElementById('inp-phone') || {}).value || '';
                const emailVal = (document.getElementById('inp-email') || {}).value || '';
                const cityVal = (document.getElementById('inp-city') || {}).value || '';
                const qualEl = document.getElementById('sel-qualification');
                const budgetEl = document.getElementById('sel-budget');
                const destChecks = Array.from(document.querySelectorAll('input[name="destinations"]:checked, .option-card.selected')).map((el) => {
                    return el.value || (el.textContent || '').replace(/\s+/g, ' ').trim();
                });

                const notes = [
                    cityVal ? `City: ${cityVal}` : '',
                    qualEl && qualEl.value ? `Qualification: ${qualEl.value}` : '',
                    budgetEl && budgetEl.value ? `Budget: ${budgetEl.value}` : ''
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: phoneVal,
                    email: emailVal,
                    destination: destChecks.slice(0, 3).join(', ') || 'General Enquiry',
                    message: notes,
                    sourcePage: 'Contact Page',
                    formType: 'Profile Assessment Form'
                });

                return originalSubmitAssessment.apply(this, arguments);
            };
        }
    });
})();
