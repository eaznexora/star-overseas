/**
 * Star Overseas — Global Progressive Custom Dropdown Enhancer
 * Keeps native <select> elements in the DOM for forms, accessibility, and existing JS listeners
 * while rendering a modern floating rounded menu with full bidirectional sync.
 */
(function () {
    'use strict';

    const instances = new Map(); // selectEl -> instance
    const observedForms = new WeakSet();
    let activeInstance = null;
    let listenersBound = false;

    const nativeValueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    const nativeIndexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');

    function hookSelectProperties(select) {
        if (select.dataset.csHooked === 'true') return;
        select.dataset.csHooked = 'true';

        if (nativeValueDesc && nativeValueDesc.get && nativeValueDesc.set) {
            Object.defineProperty(select, 'value', {
                configurable: true,
                enumerable: true,
                get: function () {
                    return nativeValueDesc.get.call(this);
                },
                set: function (val) {
                    nativeValueDesc.set.call(this, val);
                    const inst = instances.get(this);
                    if (inst) inst.syncFromSelect();
                }
            });
        }

        if (nativeIndexDesc && nativeIndexDesc.get && nativeIndexDesc.set) {
            Object.defineProperty(select, 'selectedIndex', {
                configurable: true,
                enumerable: true,
                get: function () {
                    return nativeIndexDesc.get.call(this);
                },
                set: function (idx) {
                    nativeIndexDesc.set.call(this, idx);
                    const inst = instances.get(this);
                    if (inst) inst.syncFromSelect();
                }
            });
        }
    }

    function getWrapperModifiers(select) {
        const classes = ['cs-wrapper'];
        if (select.classList.contains('desktop-only-select')) {
            classes.push('cs-desktop-only');
        }
        if (select.classList.contains('search-select') || select.classList.contains('custom-filter-select')) {
            classes.push('cs-filter-flex');
        }
        if (select.classList.contains('mobile-quick-select')) {
            classes.push('cs-mobile-pill');
        }
        if (select.classList.contains('sort-select')) {
            classes.push('cs-sort');
        }
        if (
            select.classList.contains('code-select') ||
            select.classList.contains('code-dropdown') ||
            select.classList.contains('code-select-native')
        ) {
            classes.push('cs-code');
        }
        if (
            select.classList.contains('form-input') ||
            select.classList.contains('uni-form-input') ||
            select.closest('.input-field') ||
            select.closest('.form-group')
        ) {
            if (!classes.includes('cs-code')) {
                classes.push('cs-form-control');
            }
        }
        return classes;
    }

    function positionMenu(inst) {
        const { trigger, menu } = inst;
        const rect = trigger.getBoundingClientRect();
        const viewportH = window.innerHeight;
        const viewportW = window.innerWidth;
        const margin = 8;

        // Measure menu height reliably even before display
        const menuWidth = Math.max(rect.width, inst.isCode ? 148 : rect.width);
        menu.style.minWidth = `${menuWidth}px`;
        menu.style.maxWidth = `${Math.min(340, viewportW - margin * 2)}px`;

        const menuHeight = Math.min(menu.scrollHeight || 240, 260);
        const spaceBelow = viewportH - rect.bottom - margin;
        const spaceAbove = rect.top - margin;
        const openAbove = spaceBelow < Math.min(menuHeight, 180) && spaceAbove > spaceBelow;

        menu.classList.toggle('is-above', openAbove);

        const top = openAbove
            ? Math.max(margin, rect.top - menuHeight - 6)
            : Math.min(viewportH - menuHeight - margin, rect.bottom + 6);

        let left = rect.left;
        const renderedWidth = Math.max(menu.offsetWidth || menuWidth, menuWidth);
        if (left + renderedWidth > viewportW - margin) {
            left = Math.max(margin, rect.right - renderedWidth);
        }
        if (left < margin) {
            left = margin;
        }

        menu.style.top = `${Math.round(top)}px`;
        menu.style.left = `${Math.round(left)}px`;
    }

    function closeActiveMenu(restoreFocus) {
        if (!activeInstance) return;
        const inst = activeInstance;
        activeInstance = null;

        inst.wrapper.classList.remove('is-open');
        inst.menu.classList.remove('is-open');
        inst.trigger.setAttribute('aria-expanded', 'false');

        if (restoreFocus) {
            inst.trigger.focus({ preventScroll: true });
        }
    }

    function openMenu(inst) {
        if (inst.select.disabled) return;
        if (activeInstance && activeInstance !== inst) {
            closeActiveMenu(false);
        }
        activeInstance = inst;
        inst.wrapper.classList.add('is-open');
        inst.trigger.setAttribute('aria-expanded', 'true');
        positionMenu(inst);
        inst.menu.classList.add('is-open');

        // Scroll active option into view inside menu
        const selectedBtn = inst.optionsList.querySelector('.cs-option.is-selected');
        if (selectedBtn) {
            selectedBtn.scrollIntoView({ block: 'nearest' });
        }
    }

    function toggleMenu(inst) {
        if (inst.wrapper.classList.contains('is-open')) {
            closeActiveMenu(false);
        } else {
            openMenu(inst);
        }
    }

    function enhanceSelect(select) {
        if (!(select instanceof HTMLSelectElement)) return;
        if (select.multiple || select.hasAttribute('data-cs-native')) return;
        if (select.dataset.csEnhanced === 'true') {
            const existing = instances.get(select);
            if (existing) existing.rebuildOptions();
            return;
        }

        select.dataset.csEnhanced = 'true';

        const wrapper = document.createElement('div');
        wrapper.className = getWrapperModifiers(select).join(' ');

        const parent = select.parentNode;
        if (!parent) return;
        parent.insertBefore(wrapper, select);
        wrapper.appendChild(select);

        // Hide sibling native code-arrow inside compact phone code containers
        if (wrapper.classList.contains('cs-code')) {
            const siblingArrow = parent.querySelector(':scope > .code-arrow');
            if (siblingArrow) {
                siblingArrow.style.display = 'none';
            }
        }

        select.classList.add('cs-native-hidden');
        select.setAttribute('tabindex', '-1');
        select.setAttribute('aria-hidden', 'true');

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'cs-trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        const ariaLabel = select.getAttribute('aria-label');
        if (ariaLabel) trigger.setAttribute('aria-label', ariaLabel);

        const labelSpan = document.createElement('span');
        labelSpan.className = 'cs-label';

        const chevron = document.createElement('i');
        chevron.className = 'fa-solid fa-chevron-down cs-chevron';
        chevron.setAttribute('aria-hidden', 'true');

        trigger.appendChild(labelSpan);
        trigger.appendChild(chevron);
        wrapper.appendChild(trigger);

        const menuId = `cs-menu-${Math.random().toString(36).slice(2, 9)}`;
        const menu = document.createElement('div');
        menu.id = menuId;
        menu.className = 'cs-menu';
        if (wrapper.classList.contains('cs-code')) menu.classList.add('cs-menu-code');
        if (wrapper.classList.contains('cs-mobile-pill')) menu.classList.add('cs-menu-compact');
        menu.setAttribute('role', 'listbox');

        const optionsList = document.createElement('div');
        optionsList.className = 'cs-options';
        menu.appendChild(optionsList);
        document.body.appendChild(menu);

        trigger.setAttribute('aria-controls', menuId);

        const inst = {
            select,
            wrapper,
            trigger,
            labelSpan,
            menu,
            optionsList,
            isCode: wrapper.classList.contains('cs-code'),
            optionButtons: [],
            rebuildOptions() {
                optionsList.innerHTML = '';
                this.optionButtons = [];

                Array.from(select.options).forEach((opt, idx) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'cs-option';
                    btn.setAttribute('role', 'option');
                    btn.dataset.value = opt.value;
                    btn.dataset.index = String(idx);

                    const textSpan = document.createElement('span');
                    textSpan.className = 'cs-option-text';
                    textSpan.textContent = opt.textContent.trim();

                    const checkIcon = document.createElement('i');
                    checkIcon.className = 'fa-solid fa-check cs-check';
                    checkIcon.setAttribute('aria-hidden', 'true');

                    btn.appendChild(textSpan);
                    btn.appendChild(checkIcon);

                    if (opt.disabled) {
                        btn.classList.add('is-disabled');
                        btn.disabled = true;
                        btn.setAttribute('aria-disabled', 'true');
                    }

                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (opt.disabled) return;
                        const prevValue = select.value;
                        const prevIndex = select.selectedIndex;

                        if (nativeIndexDesc && nativeIndexDesc.set) {
                            nativeIndexDesc.set.call(select, idx);
                        } else {
                            select.selectedIndex = idx;
                        }
                        if (nativeValueDesc && nativeValueDesc.set) {
                            nativeValueDesc.set.call(select, opt.value);
                        } else {
                            select.value = opt.value;
                        }

                        this.syncFromSelect();
                        closeActiveMenu(true);

                        if (prevValue !== opt.value || prevIndex !== idx) {
                            select.dispatchEvent(new Event('input', { bubbles: true }));
                            select.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    });

                    optionsList.appendChild(btn);
                    this.optionButtons.push(btn);
                });

                this.syncFromSelect();
            },
            syncFromSelect() {
                const selectedOpt = select.options[select.selectedIndex] || select.options[0];
                const text = selectedOpt ? selectedOpt.textContent.trim() : '';
                labelSpan.textContent = text;

                const isPlaceholder = !selectedOpt || (selectedOpt.disabled && selectedOpt.value === '') || selectedOpt.value === '';
                trigger.classList.toggle('is-placeholder', isPlaceholder);
                trigger.classList.toggle('is-error', select.classList.contains('error'));
                trigger.disabled = select.disabled;

                const currentIdx = select.selectedIndex;
                this.optionButtons.forEach((btn, idx) => {
                    const isSelected = idx === currentIdx;
                    btn.classList.toggle('is-selected', isSelected);
                    btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                });
            }
        };

        instances.set(select, inst);
        hookSelectProperties(select);
        inst.rebuildOptions();

        // Trigger interactions
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleMenu(inst);
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!wrapper.classList.contains('is-open')) {
                    openMenu(inst);
                } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    focusNextOption(inst, e.key === 'ArrowDown' ? 1 : -1);
                }
            } else if (e.key === 'Escape') {
                closeActiveMenu(true);
            }
        });

        menu.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeActiveMenu(true);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                focusNextOption(inst, 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                focusNextOption(inst, -1);
            } else if (e.key === 'Home') {
                e.preventDefault();
                focusEdgeOption(inst, true);
            } else if (e.key === 'End') {
                e.preventDefault();
                focusEdgeOption(inst, false);
            } else if (e.key === 'Tab') {
                closeActiveMenu(false);
            } else if (e.key.length === 1 && /\S/.test(e.key)) {
                const char = e.key.toLowerCase();
                const match = inst.optionButtons.find(
                    (b) => !b.disabled && b.textContent.trim().toLowerCase().startsWith(char)
                );
                if (match) match.focus();
            }
        });

        // Native change / validation / form reset sync
        select.addEventListener('change', () => inst.syncFromSelect());
        select.addEventListener('invalid', () => {
            trigger.classList.add('is-error');
            trigger.focus({ preventScroll: false });
        });

        if (select.form && !observedForms.has(select.form)) {
            observedForms.add(select.form);
            select.form.addEventListener('reset', () => {
                requestAnimationFrame(() => window.refreshCustomSelects(select.form));
            });
        }

        // Watch dynamic <option> changes or disabled/error attribute changes
        const selectObserver = new MutationObserver(() => {
            inst.rebuildOptions();
        });
        selectObserver.observe(select, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'disabled', 'selected']
        });
    }

    function focusNextOption(inst, dir) {
        const enabled = inst.optionButtons.filter((b) => !b.disabled);
        if (!enabled.length) return;
        const activeIdx = enabled.indexOf(document.activeElement);
        let nextIdx;
        if (activeIdx === -1) {
            const selectedIdx = enabled.findIndex((b) => b.classList.contains('is-selected'));
            nextIdx = selectedIdx !== -1 ? selectedIdx : (dir > 0 ? 0 : enabled.length - 1);
        } else {
            nextIdx = (activeIdx + dir + enabled.length) % enabled.length;
        }
        enabled[nextIdx].focus();
    }

    function focusEdgeOption(inst, first) {
        const enabled = inst.optionButtons.filter((b) => !b.disabled);
        if (!enabled.length) return;
        (first ? enabled[0] : enabled[enabled.length - 1]).focus();
    }

    function bindGlobalListeners() {
        if (listenersBound) return;
        listenersBound = true;

        document.addEventListener('click', (e) => {
            if (!activeInstance) return;
            if (
                !activeInstance.wrapper.contains(e.target) &&
                !activeInstance.menu.contains(e.target)
            ) {
                closeActiveMenu(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && activeInstance) {
                closeActiveMenu(true);
            }
        });

        window.addEventListener('resize', () => {
            if (activeInstance) positionMenu(activeInstance);
        });

        window.addEventListener(
            'scroll',
            (e) => {
                if (!activeInstance) return;
                // Keep open when scrolling inside the menu itself
                if (activeInstance.menu.contains(e.target)) return;
                positionMenu(activeInstance);
            },
            { passive: true, capture: true }
        );
    }

    function scanAndEnhance(root) {
        const scope = root && root.querySelectorAll ? root : document;
        const selects = scope.querySelectorAll('select:not([data-cs-native])');
        selects.forEach((select) => enhanceSelect(select));
    }

    window.refreshCustomSelects = function (root) {
        if (root instanceof HTMLSelectElement) {
            if (root.dataset.csEnhanced === 'true') {
                const inst = instances.get(root);
                if (inst) inst.rebuildOptions();
            } else {
                enhanceSelect(root);
            }
            return;
        }
        scanAndEnhance(root || document);
        instances.forEach((inst, select) => {
            if (!document.body.contains(select)) {
                inst.menu.remove();
                instances.delete(select);
                return;
            }
            if (!root || (root.contains && root.contains(select))) {
                inst.syncFromSelect();
            }
        });
    };

    function init() {
        bindGlobalListeners();
        scanAndEnhance(document);

        const bodyObserver = new MutationObserver((mutations) => {
            let foundSelect = false;
            for (const m of mutations) {
                for (const node of m.addedNodes) {
                    if (node.nodeType !== 1) continue;
                    if (node.tagName === 'SELECT' || (node.querySelector && node.querySelector('select'))) {
                        foundSelect = true;
                        break;
                    }
                }
                if (foundSelect) break;
            }
            if (foundSelect) scanAndEnhance(document);
        });

        bodyObserver.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
