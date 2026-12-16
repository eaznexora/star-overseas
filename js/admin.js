/**
 * Star Overseas Education Consultants — Executive Admin Dashboard Script
 * Zero native browser popups (custom confirm modal, full lead details modal, toast stack).
 */
(function () {
    'use strict';

    const TOKEN_KEY = 'star_overseas_admin_token';
    const STATUS_OPTIONS = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

    function resolveApiBase() {
        if (typeof window.STAR_API_BASE === 'string' && window.STAR_API_BASE.trim()) {
            return window.STAR_API_BASE.replace(/\/+$/, '');
        }
        const loc = window.location;
        if (loc.protocol === 'file:') return 'http://localhost:5050';
        if (/^(localhost|127\.0\.0\.1)$/i.test(loc.hostname) && loc.port && loc.port !== '5050') {
            return 'http://localhost:5050';
        }
        return '';
    }

    const API_BASE = resolveApiBase();

    const loginGate = document.getElementById('loginGate');
    const dashboardApp = document.getElementById('dashboardApp');
    const loginForm = document.getElementById('adminLoginForm');
    const passwordInput = document.getElementById('adminPasswordInput');
    const loginError = document.getElementById('loginErrorBox');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const refreshBtn = document.getElementById('refreshBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const toastContainer = document.getElementById('toastContainer');

    // KPIs & Analytics
    const kpiTotal = document.getElementById('kpiTotalLeads');
    const kpiToday = document.getElementById('kpiTodayLeads');
    const kpi7Days = document.getElementById('kpi7DaysLeads');
    const kpiConverted = document.getElementById('kpiConvertedLeads');
    const kpiTopDest = document.getElementById('kpiTopDestination');
    const destBreakdownEl = document.getElementById('destBreakdownList');
    const sourceBreakdownEl = document.getElementById('sourceBreakdownList');
    const trendBarsEl = document.getElementById('dailyTrendBars');

    // Filters & Table
    const filterSearch = document.getElementById('filterSearch');
    const filterStatus = document.getElementById('filterStatus');
    const filterDest = document.getElementById('filterDestination');
    const filterFrom = document.getElementById('filterFromDate');
    const filterTo = document.getElementById('filterToDate');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const leadsTableBody = document.getElementById('leadsTableBody');
    const tableCountText = document.getElementById('tableCountText');
    const prevPageBtn = document.getElementById('prevPageBtn');
    const nextPageBtn = document.getElementById('nextPageBtn');

    // Lead Details & Notes Modal
    const detailsModal = document.getElementById('leadDetailsModal');
    const detailsCloseBtn = document.getElementById('detailsCloseBtn');
    const detailsFormType = document.getElementById('detailsFormType');
    const detailsStudentName = document.getElementById('detailsStudentName');
    const detailsCoreGrid = document.getElementById('detailsCoreGrid');
    const detailsMessageBody = document.getElementById('detailsMessageBody');
    const detailsExtraSection = document.getElementById('detailsExtraSection');
    const detailsExtraGrid = document.getElementById('detailsExtraGrid');
    const detailsStatusSelect = document.getElementById('detailsStatusSelect');
    const notesTextarea = document.getElementById('notesTextarea');
    const notesCancelBtn = document.getElementById('notesCancelBtn');
    const notesSaveBtn = document.getElementById('notesSaveBtn');

    // Delete Confirm Modal
    const confirmDeleteModal = document.getElementById('confirmDeleteModal');
    const confirmDeleteTarget = document.getElementById('confirmDeleteTarget');
    const confirmDeleteCancelBtn = document.getElementById('confirmDeleteCancelBtn');
    const confirmDeleteSubmitBtn = document.getElementById('confirmDeleteSubmitBtn');

    let currentPage = 1;
    let totalPages = 1;
    let editingLeadId = null;
    let pendingDeleteId = null;
    let searchDebounceTimer = null;

    // ── Custom Toast Notification System (Zero Native Alert) ─────────────────
    function showToast(message, type = 'info') {
        if (!toastContainer || !message) return;

        const icons = {
            success: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
            error: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>',
            info: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>'
        };

        const toast = document.createElement('div');
        toast.className = `adm-toast adm-toast--${type}`;
        toast.setAttribute('role', 'status');

        const iconWrap = document.createElement('span');
        iconWrap.className = 'adm-toast-icon';
        iconWrap.innerHTML = icons[type] || icons.info;

        const msgSpan = document.createElement('span');
        msgSpan.className = 'adm-toast-msg';
        msgSpan.textContent = message;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'adm-toast-close';
        closeBtn.setAttribute('aria-label', 'Dismiss notification');
        closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

        const removeToast = () => {
            if (toast.parentNode) toast.remove();
        };

        closeBtn.addEventListener('click', removeToast);
        toast.appendChild(iconWrap);
        toast.appendChild(msgSpan);
        toast.appendChild(closeBtn);
        toastContainer.appendChild(toast);

        setTimeout(removeToast, 3800);
    }

    function getToken() {
        return sessionStorage.getItem(TOKEN_KEY) || '';
    }

    function setToken(token) {
        if (token) sessionStorage.setItem(TOKEN_KEY, token);
        else sessionStorage.removeItem(TOKEN_KEY);
    }

    async function apiFetch(endpoint, options = {}) {
        const headers = { ...(options.headers || {}) };
        const token = getToken();
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        if (res.status === 401 && endpoint !== '/api/admin/login') {
            setToken('');
            showLoginView('Your admin session expired. Please sign in again.');
            showToast('Session expired. Please sign in again.', 'error');
            throw new Error('Unauthorized');
        }
        return res;
    }

    function showLoginView(message) {
        closeLeadDetailsModal();
        closeDeleteConfirmModal();
        if (dashboardApp) dashboardApp.hidden = true;
        if (loginGate) loginGate.hidden = false;
        if (loginError) {
            if (message) {
                loginError.textContent = message;
                loginError.hidden = false;
            } else {
                loginError.hidden = true;
            }
        }
        if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
        }
    }

    function showDashboardView() {
        if (loginGate) loginGate.hidden = true;
        if (dashboardApp) dashboardApp.hidden = false;
        loadAllData();
    }

    function buildFilterParams(includePagination = true) {
        const params = new URLSearchParams();
        if (filterSearch && filterSearch.value.trim()) params.set('search', filterSearch.value.trim());
        if (filterStatus && filterStatus.value !== 'All') params.set('status', filterStatus.value);
        if (filterDest && filterDest.value !== 'All') params.set('destination', filterDest.value);
        if (filterFrom && filterFrom.value) params.set('fromDate', filterFrom.value);
        if (filterTo && filterTo.value) params.set('toDate', filterTo.value);
        if (includePagination) {
            params.set('page', String(currentPage));
            params.set('limit', '20');
        }
        return params;
    }

    function renderBreakdownList(container, items, isSource) {
        if (!container) return;
        container.innerHTML = '';

        if (!items || items.length === 0) {
            const p = document.createElement('p');
            p.className = 'kpi-sub';
            p.textContent = 'No lead data recorded yet.';
            container.appendChild(p);
            return;
        }

        const maxCount = Math.max(...items.map((i) => i.count), 1);

        items.slice(0, 6).forEach((item) => {
            const row = document.createElement('div');
            row.className = 'breakdown-row';

            const meta = document.createElement('div');
            meta.className = 'breakdown-meta';

            const nameSpan = document.createElement('span');
            nameSpan.className = 'breakdown-name';
            nameSpan.textContent = item.label;
            nameSpan.title = item.label;

            const countSpan = document.createElement('span');
            countSpan.textContent = String(item.count);

            meta.appendChild(nameSpan);
            meta.appendChild(countSpan);

            const track = document.createElement('div');
            track.className = 'breakdown-track';

            const fill = document.createElement('div');
            fill.className = 'breakdown-fill' + (isSource ? ' source-fill' : '');
            fill.style.width = `${Math.max(8, Math.round((item.count / maxCount) * 100))}%`;

            track.appendChild(fill);
            row.appendChild(meta);
            row.appendChild(track);
            container.appendChild(row);
        });
    }

    function renderTrendBars(trend) {
        if (!trendBarsEl) return;
        trendBarsEl.innerHTML = '';
        if (!trend || trend.length === 0) return;

        const maxCount = Math.max(...trend.map((d) => d.count), 1);

        trend.forEach((day, idx) => {
            const col = document.createElement('div');
            col.className = 'trend-col';
            col.title = `${day.label}: ${day.count} lead${day.count === 1 ? '' : 's'}`;

            const bar = document.createElement('div');
            bar.className = 'trend-bar' + (day.count > 0 ? ' has-data' : '');
            const pct = day.count > 0 ? Math.max(12, Math.round((day.count / maxCount) * 100)) : 5;
            bar.style.height = `${pct}%`;

            const lbl = document.createElement('span');
            lbl.className = 'trend-label';
            lbl.textContent = idx % 3 === 0 || idx === trend.length - 1 ? day.label.split(' ')[0] : '';

            col.appendChild(bar);
            col.appendChild(lbl);
            trendBarsEl.appendChild(col);
        });
    }

    async function loadStats() {
        try {
            const res = await apiFetch('/api/admin/stats');
            if (!res.ok) return;
            const data = await res.json();

            if (kpiTotal) kpiTotal.textContent = String(data.totalLeads ?? 0);
            if (kpiToday) kpiToday.textContent = String(data.todayLeads ?? 0);
            if (kpi7Days) kpi7Days.textContent = String(data.last7DaysLeads ?? 0);
            if (kpiConverted) kpiConverted.textContent = String(data.convertedLeads ?? 0);
            if (kpiTopDest) kpiTopDest.textContent = data.topDestination || '—';

            renderBreakdownList(destBreakdownEl, data.topDestinations, false);
            renderBreakdownList(sourceBreakdownEl, data.topSourcePages, true);
            renderTrendBars(data.dailyTrend);
        } catch (err) {
            if (err.message !== 'Unauthorized') {
                showToast('Unable to refresh dashboard statistics.', 'error');
            }
        }
    }

    function populateDestinationFacet(destinations) {
        if (!filterDest || !Array.isArray(destinations)) return;
        const currentVal = filterDest.value || 'All';
        filterDest.innerHTML = '<option value="All">All Destinations</option>';
        destinations.forEach((d) => {
            const opt = document.createElement('option');
            opt.value = d;
            opt.textContent = d;
            filterDest.appendChild(opt);
        });
        if (destinations.includes(currentVal)) filterDest.value = currentVal;
    }

    function formatIstDate(iso) {
        if (!iso) return '—';
        return new Date(iso).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function createKvBox(label, value) {
        const box = document.createElement('div');
        box.className = 'adm-kv-box';

        const lbl = document.createElement('span');
        lbl.className = 'adm-kv-label';
        lbl.textContent = label;

        const val = document.createElement('div');
        val.className = 'adm-kv-value';
        val.textContent = value || '—';

        box.appendChild(lbl);
        box.appendChild(val);
        return box;
    }

    // ── Custom Lead Details & Notes Modal ────────────────────────────────────
    function openLeadDetailsModal(lead) {
        if (!detailsModal || !lead) return;
        editingLeadId = lead._id;

        if (detailsFormType) detailsFormType.textContent = lead.formType || 'Enquiry Details';
        if (detailsStudentName) detailsStudentName.textContent = lead.fullName || 'Unnamed Lead';

        if (detailsCoreGrid) {
            detailsCoreGrid.innerHTML = '';
            detailsCoreGrid.appendChild(createKvBox('Submitted (IST)', formatIstDate(lead.createdAt)));
            detailsCoreGrid.appendChild(createKvBox('Phone / WhatsApp', lead.phone || '—'));
            detailsCoreGrid.appendChild(createKvBox('Email Address', lead.email || '—'));
            detailsCoreGrid.appendChild(createKvBox('Preferred Destination', lead.destination || 'General Enquiry'));
            detailsCoreGrid.appendChild(createKvBox('Target University', lead.university || '—'));
            detailsCoreGrid.appendChild(createKvBox('Course / Program', lead.course || '—'));
            detailsCoreGrid.appendChild(createKvBox('Source Page', lead.sourcePage || 'Website'));
            detailsCoreGrid.appendChild(createKvBox('Source URL', lead.sourceUrl || '—'));
        }

        if (detailsMessageBody) {
            detailsMessageBody.textContent = lead.message || 'No additional message provided.';
        }

        const extraEntries =
            lead.extraFields && typeof lead.extraFields === 'object'
                ? Object.entries(lead.extraFields).filter(([, v]) => String(v || '').trim() !== '')
                : [];

        if (detailsExtraSection && detailsExtraGrid) {
            detailsExtraGrid.innerHTML = '';
            if (extraEntries.length > 0) {
                extraEntries.forEach(([k, v]) => {
                    detailsExtraGrid.appendChild(createKvBox(k, String(v)));
                });
                detailsExtraSection.hidden = false;
            } else {
                detailsExtraSection.hidden = true;
            }
        }

        if (detailsStatusSelect) {
            detailsStatusSelect.value = lead.status || 'New';
            detailsStatusSelect.setAttribute('data-status', lead.status || 'New');
        }
        if (notesTextarea) {
            notesTextarea.value = lead.notes || '';
        }

        detailsModal.hidden = false;
    }

    function closeLeadDetailsModal() {
        if (detailsModal) detailsModal.hidden = true;
        editingLeadId = null;
    }

    // ── Custom Delete Confirmation Modal (Zero window.confirm) ───────────────
    function openDeleteConfirmModal(lead) {
        if (!confirmDeleteModal || !lead) return;
        pendingDeleteId = lead._id;
        if (confirmDeleteTarget) {
            confirmDeleteTarget.textContent = `${lead.fullName || 'Student'} · ${lead.phone || 'No phone'}`;
        }
        confirmDeleteModal.hidden = false;
        if (confirmDeleteCancelBtn) confirmDeleteCancelBtn.focus();
    }

    function closeDeleteConfirmModal() {
        if (confirmDeleteModal) confirmDeleteModal.hidden = true;
        pendingDeleteId = null;
    }

    function renderLeadsTable(data) {
        if (!leadsTableBody) return;
        leadsTableBody.innerHTML = '';

        const leads = data.leads || [];
        totalPages = data.totalPages || 1;

        if (data.facets && data.facets.destinations) {
            populateDestinationFacet(data.facets.destinations);
        }

        if (tableCountText) {
            const start = data.total === 0 ? 0 : (currentPage - 1) * data.limit + 1;
            const end = Math.min(currentPage * data.limit, data.total);
            tableCountText.textContent = `Showing ${start}–${end} of ${data.total} lead${data.total === 1 ? '' : 's'} (Page ${currentPage} of ${totalPages})`;
        }

        if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
        if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;

        if (leads.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 7;
            td.className = 'empty-table-state';
            td.textContent = 'No leads match the current filters.';
            tr.appendChild(td);
            leadsTableBody.appendChild(tr);
            return;
        }

        leads.forEach((lead) => {
            const tr = document.createElement('tr');

            // 1. Date
            const dateTd = document.createElement('td');
            dateTd.className = 'lead-date-cell';
            dateTd.textContent = formatIstDate(lead.createdAt);

            // 2. Student & Contact
            const studentTd = document.createElement('td');
            const nameBtn = document.createElement('button');
            nameBtn.type = 'button';
            nameBtn.className = 'lead-student-btn';
            nameBtn.title = 'Click to view full captured details';
            const nameDiv = document.createElement('div');
            nameDiv.className = 'lead-student-name';
            nameDiv.textContent = lead.fullName || 'Unnamed';
            nameBtn.appendChild(nameDiv);
            nameBtn.addEventListener('click', () => openLeadDetailsModal(lead));

            const contactRow = document.createElement('div');
            contactRow.className = 'lead-contact-row';

            const cleanDigits = String(lead.phone || '').replace(/\D/g, '');
            const telHref = cleanDigits ? `tel:+${cleanDigits}` : '#';
            const telLink = document.createElement('a');
            telLink.className = 'lead-tel-link';
            telLink.href = telHref;
            telLink.textContent = lead.phone || 'N/A';

            contactRow.appendChild(telLink);

            if (cleanDigits.length >= 7) {
                const waDigits = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
                const waLink = document.createElement('a');
                waLink.className = 'lead-wa-pill';
                waLink.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${lead.fullName || ''}, thank you for contacting Star Overseas Education Consultants regarding ${lead.destination || 'your study abroad enquiry'}.`)}`;
                waLink.target = '_blank';
                waLink.rel = 'noopener noreferrer';
                waLink.textContent = 'WhatsApp';
                contactRow.appendChild(waLink);
            }

            studentTd.appendChild(nameBtn);
            studentTd.appendChild(contactRow);

            if (lead.email) {
                const emailDiv = document.createElement('div');
                emailDiv.className = 'lead-email-sub';
                emailDiv.textContent = lead.email;
                studentTd.appendChild(emailDiv);
            }

            // 3. Destination / University / Course
            const destTd = document.createElement('td');
            const destTitle = document.createElement('div');
            destTitle.className = 'lead-dest-title';
            destTitle.textContent = lead.destination || 'General Enquiry';
            destTd.appendChild(destTitle);

            if (lead.university || lead.course) {
                const subMeta = document.createElement('div');
                subMeta.className = 'lead-sub-meta';
                subMeta.textContent = [lead.university, lead.course].filter(Boolean).join(' · ');
                destTd.appendChild(subMeta);
            }

            // 4. Source Page
            const srcTd = document.createElement('td');
            const srcBadge = document.createElement('span');
            srcBadge.className = 'source-badge';
            srcBadge.textContent = lead.sourcePage || 'Website';
            srcBadge.title = lead.sourcePage || '';
            srcTd.appendChild(srcBadge);
            if (lead.formType) {
                const formDiv = document.createElement('div');
                formDiv.className = 'lead-sub-meta';
                formDiv.textContent = lead.formType;
                srcTd.appendChild(formDiv);
            }

            // 5. Message, Notes & Dynamic Extra Fields Pill
            const msgTd = document.createElement('td');
            const msgDiv = document.createElement('div');
            msgDiv.className = 'lead-msg-preview';
            msgDiv.textContent = lead.message || lead.notes || '—';
            msgDiv.title = lead.message || lead.notes || '';
            msgTd.appendChild(msgDiv);

            const extraCount =
                lead.extraFields && typeof lead.extraFields === 'object'
                    ? Object.keys(lead.extraFields).filter((k) => lead.extraFields[k]).length
                    : 0;
            if (extraCount > 0) {
                const pillBtn = document.createElement('button');
                pillBtn.type = 'button';
                pillBtn.className = 'extra-count-pill';
                pillBtn.textContent = `+${extraCount} captured fields`;
                pillBtn.addEventListener('click', () => openLeadDetailsModal(lead));
                msgTd.appendChild(pillBtn);
            }

            // 6. Status selector
            const statusTd = document.createElement('td');
            const sel = document.createElement('select');
            sel.className = 'status-select';
            sel.setAttribute('aria-label', `Lead status for ${lead.fullName}`);
            sel.setAttribute('data-status', lead.status || 'New');

            STATUS_OPTIONS.forEach((st) => {
                const opt = document.createElement('option');
                opt.value = st;
                opt.textContent = st;
                if (st === lead.status) opt.selected = true;
                sel.appendChild(opt);
            });

            sel.addEventListener('change', async () => {
                const prevStatus = sel.getAttribute('data-status') || 'New';
                const newStatus = sel.value;
                sel.setAttribute('data-status', newStatus);
                try {
                    const res = await apiFetch(`/api/admin/leads/${lead._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: newStatus })
                    });
                    if (res.ok) {
                        lead.status = newStatus;
                        loadStats();
                        showToast(`Updated ${lead.fullName} status to ${newStatus}.`, 'success');
                    } else {
                        sel.value = prevStatus;
                        sel.setAttribute('data-status', prevStatus);
                        showToast('Failed to update lead status.', 'error');
                    }
                } catch (_) {
                    sel.value = prevStatus;
                    sel.setAttribute('data-status', prevStatus);
                }
            });
            statusTd.appendChild(sel);

            // 7. Row Actions (View Details + Delete)
            const actTd = document.createElement('td');
            const actRow = document.createElement('div');
            actRow.className = 'row-actions';

            const viewBtn = document.createElement('button');
            viewBtn.type = 'button';
            viewBtn.className = 'icon-action-btn';
            viewBtn.title = 'View full lead details & counsellor notes';
            viewBtn.setAttribute('aria-label', 'View full lead details');
            viewBtn.innerHTML =
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
            viewBtn.addEventListener('click', () => openLeadDetailsModal(lead));

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'icon-action-btn danger';
            delBtn.title = 'Delete lead';
            delBtn.setAttribute('aria-label', 'Delete lead');
            delBtn.innerHTML =
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
            delBtn.addEventListener('click', () => openDeleteConfirmModal(lead));

            actRow.appendChild(viewBtn);
            actRow.appendChild(delBtn);
            actTd.appendChild(actRow);

            tr.appendChild(dateTd);
            tr.appendChild(studentTd);
            tr.appendChild(destTd);
            tr.appendChild(srcTd);
            tr.appendChild(msgTd);
            tr.appendChild(statusTd);
            tr.appendChild(actTd);
            leadsTableBody.appendChild(tr);
        });
    }

    async function loadLeads() {
        try {
            const params = buildFilterParams(true);
            const res = await apiFetch(`/api/admin/leads?${params.toString()}`);
            if (!res.ok) return;
            const data = await res.json();
            renderLeadsTable(data);
        } catch (err) {
            if (err.message !== 'Unauthorized') {
                showToast('Unable to load leads from server.', 'error');
            }
        }
    }

    function loadAllData() {
        loadStats();
        loadLeads();
    }

    async function handleExportCsv() {
        if (!exportCsvBtn) return;
        const labelSpan = exportCsvBtn.querySelector('span');
        const originalLabel = labelSpan ? labelSpan.textContent : 'Export CSV';
        exportCsvBtn.disabled = true;
        if (labelSpan) labelSpan.textContent = 'Exporting...';
        try {
            const params = buildFilterParams(false);
            const res = await apiFetch(`/api/admin/leads/export.csv?${params.toString()}`);
            if (!res.ok) {
                showToast('CSV export failed. Please check backend connection.', 'error');
                return;
            }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `star-overseas-leads-${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast('CSV report downloaded with all captured fields.', 'success');
        } catch (err) {
            if (err.message !== 'Unauthorized') {
                showToast('Unable to export CSV right now.', 'error');
            }
        } finally {
            exportCsvBtn.disabled = false;
            if (labelSpan) labelSpan.textContent = originalLabel;
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (loginError) loginError.hidden = true;
            const pw = passwordInput ? passwordInput.value : '';
            if (!pw) {
                if (loginError) {
                    loginError.textContent = 'Please enter the admin password.';
                    loginError.hidden = false;
                }
                return;
            }
            if (loginSubmitBtn) loginSubmitBtn.disabled = true;
            try {
                const res = await fetch(`${API_BASE}/api/admin/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: pw })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.token) {
                    if (loginError) {
                        loginError.textContent = data.error || 'Invalid credentials.';
                        loginError.hidden = false;
                    }
                    return;
                }
                setToken(data.token);
                showDashboardView();
                showToast('Signed in to Star Overseas Lead Desk.', 'success');
            } catch (_) {
                if (loginError) {
                    loginError.textContent = 'Cannot reach backend server. Ensure Express server is running on port 5050.';
                    loginError.hidden = false;
                }
            } finally {
                if (loginSubmitBtn) loginSubmitBtn.disabled = false;
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            setToken('');
            showLoginView('');
            showToast('Logged out cleanly.', 'info');
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadAllData();
            showToast('Dashboard refreshed.', 'info');
        });
    }

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', handleExportCsv);
    }

    if (filterSearch) {
        filterSearch.addEventListener('input', () => {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                currentPage = 1;
                loadLeads();
            }, 240);
        });
    }

    [filterStatus, filterDest, filterFrom, filterTo].forEach((el) => {
        if (el) {
            el.addEventListener('change', () => {
                currentPage = 1;
                loadLeads();
            });
        }
    });

    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', () => {
            if (filterSearch) filterSearch.value = '';
            if (filterStatus) filterStatus.value = 'All';
            if (filterDest) filterDest.value = 'All';
            if (filterFrom) filterFrom.value = '';
            if (filterTo) filterTo.value = '';
            currentPage = 1;
            loadLeads();
            showToast('Filters reset.', 'info');
        });
    }

    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                loadLeads();
            }
        });
    }

    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                loadLeads();
            }
        });
    }

    // Lead Details Modal Event Listeners
    if (detailsStatusSelect) {
        detailsStatusSelect.addEventListener('change', () => {
            detailsStatusSelect.setAttribute('data-status', detailsStatusSelect.value);
        });
    }
    if (detailsCloseBtn) detailsCloseBtn.addEventListener('click', closeLeadDetailsModal);
    if (notesCancelBtn) notesCancelBtn.addEventListener('click', closeLeadDetailsModal);
    if (detailsModal) {
        detailsModal.addEventListener('click', (e) => {
            if (e.target === detailsModal) closeLeadDetailsModal();
        });
    }

    if (notesSaveBtn) {
        notesSaveBtn.addEventListener('click', async () => {
            if (!editingLeadId) return;
            notesSaveBtn.disabled = true;
            try {
                const res = await apiFetch(`/api/admin/leads/${editingLeadId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        status: detailsStatusSelect ? detailsStatusSelect.value : undefined,
                        notes: notesTextarea ? notesTextarea.value : ''
                    })
                });
                if (res.ok) {
                    closeLeadDetailsModal();
                    loadAllData();
                    showToast('Lead details & notes saved.', 'success');
                } else {
                    showToast('Could not save lead updates.', 'error');
                }
            } finally {
                notesSaveBtn.disabled = false;
            }
        });
    }

    // Delete Confirm Modal Event Listeners
    if (confirmDeleteCancelBtn) confirmDeleteCancelBtn.addEventListener('click', closeDeleteConfirmModal);
    if (confirmDeleteModal) {
        confirmDeleteModal.addEventListener('click', (e) => {
            if (e.target === confirmDeleteModal) closeDeleteConfirmModal();
        });
    }
    if (confirmDeleteSubmitBtn) {
        confirmDeleteSubmitBtn.addEventListener('click', async () => {
            if (!pendingDeleteId) return;
            confirmDeleteSubmitBtn.disabled = true;
            try {
                const res = await apiFetch(`/api/admin/leads/${pendingDeleteId}`, { method: 'DELETE' });
                if (res.ok) {
                    closeDeleteConfirmModal();
                    loadAllData();
                    showToast('Lead deleted permanently.', 'success');
                } else {
                    showToast('Failed to delete lead.', 'error');
                }
            } finally {
                confirmDeleteSubmitBtn.disabled = false;
            }
        });
    }

    // Escape key closes open Admin Modals cleanly
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (confirmDeleteModal && !confirmDeleteModal.hidden) {
            closeDeleteConfirmModal();
        } else if (detailsModal && !detailsModal.hidden) {
            closeLeadDetailsModal();
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        if (getToken()) {
            showDashboardView();
        } else {
            showLoginView('');
        }
    });
})();
