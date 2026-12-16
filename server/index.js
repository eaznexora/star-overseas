const crypto = require('crypto');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Lead = require('./models/Lead');
const { LEAD_STATUSES } = Lead;

const app = express();
const PORT = Number(process.env.PORT) || 5050;
const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TOKEN_SECRET =
    process.env.ADMIN_TOKEN_SECRET ||
    crypto.createHash('sha256').update(`star-overseas:${ADMIN_PASSWORD}`).digest('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

app.set('trust proxy', 1);

app.use(
    helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow same-origin requests, server-side probes, local file:// (origin "null"), or configured origins
            if (!origin || origin === 'null' || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        },
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    })
);

app.use(express.json({ limit: '100kb' }));

// Rate limiters
const publicLeadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many submissions from this IP. Please try again shortly.' }
});

const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' }
});

// ── Auth Helpers ─────────────────────────────────────────────────────────────
function sha256(str) {
    return crypto.createHash('sha256').update(String(str || '')).digest();
}

function timingSafeStringMatch(a, b) {
    if (!a || !b) return false;
    return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function signAdminToken() {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const now = Date.now();
    const payload = Buffer.from(
        JSON.stringify({
            role: 'admin',
            iat: now,
            exp: now + TOKEN_TTL_MS
        })
    ).toString('base64url');
    const body = `${header}.${payload}`;
    const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
    return `${body}.${sig}`;
}

function verifyAdminToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const body = `${header}.${payload}`;
    const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }

    try {
        const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (!decoded || decoded.role !== 'admin' || !decoded.exp || decoded.exp < Date.now()) {
            return null;
        }
        return decoded;
    } catch (_) {
        return null;
    }
}

function extractToken(req) {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    if (typeof req.query.token === 'string' && req.query.token.trim()) {
        return req.query.token.trim();
    }
    return '';
}

function requireAdmin(req, res, next) {
    const token = extractToken(req);
    const session = verifyAdminToken(token);
    if (!session) {
        return res.status(401).json({ error: 'Unauthorized: valid admin session required.' });
    }
    req.adminSession = session;
    next();
}

function ensureDbConnected(res) {
    if (mongoose.connection.readyState !== 1) {
        res.status(503).json({ error: 'Database connection is not ready yet. Please retry shortly.' });
        return false;
    }
    return true;
}

// ── Filter Builder for Leads Queries & CSV Export ───────────────────────────
function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildLeadFilter(query) {
    const filter = {};
    const { search, status, destination, sourcePage, fromDate, toDate } = query || {};

    if (status && status !== 'All' && LEAD_STATUSES.includes(status)) {
        filter.status = status;
    }

    if (destination && destination !== 'All') {
        filter.destination = new RegExp(`^${escapeRegex(destination)}$`, 'i');
    }

    if (sourcePage && sourcePage !== 'All') {
        filter.sourcePage = new RegExp(escapeRegex(sourcePage), 'i');
    }

    if (fromDate || toDate) {
        filter.createdAt = {};
        if (fromDate) {
            const start = new Date(`${fromDate}T00:00:00.000Z`);
            if (!Number.isNaN(start.getTime())) filter.createdAt.$gte = start;
        }
        if (toDate) {
            const end = new Date(`${toDate}T23:59:59.999Z`);
            if (!Number.isNaN(end.getTime())) filter.createdAt.$lte = end;
        }
        if (Object.keys(filter.createdAt).length === 0) delete filter.createdAt;
    }

    if (search && String(search).trim()) {
        const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
        filter.$or = [
            { fullName: rx },
            { phone: rx },
            { email: rx },
            { destination: rx },
            { university: rx },
            { course: rx },
            { sourcePage: rx },
            { message: rx },
            { notes: rx }
        ];
    }

    return filter;
}

// CSV Helpers (RFC 4180 + Excel BOM + Phone Scientific Notation Protection)
function csvEscapeText(val) {
    let str = String(val === undefined || val === null ? '' : val).replace(/\r\n|\r|\n/g, ' ');
    if (/^[=+\-@]/.test(str)) {
        str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
}

function csvExcelPhone(val) {
    const str = String(val === undefined || val === null ? '' : val).replace(/"/g, '').trim();
    if (!str) return '""';
    return `"=""${str}"""`;
}

// ── Public Routes ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({
        ok: true,
        service: 'star-overseas-leads-api',
        dbConnected: mongoose.connection.readyState === 1
    });
});

function sanitizeExtraFields(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    let count = 0;
    for (const [k, v] of Object.entries(raw)) {
        if (count >= 40) break;
        const cleanKey = String(k || '').trim().slice(0, 80);
        const cleanVal = Array.isArray(v)
            ? v.map((x) => String(x || '').trim()).filter(Boolean).join(', ').slice(0, 400)
            : String(v === undefined || v === null ? '' : v).trim().slice(0, 400);
        if (cleanKey && cleanVal) {
            out[cleanKey] = cleanVal;
            count++;
        }
    }
    return out;
}

