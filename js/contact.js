// --- CONTACT & STUDY ABROAD ASSESSMENT CONTROLLER ---
let currentStep = 0;
const totalSteps = 8;

document.addEventListener('DOMContentLoaded', () => {
    updateProgressUI();

    // Option cards selection
    const optionCards = document.querySelectorAll('.option-card, .radio-box, .budget-card');
    optionCards.forEach(card => {
        card.addEventListener('click', () => {
            const parent = card.closest('.step-pane') || card.parentElement;
            if (parent) {
                // If single select
                if (!card.classList.contains('multi-select')) {
                    parent.querySelectorAll('.option-card, .radio-box, .budget-card').forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                } else {
                    card.classList.toggle('selected');
                }
            }
        });
    });
});

window.startAssessment = function() {
    currentStep = 1;
    showStep(currentStep);
};

window.showStep = function(step) {
    const panes = document.querySelectorAll('.step-pane');
    panes.forEach(p => p.classList.remove('active'));

    const targetPane = document.querySelector(`.step-pane[data-step="${step}"]`);
    if (targetPane) {
        targetPane.classList.add('active');
    }

    const controlsBar = document.getElementById('controls-bar');
    const progressBox = document.getElementById('progress-box');
    const btnBack = document.getElementById('btn-back');
    const btnNext = document.getElementById('btn-next');
    const btnSubmit = document.getElementById('btn-submit');

    if (step === 0) {
        if (controlsBar) controlsBar.style.display = 'none';
        if (progressBox) progressBox.style.display = 'none';
    } else if (step > totalSteps) {
        // Success Step
        if (controlsBar) controlsBar.style.display = 'none';
        if (progressBox) progressBox.style.display = 'none';
    } else {
        if (controlsBar) controlsBar.style.display = 'flex';
        if (progressBox) progressBox.style.display = 'flex';

        if (btnBack) btnBack.style.display = step > 1 ? 'inline-flex' : 'none';
        if (btnNext) btnNext.style.display = step === totalSteps ? 'none' : 'inline-flex';
        if (btnSubmit) btnSubmit.style.display = step === totalSteps ? 'inline-flex' : 'none';
    }

    updateProgressUI();
    window.scrollTo({ top: 120, behavior: 'smooth' });
};

window.prevStep = function() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
};

window.validateAndNext = function() {
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
    }
};

window.submitAssessment = function() {
    // Show step 9 (Confirmation/Success)
    currentStep = 9;
    showStep(currentStep);
};

function updateProgressUI() {
    const stepText = document.getElementById('step-indicator-text');
    const percentText = document.getElementById('progress-percent');
    const progressFill = document.getElementById('progress-fill');

    if (currentStep >= 1 && currentStep <= totalSteps) {
        const pct = Math.round((currentStep / totalSteps) * 100);
        if (stepText) stepText.textContent = `Step ${currentStep} of ${totalSteps}`;
        if (percentText) percentText.textContent = `${pct}%`;
        if (progressFill) progressFill.style.width = `${pct}%`;
    }
}

window.toggleWorkExpField = function() {
    const qual = document.getElementById('sel-qualification');
    const box = document.getElementById('work-exp-box');
    if (!qual || !box) return;
    const show = ['Diploma', 'Bachelors', 'Masters'].includes(qual.value);
    box.style.display = show ? 'block' : 'none';
};

window.toggleIeltsScoreField = function() {
    const status = document.getElementById('sel-english-status');
    const box = document.getElementById('english-score-box');
    if (!status || !box) return;
    const show = status.value === 'Taken IELTS' || status.value === 'Taken TOEFL/PTE/Duolingo';
    box.style.display = show ? 'block' : 'none';
};
