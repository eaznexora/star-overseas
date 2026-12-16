/**
 * Star Overseas Education Consultants — Universal Full-Field Lead Capture
 * Captures all standard fields, URL parameters (?uni, ?course, ?dest, ?service),
 * and every dynamic step/select/checkbox across Home, Enquiry, Contact, Country & University pages.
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

    function readUrlParams() {
        const params = new URLSearchParams(window.location.search || '');
        return {
            uni: (params.get('uni') || params.get('university') || '').trim(),
            course: (params.get('course') || '').trim(),
            dest: (params.get('dest') || params.get('destination') || params.get('country') || '').trim(),
            service: (params.get('service') || '').trim()
        };
    }

    function getSelectText(el) {
        if (!el) return '';
        if (el.selectedIndex >= 0 && el.options[el.selectedIndex]) {
            const txt = el.options[el.selectedIndex].text.trim();
            if (/^select\b/i.test(txt)) return el.value ? el.value.trim() : '';
            return txt;
        }
        return (el.value || '').trim();
    }

    function getCheckedValue(name, root = document) {
        const el = root.querySelector(`input[name="${name}"]:checked`);
        return el ? String(el.value || '').trim() : '';
    }

    function getCheckedValues(name, root = document) {
        return Array.from(root.querySelectorAll(`input[name="${name}"]:checked`))
            .map((el) => String(el.value || '').trim())
            .filter(Boolean);
    }

    function detectSourceContext() {
        const path = (window.location.pathname || '/').replace(/\\/g, '/');
        const lower = path.toLowerCase();
        const h1 = document.querySelector('h1');
        const h1Text = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '';
        const urlParams = readUrlParams();

        if (lower === '/' || lower.endsWith('/index.html') || lower === 'index.html') {
            return {
                sourcePage: 'Home Page',
                sourceUrl: path + (window.location.search || ''),
                university: urlParams.uni || '',
                countryGuess: urlParams.dest || ''
            };
        }
        if (lower.includes('enquiry')) {
            return {
                sourcePage: 'Enquiry Page',
                sourceUrl: path + (window.location.search || ''),
                university: urlParams.uni || '',
                countryGuess: urlParams.dest || ''
            };
        }
        if (lower.includes('contact')) {
            return {
                sourcePage: 'Contact Page',
                sourceUrl: path + (window.location.search || ''),
                university: urlParams.uni || '',
                countryGuess: urlParams.dest || ''
            };
        }
        if (lower.includes('/countries/')) {
            const cleanSlug = path.replace(/^.*\/countries\//i, '').replace(/\.html$/i, '');
            const countryName = cleanSlug.charAt(0).toUpperCase() + cleanSlug.slice(1);
            return {
                sourcePage: h1Text ? `${h1Text} (/countries/${cleanSlug})` : `/countries/${cleanSlug}`,
                sourceUrl: path + (window.location.search || ''),
                university: urlParams.uni || '',
                countryGuess: urlParams.dest || countryName
            };
        }
        if (lower.includes('/universities/')) {
            const cleanSlug = path.replace(/^.*\/universities\//i, '').replace(/\.html$/i, '');
            const titleParts = (document.title || '').match(/Study\s+(?:MBBS\s+)?in\s+([A-Za-z\s]+?)(?:\s*\||\s*—|$)/i);
            return {
                sourcePage: h1Text ? `${h1Text} (/universities/${cleanSlug})` : `/universities/${cleanSlug}`,
                sourceUrl: path + (window.location.search || ''),
                university: h1Text || urlParams.uni || cleanSlug,
                countryGuess: urlParams.dest || (titleParts ? titleParts[1].trim() : '')
            };
        }

        return {
            sourcePage: document.title || path,
            sourceUrl: path + (window.location.search || ''),
            university: urlParams.uni || '',
            countryGuess: urlParams.dest || ''
        };
    }

    function cleanExtraFields(obj) {
        const out = {};
        if (!obj || typeof obj !== 'object') return out;
        for (const [k, v] of Object.entries(obj)) {
            if (!k) continue;
            const valStr = Array.isArray(v) ? v.filter(Boolean).join(', ') : String(v || '').trim();
            if (valStr) out[k] = valStr;
        }
        return out;
    }

    function sendLeadPayload(rawPayload) {
        try {
            const ctx = detectSourceContext();
            const urlParams = readUrlParams();

            const extra = cleanExtraFields({
                ...(rawPayload.extraFields || {}),
                ...(urlParams.service ? { 'Enquired Service (URL)': urlParams.service } : {}),
                ...(urlParams.uni ? { 'Pre-selected University (URL)': urlParams.uni } : {}),
                ...(urlParams.course ? { 'Pre-selected Course (URL)': urlParams.course } : {}),
                ...(urlParams.dest ? { 'Pre-selected Destination (URL)': urlParams.dest } : {})
            });

            const payload = {
                fullName: String(rawPayload.fullName || '').trim(),
                phone: String(rawPayload.phone || '').trim(),
                email: String(rawPayload.email || '').trim(),
                destination: String(rawPayload.destination || ctx.countryGuess || 'General Enquiry').trim() || 'General Enquiry',
                university: String(rawPayload.university || ctx.university || urlParams.uni || '').trim(),
                course: String(rawPayload.course || urlParams.course || '').trim(),
                message: String(rawPayload.message || '').trim(),
                sourcePage: String(rawPayload.sourcePage || ctx.sourcePage).trim(),
                sourceUrl: String(rawPayload.sourceUrl || ctx.sourceUrl).trim(),
                formType: String(rawPayload.formType || 'Counselling Form').trim(),
                extraFields: extra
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
        const urlParams = readUrlParams();

        // 1. Country Pages (#leadCaptureForm)
        const countryForm = document.getElementById('leadCaptureForm');
        if (countryForm) {
            countryForm.addEventListener('submit', () => {
                const nameEl = countryForm.querySelector('#fullNameInput, input[type="text"]');
                const emailEl = countryForm.querySelector('#emailInput, input[type="email"]');
                const codeEl = countryForm.querySelector('#countryCodeSelect');
                const phoneEl = countryForm.querySelector('#phoneNumberInput, input[type="tel"]');
                const destEl = countryForm.querySelector('#destinationSelect');
                const eduEl = countryForm.querySelector('#educationSelect');
                const msgEl = countryForm.querySelector('#studyGoalsInput, textarea');

                const destText = getSelectText(destEl) || ctx.countryGuess || 'General Enquiry';
                const eduText = getSelectText(eduEl);
                const phoneCombined = `${codeEl ? codeEl.value : ''} ${phoneEl ? phoneEl.value.trim() : ''}`.trim();

                sendLeadPayload({
                    fullName: nameEl ? nameEl.value : '',
                    phone: phoneCombined,
                    email: emailEl ? emailEl.value : '',
                    destination: destText,
                    course: urlParams.course || 'MBBS Abroad',
                    message: msgEl ? msgEl.value : '',
                    sourcePage: ctx.sourcePage,
                    formType: 'Country Guidance Form',
                    extraFields: {
                        'Current Education Level': eduText,
                        'Phone Country Code': codeEl ? codeEl.value : ''
                    }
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

                const courseVal = getSelectText(courseEl);
                const intakeVal = getSelectText(intakeEl);

                const notes = [
                    levelVal ? `Study Level: ${levelVal}` : '',
                    intakeVal ? `Preferred Intake: ${intakeVal}` : ''
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: `${codeVal} ${phoneVal}`.trim(),
                    email: emailVal,
                    destination: ctx.countryGuess || 'General Enquiry',
                    university: ctx.university,
                    course: courseVal || urlParams.course || '',
                    message: notes,
                    sourcePage: ctx.sourcePage,
                    formType: 'University Guidance Form',
                    extraFields: {
                        'Study Level': levelVal,
                        'Preferred Intake': intakeVal,
                        'Phone Country Code': codeVal
                    }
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

                const studyGoal = getCheckedValue('studyGoal');
                const destinations = getCheckedValues('destinations');
                const subjectArea = getCheckedValue('subjectArea');
                const boardType = getCheckedValue('boardType');
                const academicLevel = getCheckedValue('academicLevel');
                const academicScore = (document.getElementById('academicScoreInput') || {}).value || '';
                const resultsAwaited = (document.getElementById('resultsAwaitedCheck') || {}).checked ? 'Yes (Results awaited)' : 'No';
                const englishTest = getCheckedValue('englishTest');
                const targetIntake = getCheckedValue('targetIntake');
                const tuitionBudget = getCheckedValue('tuitionBudget');
                const fundingPlan = getCheckedValue('fundingPlan');
                const journeyStage = getCheckedValue('journeyStage');
                const supportNeeded = getCheckedValues('supportNeeded');
                const referralSource = getCheckedValue('referralSource');
                const contactMethod = getCheckedValue('contactMethod');
                const badgeEl = document.getElementById('contextBadgeText');
                const badgeText = badgeEl && badgeEl.textContent && !badgeEl.closest('.hidden') ? badgeEl.textContent.trim() : '';

                const destJoined = destinations.join(', ') || urlParams.dest || 'General Enquiry';
                const summaryNotes = [
                    studyGoal ? `Goal: ${studyGoal}` : '',
                    targetIntake ? `Intake: ${targetIntake}` : '',
                    tuitionBudget ? `Budget: ${tuitionBudget}` : '',
                    badgeText
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: `${codeVal} ${phoneVal}`.trim(),
                    email: emailVal,
                    destination: destJoined,
                    university: urlParams.uni || '',
                    course: urlParams.course || subjectArea || studyGoal,
                    message: summaryNotes,
                    sourcePage: 'Enquiry Page',
                    formType: 'Multi-Step Enquiry Wizard',
                    extraFields: {
                        'Study Goal': studyGoal,
                        'Preferred Destinations': destJoined,
                        'Subject Area': subjectArea,
                        'Qualification Board': boardType,
                        'Academic Level': academicLevel,
                        'Academic Percentage': academicScore,
                        'Results Awaited': resultsAwaited,
                        'English Test': englishTest,
                        'Preferred Intake': targetIntake,
                        'Annual Tuition Budget': tuitionBudget,
                        'Funding Plan': fundingPlan,
                        'Journey Stage': journeyStage,
                        'Support Needed': supportNeeded.join(', '),
                        'Referral Source': referralSource,
                        'Preferred Contact Method': contactMethod,
                        'Privacy Consent': 'Agreed',
                        'Portal Context': badgeText
                    }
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
                const childName = (document.getElementById('inp-child-name') || {}).value || '';

                const persona = getCheckedValue('persona');
                const qualEl = document.getElementById('sel-qualification');
                const academicScore = (document.getElementById('inp-academic-score') || {}).value || '';
                const passoutYear = (document.getElementById('inp-passout-year') || {}).value || '';
                const targetLevel = getCheckedValue('target_level');
                const workExpEl = document.getElementById('sel-work-exp');
                const courseField = getCheckedValue('course_field');
                const engStatusEl = document.getElementById('sel-english-status');
                const engScore = (document.getElementById('inp-english-score') || {}).value || '';
                const secBelowEl = document.getElementById('sel-score-section');
                const destChecks = getCheckedValues('destinations');
                const intakeEl = document.getElementById('sel-intake');
                const budgetEl = document.getElementById('sel-budget');
                const fundingEl = document.getElementById('sel-funding');
                const visaEl = document.getElementById('sel-visa-history');

                const summaryNotes = [
                    cityVal ? `City: ${cityVal}` : '',
                    qualEl && qualEl.value ? `Qual: ${qualEl.value}` : '',
                    budgetEl && budgetEl.value ? `Budget: ${budgetEl.value}` : '',
                    courseField ? `Field: ${courseField}` : ''
                ]
                    .filter(Boolean)
                    .join(' | ');

                sendLeadPayload({
                    fullName: nameVal,
                    phone: phoneVal,
                    email: emailVal,
                    destination: destChecks.join(', ') || 'General Enquiry',
                    university: urlParams.uni || '',
                    course: urlParams.course || courseField,
                    message: summaryNotes,
                    sourcePage: 'Contact Page',
                    formType: 'Profile Assessment Form',
                    extraFields: {
                        'Applicant Persona': persona,
                        'Student Child Name': childName,
                        'City / Location': cityVal,
                        'Highest Qualification': getSelectText(qualEl),
                        'Academic Score': academicScore,
                        'Passout Year': passoutYear,
                        'Target Study Level': targetLevel,
                        'Work Experience': workExpEl && workExpEl.closest('#work-exp-box')?.style.display !== 'none' ? getSelectText(workExpEl) : '',
                        'Course Field': courseField,
                        'English Proficiency': getSelectText(engStatusEl),
                        'English Band / Score': engScore,
                        'Section Below 6.0': engScore ? getSelectText(secBelowEl) : '',
                        'Target Destinations': destChecks.join(', '),
                        'Preferred Intake': getSelectText(intakeEl),
                        'Annual Tuition Budget': getSelectText(budgetEl),
                        'Funding Source': getSelectText(fundingEl),
                        'Visa Refusal History': getSelectText(visaEl)
                    }
                });

                return originalSubmitAssessment.apply(this, arguments);
            };
        }
    });
})();