app.post('/api/leads', publicLeadLimiter, async (req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const body = req.body || {};
        const fullName = String(body.fullName || '').trim();
        const phone = String(body.phone || '').trim();
        const digitsOnly = phone.replace(/\D/g, '');

        if (fullName.length < 2) {
            return res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
        }
        if (digitsOnly.length < 7) {
            return res.status(400).json({ error: 'Please provide a valid phone number.' });
        }

        const extraFields = sanitizeExtraFields(body.extraFields);

        const lead = await Lead.create({
            fullName,
            phone,
            email: String(body.email || '').trim().slice(0, 160),
            destination: String(body.destination || 'General Enquiry').trim().slice(0, 160) || 'General Enquiry',
            university: String(body.university || '').trim().slice(0, 200),
            course: String(body.course || '').trim().slice(0, 200),
            message: String(body.message || '').trim().slice(0, 1500),
            sourcePage: String(body.sourcePage || 'Website').trim().slice(0, 240) || 'Website',
            sourceUrl: String(body.sourceUrl || '').trim().slice(0, 500),
            formType: String(body.formType || 'Counselling Form').trim().slice(0, 100) || 'Counselling Form',
            extraFields,
            status: 'New'
        });

        return res.status(201).json({
            ok: true,
            id: lead._id,
            message: 'Lead saved successfully.',
            createdAt: lead.createdAt
        });
    } catch (err) {
        console.error('[POST /api/leads] Error:', err.message);
        return res.status(500).json({ error: 'Unable to save lead right now.' });
    }
});

// ── Admin Auth Route ─────────────────────────────────────────────────────────
app.post('/api/admin/login', adminLoginLimiter, (req, res) => {
    const { password } = req.body || {};
    if (!ADMIN_PASSWORD) {
        return res.status(500).json({ error: 'Admin password is not configured on the server.' });
    }
    if (!timingSafeStringMatch(String(password || ''), ADMIN_PASSWORD)) {
        return res.status(401).json({ error: 'Incorrect admin password.' });
    }
    const token = signAdminToken();
    return res.json({
        ok: true,
        token,
        expiresInSeconds: Math.floor(TOKEN_TTL_MS / 1000)
    });
});

// ── Protected Admin Routes ───────────────────────────────────────────────────
app.get('/api/admin/stats', requireAdmin, async (_req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const start7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const start30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const start14Days = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13);

        const [
            totalLeads,
            todayLeads,
            last7DaysLeads,
            last30DaysLeads,
            statusAgg,
            destinationAgg,
            sourceAgg,
            trendAgg
        ] = await Promise.all([
            Lead.countDocuments(),
            Lead.countDocuments({ createdAt: { $gte: startOfToday } }),
            Lead.countDocuments({ createdAt: { $gte: start7Days } }),
            Lead.countDocuments({ createdAt: { $gte: start30Days } }),
            Lead.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
            Lead.aggregate([
                {
                    $group: {
                        _id: { $ifNull: ['$destination', 'General Enquiry'] },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 8 }
            ]),
            Lead.aggregate([
                {
                    $group: {
                        _id: { $ifNull: ['$sourcePage', 'Unknown'] },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 8 }
            ]),
            Lead.aggregate([
                { $match: { createdAt: { $gte: start14Days } } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        const byStatus = {};
        LEAD_STATUSES.forEach((s) => {
            byStatus[s] = 0;
        });
        statusAgg.forEach((row) => {
            if (row._id) byStatus[row._id] = row.count;
        });

        const trendMap = new Map(trendAgg.map((r) => [r._id, r.count]));
        const dailyTrend = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            dailyTrend.push({
                date: iso,
                label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                count: trendMap.get(iso) || 0
            });
        }

        const topDestinations = destinationAgg.map((d) => ({
            label: d._id || 'General Enquiry',
            count: d.count
        }));

        const topSourcePages = sourceAgg.map((s) => ({
            label: s._id || 'Website',
            count: s.count
        }));

        return res.json({
            totalLeads,
            todayLeads,
            last7DaysLeads,
            last30DaysLeads,
            convertedLeads: byStatus.Converted || 0,
            topDestination: topDestinations[0] ? topDestinations[0].label : '—',
            byStatus,
            topDestinations,
            topSourcePages,
            dailyTrend
        });
    } catch (err) {
        console.error('[GET /api/admin/stats] Error:', err.message);
        return res.status(500).json({ error: 'Unable to compute lead statistics.' });
    }
});

app.get('/api/admin/leads', requireAdmin, async (req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const filter = buildLeadFilter(req.query);
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
        const skip = (page - 1) * limit;

        const [leads, total, destinations, sourcePages] = await Promise.all([
            Lead.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
            Lead.countDocuments(filter),
            Lead.distinct('destination'),
            Lead.distinct('sourcePage')
        ]);

        return res.json({
            leads,
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
            facets: {
                destinations: destinations.filter(Boolean).sort(),
                sourcePages: sourcePages.filter(Boolean).sort()
            }
        });
    } catch (err) {
        console.error('[GET /api/admin/leads] Error:', err.message);
        return res.status(500).json({ error: 'Unable to load leads.' });
    }
});

app.patch('/api/admin/leads/:id', requireAdmin, async (req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid lead ID.' });
        }

        const updates = {};
        if (typeof req.body.status === 'string') {
            if (!LEAD_STATUSES.includes(req.body.status)) {
                return res.status(400).json({ error: 'Invalid status value.' });
            }
            updates.status = req.body.status;
        }
        if (typeof req.body.notes === 'string') {
            updates.notes = req.body.notes.trim().slice(0, 2000);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No valid update fields supplied.' });
        }

        const updated = await Lead.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
        if (!updated) {
            return res.status(404).json({ error: 'Lead not found.' });
        }
        return res.json({ ok: true, lead: updated });
    } catch (err) {
        console.error('[PATCH /api/admin/leads/:id] Error:', err.message);
        return res.status(500).json({ error: 'Unable to update lead.' });
    }
});

app.delete('/api/admin/leads/:id', requireAdmin, async (req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid lead ID.' });
        }
        const deleted = await Lead.findByIdAndDelete(id).lean();
        if (!deleted) {
            return res.status(404).json({ error: 'Lead not found.' });
        }
        return res.json({ ok: true, id });
    } catch (err) {
        console.error('[DELETE /api/admin/leads/:id] Error:', err.message);
        return res.status(500).json({ error: 'Unable to delete lead.' });
    }
});

