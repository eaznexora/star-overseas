document.addEventListener('DOMContentLoaded', () => {
    let currentStep = 1;
    const totalSteps = 16;
    const formData = {};

    const progressBarFill = document.getElementById('progressBarFill');
    const stepCounterText = document.getElementById('stepCounterText');
    const prevStepBtn = document.getElementById('prevStepBtn');
    const nextStepBtn = document.getElementById('nextStepBtn');
    const submitFormBtn = document.getElementById('submitFormBtn');
    const formControlsFooter = document.getElementById('formControlsFooter');

    // PREFILL QUERY PARAMETERS (e.g. ?uni=...&course=...&destination=...)
    const urlParams = new URLSearchParams(window.location.search);
    const uniParam = urlParams.get('uni');
    const courseParam = urlParams.get('course');
    const destParam = urlParams.get('dest') || urlParams.get('destination');
    const badge = document.getElementById('contextPrefillBadge');
    const badgeText = document.getElementById('contextBadgeText');

    if (badge && badgeText && (uniParam || courseParam || destParam)) {
        let label = 'Enquiring for ';
        if (uniParam && courseParam) {
            label += `${uniParam} (${courseParam})`;
            formData.targetUni = uniParam;
            formData.targetCourse = courseParam;
        } else if (uniParam) {
            label += uniParam;
            formData.targetUni = uniParam;
        } else if (courseParam) {
            label += courseParam;
            formData.targetCourse = courseParam;
        } else if (destParam) {
            label += `Study in ${destParam}`;
        }
        badgeText.textContent = label;
        badge.classList.remove('hidden');

        // Auto-check destination if matching
        if (destParam) {
            const destCheck = document.querySelector(`input[name="destinations"][value="${destParam}"]`);
            if (destCheck) destCheck.checked = true;
        }
    }

    // STRICT NUMBERS ONLY INPUT FILTER
    document.querySelectorAll('.numbers-only-field').forEach(input => {
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9.]/g, '');
        });
    });

    // CUSTOM DROPDOWN ENGINE
    function setupCustomDropdown(triggerId, menuId, labelId, hiddenInputId) {
        const trigger = document.getElementById(triggerId);
        const menu = document.getElementById(menuId);
        const label = document.getElementById(labelId);
        const hiddenInput = document.getElementById(hiddenInputId);

        if (trigger && menu) {
            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.classList.toggle('hidden');
            });

            menu.querySelectorAll('li').forEach(item => {
                item.addEventListener('click', () => {
                    const val = item.getAttribute('data-val');
                    if (label) label.textContent = val;
                    if (hiddenInput) hiddenInput.value = val;
                    menu.classList.add('hidden');
                });
            });
        }
    }

    // Country Flag Switcher
    const codeSelect = document.getElementById('countryCodeSelect');
    const flagImg = document.getElementById('phoneFlagImg');
    if (codeSelect && flagImg) {
        codeSelect.addEventListener('change', () => {
            const selectedOpt = codeSelect.options[codeSelect.selectedIndex];
            const flag = selectedOpt.getAttribute('data-flag');
            if (flag) flagImg.src = `https://flagcdn.com/w40/${flag}.png`;
        });
    }

    // STEP VALIDATION
    function validateCurrentStep() {
        const activeStepEl = document.querySelector(`.enquiry-step[data-step="${currentStep}"]`);
        const errorEl = document.getElementById(`step${currentStep}Error`);
        if (errorEl) errorEl.textContent = '';

        if (currentStep === 1) {
            const selected = activeStepEl.querySelector('input[name="studyGoal"]:checked');
            if (!selected) {
                errorEl.textContent = 'Please select your study goal to continue.';
                return false;
            }
            formData.studyGoal = selected.value;
        }

        if (currentStep === 2) {
            const checked = activeStepEl.querySelectorAll('input[name="destinations"]:checked');
            if (checked.length === 0) {
                errorEl.textContent = 'Please select at least one preferred destination.';
                return false;
            }
            formData.destinations = Array.from(checked).map(c => c.value);
        }

        if (currentStep === 3) {
            const selected = activeStepEl.querySelector('input[name="subjectArea"]:checked');
            if (!selected) {
                errorEl.textContent = 'Please select a subject area to continue.';
                return false;
            }
            formData.subjectArea = selected.value;
        }

        if (currentStep === 4) {
            const selected = activeStepEl.querySelector('input[name="boardType"]:checked');
            if (!selected) {
                errorEl.textContent = 'Please select your qualification background to continue.';
                return false;
            }
            formData.boardType = selected.value;
        }

        if (currentStep === 8) {
            const selected = activeStepEl.querySelector('input[name="tuitionBudget"]:checked');
            if (!selected) {
                errorEl.textContent = 'Please select your annual tuition budget to continue.';
                return false;
            }
            formData.tuitionBudget = selected.value;
        }

        if (currentStep === 13) {
            const name = document.getElementById('fullNameInput').value.trim();
            const email = document.getElementById('emailInput').value.trim();
            const phone = document.getElementById('phoneNumberInput').value.trim();

            if (!name) {
                errorEl.textContent = 'Please enter your full legal name.';
                return false;
            }
            if (!email || !email.includes('@')) {
                errorEl.textContent = 'Please enter a valid email address.';
                return false;
            }
            if (!phone || phone.length < 7) {
                errorEl.textContent = 'Please enter a valid digit-only phone number.';
                return false;
            }

            formData.fullName = name;
            formData.email = email;
            formData.phone = `${document.getElementById('countryCodeSelect').value} ${phone}`;
        }

        return true;
    }

    // RENDER SUMMARY TABLE GRID IN STEP 15
    function renderSummaryTable() {
        const box = document.getElementById('reviewSummaryContent');
        if (!box) return;

        box.innerHTML = `
      <table class="summary-data-table">
        <tbody>
          <tr>
            <td class="summary-label-td">Study Goal</td>
            <td class="summary-val-td">${formData.studyGoal || 'Undergraduate degree'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Preferred Destinations</td>
            <td class="summary-val-td">${(formData.destinations || ['UK', 'UAE']).join(', ')}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Subject Area</td>
            <td class="summary-val-td">${formData.subjectArea || 'N/A'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Qualification</td>
            <td class="summary-val-td">${formData.boardType || 'N/A'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Annual Budget</td>
            <td class="summary-val-td">${formData.tuitionBudget || 'N/A'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Full Name</td>
            <td class="summary-val-td">${formData.fullName || 'N/A'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Email Address</td>
            <td class="summary-val-td">${formData.email || 'N/A'}</td>
          </tr>
          <tr>
            <td class="summary-label-td">Phone / WhatsApp</td>
            <td class="summary-val-td">${formData.phone || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    `;
    }

    // NAVIGATION ENGINE
    function goToStep(step) {
        document.querySelectorAll('.enquiry-step').forEach(el => el.classList.remove('active'));
        const targetEl = document.querySelector(`.enquiry-step[data-step="${step}"]`);
        if (targetEl) targetEl.classList.add('active');

        // Reset scroll position to top of step on mobile & desktop
        const viewport = document.querySelector('.enquiry-viewport');
        if (viewport) viewport.scrollTop = 0;

        currentStep = step;
        progressBarFill.style.width = `${(currentStep / totalSteps) * 100}%`;
        stepCounterText.textContent = `Step ${currentStep} of ${totalSteps}`;

        prevStepBtn.disabled = currentStep === 1;

        if (currentStep === 15) {
            renderSummaryTable();
            nextStepBtn.classList.add('hidden');
            submitFormBtn.classList.remove('hidden');
        } else if (currentStep === 16) {
            formControlsFooter.classList.add('hidden');
        } else {
            nextStepBtn.classList.remove('hidden');
            submitFormBtn.classList.add('hidden');
        }
    }

    nextStepBtn.addEventListener('click', () => {
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) goToStep(currentStep + 1);
        }
    });

    prevStepBtn.addEventListener('click', () => {
        if (currentStep > 1) goToStep(currentStep - 1);
    });

    submitFormBtn.addEventListener('click', () => {
        const consent = document.getElementById('privacyConsentCheck').checked;
        const errorEl = document.getElementById('step15Error');

        if (!consent) {
            errorEl.textContent = 'You must agree to the Privacy Policy to submit your enquiry.';
            return;
        }

        const refNum = 'SOE-' + Math.floor(100000 + Math.random() * 900000);
        document.getElementById('referenceNumDisplay').textContent = refNum;
        goToStep(16);
    });
});