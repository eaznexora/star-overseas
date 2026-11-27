// ==========================================================================
// STAR OVERSEAS — UZBEKISTAN DESTINATION PAGE INTERACTION SCRIPTS
// ==========================================================================

// --- 1. ELIGIBILITY SECTION INTERACTION (DESKTOP TABS & MOBILE ACCORDION) ---
document.addEventListener('DOMContentLoaded', () => {
    // Desktop Tab Switching
    const tabBtns = document.querySelectorAll('.tab-nav-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            tabPanes.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const activePane = document.getElementById(targetTab);
            if (activePane) {
                activePane.classList.add('active');
            }
        });
    });

    // Mobile Accordion Toggle
    const accHeaders = document.querySelectorAll('.accordion-header');

    accHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const parentItem = header.parentElement;
            const isOpen = parentItem.classList.contains('active');

            // Close all other accordions
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
                const btn = item.querySelector('.accordion-header');
                if (btn) btn.setAttribute('aria-expanded', 'false');
                const icon = item.querySelector('.acc-icon');
                if (icon) {
                    icon.className = 'fa-solid fa-chevron-down acc-icon';
                }
            });

            // Toggle current
            if (!isOpen) {
                parentItem.classList.add('active');
                header.setAttribute('aria-expanded', 'true');
                const icon = header.querySelector('.acc-icon');
                if (icon) {
                    icon.className = 'fa-solid fa-chevron-up acc-icon';
                }
            }
        });
    });
});


// --- 2. MOBILE INTAKES ACCORDION INTERACTION ---
document.addEventListener('DOMContentLoaded', () => {
    const accItems = document.querySelectorAll('.intake-acc-item');

    accItems.forEach(item => {
        const header = item.querySelector('.intake-acc-header');
        if (!header) return;

        header.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');

            accItems.forEach(i => {
                i.classList.remove('active');
                const icon = i.querySelector('.acc-toggle-icon');
                if (icon) icon.className = 'fa-solid fa-chevron-down acc-toggle-icon';
            });

            if (!isOpen) {
                item.classList.add('active');
                const icon = item.querySelector('.acc-toggle-icon');
                if (icon) icon.className = 'fa-solid fa-chevron-up acc-toggle-icon';
            }
        });
    });
});


// --- 3. LIVE CURRENCY CONVERTER LOGIC FOR STUDY COSTS ---
document.addEventListener('DOMContentLoaded', () => {
    const pills = document.querySelectorAll('.curr-pill');
    const costValues = document.querySelectorAll('.cost-value');

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const rate = parseFloat(pill.getAttribute('data-rate'));
            const symbol = pill.getAttribute('data-symbol');
            const curr = pill.getAttribute('data-curr');

            costValues.forEach(el => {
                const minVal = parseFloat(el.getAttribute('data-min'));
                const maxVal = parseFloat(el.getAttribute('data-max'));

                const convMin = Math.round(minVal * rate).toLocaleString('en-US');
                const convMax = Math.round(maxVal * rate).toLocaleString('en-US');

                if (curr === 'USD') {
                    el.textContent = `$${convMin} – $${convMax}`;
                } else if (curr === 'INR') {
                    el.textContent = `₹${convMin} – ₹${convMax}`;
                } else if (curr === 'UZS') {
                    el.textContent = `UZS ${convMin} – ${convMax}`;
                } else if (curr === 'AED') {
                    el.textContent = `AED ${convMin} – AED ${convMax}`;
                } else {
                    el.textContent = `${symbol}${convMin} – ${symbol}${convMax}`;
                }
            });
        });
    });
});


// --- 4. DYNAMIC COUNTRY CODE & FLAG SWITCHER FOR LEAD FORM ---
document.addEventListener('DOMContentLoaded', () => {
    const codeSelect = document.getElementById('countryCodeSelect');
    const flagImg = document.getElementById('selectedFlagImg');

    if (codeSelect && flagImg) {
        codeSelect.addEventListener('change', () => {
            const selectedOption = codeSelect.options[codeSelect.selectedIndex];
            const flagCode = selectedOption.getAttribute('data-flag');
            if (flagCode) {
                flagImg.src = `https://flagcdn.com/w40/${flagCode}.png`;
            }
        });
    }
});


// --- 5. REUSED FOOTER ACCORDION (MOBILE ACCORDION DROPDOWN) ---
document.addEventListener('DOMContentLoaded', () => {
    const footerHeaders = document.querySelectorAll('.footer-accordion-header');

    footerHeaders.forEach(header => {
        header.addEventListener('click', () => {
            if (window.innerWidth <= 992) {
                const parentCol = header.closest('.footer-nav-col');
                if (parentCol) {
                    parentCol.classList.toggle('active');
                }
            }
        });
    });
});