app.get('/api/admin/leads/export.csv', requireAdmin, async (req, res) => {
    if (!ensureDbConnected(res)) return;

    try {
        const filter = buildLeadFilter(req.query);
        const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();

        const extraKeySet = new Set();
        for (const lead of leads) {
            if (lead.extraFields && typeof lead.extraFields === 'object') {
                Object.keys(lead.extraFields).forEach((k) => {
                    if (k) extraKeySet.add(k);
                });
            }
        }
        const extraKeys = Array.from(extraKeySet).sort((a, b) => a.localeCompare(b));

        const headers = [
            'Date (IST)',
            'Full Name',
            'Phone Number',
            'Email',
            'Destination',
            'University',
            'Course',
            'Source Page',
            'Source URL',
            'Form Type',
            'Status',
            'Message',
            'Counsellor Notes',
            ...extraKeys
        ];

        const rows = [headers.map(csvEscapeText).join(',')];

        for (const lead of leads) {
            const istDate = lead.createdAt
                ? new Date(lead.createdAt).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      year: 'numeric',
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit'
                  })
                : '';

            const ef = lead.extraFields && typeof lead.extraFields === 'object' ? lead.extraFields : {};
            const extraCells = extraKeys.map((k) => csvEscapeText(ef[k] || ''));

            rows.push(
                [
                    csvEscapeText(istDate),
                    csvEscapeText(lead.fullName),
                    csvExcelPhone(lead.phone),
                    csvEscapeText(lead.email),
                    csvEscapeText(lead.destination),
                    csvEscapeText(lead.university),
                    csvEscapeText(lead.course),
                    csvEscapeText(lead.sourcePage),
                    csvEscapeText(lead.sourceUrl),
                    csvEscapeText(lead.formType),
                    csvEscapeText(lead.status),
                    csvEscapeText(lead.message),
                    csvEscapeText(lead.notes),
                    ...extraCells
                ].join(',')
            );
        }

        const stamp = new Date().toISOString().slice(0, 10);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="star-overseas-leads-${stamp}.csv"`);
        res.send('\uFEFF' + rows.join('\r\n'));
    } catch (err) {
        console.error('[GET /api/admin/leads/export.csv] Error:', err.message);
        return res.status(500).json({ error: 'Unable to export CSV.' });
    }
});

// ── Static Hosting & Clean URL Fallbacks (Optional Local/Unified Hosting) ────
const siteRoot = path.resolve(__dirname, '..');
app.get('/admin', (_req, res) => {
    res.sendFile(path.join(siteRoot, 'admin.html'));
});
app.use(express.static(siteRoot, { extensions: ['html'] }));

// ── Connect MongoDB Atlas & Start Express ────────────────────────────────────
async function start() {
    if (!MONGODB_URI) {
        console.error('[Server] Missing MONGODB_URI in server/.env');
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });
        console.log('[MongoDB Atlas] Connected to star_overseas_db');
    } catch (err) {
        console.error('[MongoDB Atlas] Initial connection failed:', err.message);
    }

    app.listen(PORT, () => {
        console.log(`[Star Overseas API] Listening on http://localhost:${PORT}`);
    });
}

start();
