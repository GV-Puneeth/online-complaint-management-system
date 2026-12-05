/**
 * ComplaintHut - Complaint Management System Frontend Logic
 */

const API_BASE = '/api';

// Current active session state
let currentUser = null;
let allAdminComplaints = [];
let currentAdminTab = 'ACTIVE'; // 'ACTIVE' or 'CLOSED'

// DOM Element references - Sidebar & Single Unified Profile
const appSidebar = document.getElementById('appSidebar');
const residentNavSection = document.getElementById('residentNavSection');
const adminNavSection = document.getElementById('adminNavSection');
const sideUserName = document.getElementById('sideUserName');
const sideUserRoom = document.getElementById('sideUserRoom');
const sideUserRole = document.getElementById('sideUserRole');
const sideUserAvatar = document.getElementById('sideUserAvatar');
const sideActiveBadge = document.getElementById('sideActiveBadge');
const sideClosedBadge = document.getElementById('sideClosedBadge');
const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const pageContextLabel = document.getElementById('pageContextLabel');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleIcon = document.getElementById('themeToggleIcon');
const themeToggleLabel = document.getElementById('themeToggleLabel');

// Sidebar menu buttons (The ONLY navigation controls)
const resMenuSubmit = document.getElementById('resMenuSubmit');
const resMenuHistory = document.getElementById('resMenuHistory');
const adminMenuOverview = document.getElementById('adminMenuOverview');
const adminMenuLive = document.getElementById('adminMenuLive');
const adminMenuHistory = document.getElementById('adminMenuHistory');

// Resident View Sub-panels
const sectionSubmitComplaint = document.getElementById('sectionSubmitComplaint');
const sectionComplaintHistory = document.getElementById('sectionComplaintHistory');

// Views
const authView = document.getElementById('authView');
const userDashboardView = document.getElementById('userDashboardView');
const adminDashboardView = document.getElementById('adminDashboardView');

// Admin Header & Stats Bar
const adminHeaderTitle = document.getElementById('adminHeaderTitle');
const adminHeaderSubtitle = document.getElementById('adminHeaderSubtitle');
const adminStatsBar = document.getElementById('adminStatsBar');

// Auth Tabs and Forms
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const demoAdminBtn = document.getElementById('demoAdminBtn');
const demoUserBtn = document.getElementById('demoUserBtn');

// User Dashboard Elements
const newComplaintForm = document.getElementById('newComplaintForm');
const userComplaintList = document.getElementById('userComplaintList');
const userStatusFilter = document.getElementById('userStatusFilter');
const refreshUserComplaintsBtn = document.getElementById('refreshUserComplaintsBtn');

// Admin Dashboard Elements
const statTotal = document.getElementById('statTotal');
const statOpen = document.getElementById('statOpen');
const statInProgress = document.getElementById('statInProgress');
const statResolved = document.getElementById('statResolved');
const statClosed = document.getElementById('statClosed');
const adminStatusFilter = document.getElementById('adminStatusFilter');
const adminCategoryFilter = document.getElementById('adminCategoryFilter');
const adminSearchInput = document.getElementById('adminSearchInput');
const adminRefreshBtn = document.getElementById('adminRefreshBtn');
const adminComplaintsTableBody = document.getElementById('adminComplaintsTableBody');

// Modal Elements
const triageModal = document.getElementById('triageModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const triageForm = document.getElementById('triageForm');
const quickResolveBtn = document.getElementById('quickResolveBtn');
const quickCloseBtn = document.getElementById('quickCloseBtn');
const triageComplaintId = document.getElementById('triageComplaintId');
const modalTitle = document.getElementById('modalTitle');
const modalComplaintTitle = document.getElementById('modalComplaintTitle');
const modalComplaintDesc = document.getElementById('modalComplaintDesc');
const triageCategory = document.getElementById('triageCategory');
const triagePriority = document.getElementById('triagePriority');
const triageStatus = document.getElementById('triageStatus');
const triageRemarks = document.getElementById('triageRemarks');

// Success & PDF Modal Elements
const registrationSuccessModal = document.getElementById('registrationSuccessModal');
const closeSuccessModalBtn = document.getElementById('closeSuccessModalBtn');
const successTicketId = document.getElementById('successTicketId');
const successTicketTitle = document.getElementById('successTicketTitle');
const successTicketDate = document.getElementById('successTicketDate');
const successDownloadPdfBtn = document.getElementById('successDownloadPdfBtn');
const successViewHistoryBtn = document.getElementById('successViewHistoryBtn');

let lastRegisteredComplaint = null;
let currentModalComplaint = null;
let userComplaintsCache = [];

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupEventListeners();
    checkExistingSession();
    updateLiveFilingDate();
});

function initTheme() {
    let saved = 'light';
    try {
        saved = localStorage.getItem('complainthut_theme') || 'light';
    } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
        localStorage.setItem('complainthut_theme', theme);
    } catch (e) {}
    if (themeToggleIcon && themeToggleLabel && themeToggleBtn) {
        if (theme === 'dark') {
            themeToggleIcon.textContent = '☀️';
            themeToggleLabel.textContent = 'Light Mode';
            themeToggleBtn.setAttribute('aria-pressed', 'true');
        } else {
            themeToggleIcon.textContent = '🌙';
            themeToggleLabel.textContent = 'Dark Mode';
            themeToggleBtn.setAttribute('aria-pressed', 'false');
        }
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
}

function setupEventListeners() {
    // Auth Tab switching
    tabLogin.addEventListener('click', () => switchAuthTab('login'));
    tabRegister.addEventListener('click', () => switchAuthTab('register'));

    // Demo Account buttons
    demoAdminBtn.addEventListener('click', () => {
        document.getElementById('loginEmail').value = 'admin@campus.edu';
        document.getElementById('loginPassword').value = 'admin123';
        switchAuthTab('login');
        showToast('Demo Admin credentials populated. Click Sign In.');
    });

    demoUserBtn.addEventListener('click', () => {
        document.getElementById('loginEmail').value = 'alex@campus.edu';
        document.getElementById('loginPassword').value = 'student123';
        switchAuthTab('login');
        showToast('Demo Resident credentials populated. Click Sign In.');
    });

    // Form Submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);

    // Single Unified Logout Button (in Left Sidebar)
    if (sidebarLogoutBtn) sidebarLogoutBtn.addEventListener('click', handleLogout);

    // Light / Dark Mode Toggle
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

    // Sidebar Mobile Toggle
    if (sidebarToggleBtn) {
        sidebarToggleBtn.addEventListener('click', () => {
            appSidebar.classList.toggle('open');
        });
    }

    // Sidebar Resident Menu Navigation (Switching Subviews)
    if (resMenuSubmit) {
        resMenuSubmit.addEventListener('click', () => {
            setActiveSidebarItem(resMenuSubmit);
            sectionSubmitComplaint.classList.remove('hidden');
            sectionComplaintHistory.classList.add('hidden');
            if (pageContextLabel) pageContextLabel.textContent = 'Lodge New Maintenance Request';
        });
    }
    if (resMenuHistory) {
        resMenuHistory.addEventListener('click', () => {
            setActiveSidebarItem(resMenuHistory);
            sectionComplaintHistory.classList.remove('hidden');
            sectionSubmitComplaint.classList.add('hidden');
            if (pageContextLabel) pageContextLabel.textContent = 'Resident Grievance History';
            loadUserComplaints();
        });
    }

    // Sidebar Admin Menu Navigation (The ONLY place for switching Admin views)
    if (adminMenuOverview) {
        adminMenuOverview.addEventListener('click', () => {
            setActiveSidebarItem(adminMenuOverview);
            currentAdminTab = 'ACTIVE';
            if (adminStatsBar) adminStatsBar.classList.remove('hidden');
            if (adminHeaderTitle) adminHeaderTitle.textContent = 'Estate Administration Overview';
            if (adminHeaderSubtitle) adminHeaderSubtitle.textContent = 'Triage resident grievances, assign priorities, and log resolution remarks.';
            if (pageContextLabel) pageContextLabel.textContent = 'Overview & Metrics';
            filterAdminTable();
        });
    }
    if (adminMenuLive) {
        adminMenuLive.addEventListener('click', () => {
            setActiveSidebarItem(adminMenuLive);
            currentAdminTab = 'ACTIVE';
            if (adminStatsBar) adminStatsBar.classList.add('hidden');
            if (adminHeaderTitle) adminHeaderTitle.textContent = 'Active Resident Grievances';
            if (adminHeaderSubtitle) adminHeaderSubtitle.textContent = 'Live grievances currently requiring staff dispatch or active repair.';
            if (pageContextLabel) pageContextLabel.textContent = 'Active Grievances';
            filterAdminTable();
        });
    }
    if (adminMenuHistory) {
        adminMenuHistory.addEventListener('click', () => {
            setActiveSidebarItem(adminMenuHistory);
            currentAdminTab = 'CLOSED';
            if (adminStatsBar) adminStatsBar.classList.add('hidden');
            if (adminHeaderTitle) adminHeaderTitle.textContent = 'Closed Cases History Archive';
            if (adminHeaderSubtitle) adminHeaderSubtitle.textContent = 'Historical records of fully resolved and verified maintenance cases.';
            if (pageContextLabel) pageContextLabel.textContent = 'Closed Cases History';
            filterAdminTable();
        });
    }

    // Complaint Actions
    newComplaintForm.addEventListener('submit', handleCreateComplaint);
    userStatusFilter.addEventListener('change', loadUserComplaints);
    refreshUserComplaintsBtn.addEventListener('click', loadUserComplaints);

    // Admin Filters & Actions
    adminStatusFilter.addEventListener('change', filterAdminTable);
    adminCategoryFilter.addEventListener('change', filterAdminTable);
    adminSearchInput.addEventListener('input', filterAdminTable);
    adminRefreshBtn.addEventListener('click', loadAdminDashboardData);

    // Modal Events
    closeModalBtn.addEventListener('click', hideTriageModal);
    cancelModalBtn.addEventListener('click', hideTriageModal);
    triageForm.addEventListener('submit', handleSaveTriage);
    quickResolveBtn.addEventListener('click', handleQuickResolve);
    if (quickCloseBtn) quickCloseBtn.addEventListener('click', handleQuickClose);

    // Registration Success & PDF Modal Events
    if (closeSuccessModalBtn) {
        closeSuccessModalBtn.addEventListener('click', () => {
            registrationSuccessModal.classList.add('hidden');
            switchToHistoryView();
        });
    }
    if (successViewHistoryBtn) {
        successViewHistoryBtn.addEventListener('click', () => {
            registrationSuccessModal.classList.add('hidden');
            switchToHistoryView();
        });
    }
    if (successDownloadPdfBtn) {
        successDownloadPdfBtn.addEventListener('click', () => {
            if (lastRegisteredComplaint) {
                downloadComplaintPdfObject(lastRegisteredComplaint);
            }
        });
    }
}

function switchToHistoryView() {
    setActiveSidebarItem(resMenuHistory);
    sectionSubmitComplaint.classList.add('hidden');
    sectionComplaintHistory.classList.remove('hidden');
    if (pageContextLabel) pageContextLabel.textContent = 'Resident Grievance History';
    loadUserComplaints();
}

function setActiveSidebarItem(activeBtn) {
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
        btn.classList.remove('active');
    });
    if (activeBtn) activeBtn.classList.add('active');
}

function switchAuthTab(tab) {
    if (tab === 'login') {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    }
}

// Session Check from localStorage
function checkExistingSession() {
    const stored = localStorage.getItem('civicpulse_user');
    if (stored) {
        try {
            currentUser = JSON.parse(stored);
            renderAuthenticatedView();
        } catch (e) {
            localStorage.removeItem('civicpulse_user');
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Login failed');
        }

        currentUser = data;
        localStorage.setItem('civicpulse_user', JSON.stringify(data));
        showToast(`Welcome back, ${data.fullName}!`);
        renderAuthenticatedView();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById('regFullName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const roomOrFlatNumber = document.getElementById('regRoom').value.trim();

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password, roomOrFlatNumber })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        currentUser = data;
        localStorage.setItem('civicpulse_user', JSON.stringify(data));
        showToast('Account registered successfully!');
        renderAuthenticatedView();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('civicpulse_user');

    if (appSidebar) appSidebar.classList.add('hidden');
    userDashboardView.classList.add('hidden');
    adminDashboardView.classList.add('hidden');
    authView.classList.remove('hidden');

    if (pageContextLabel) pageContextLabel.textContent = 'Facility & Grievance Desk';
    loginForm.reset();
    registerForm.reset();
    showToast('Signed out cleanly.');
}

function renderAuthenticatedView() {
    if (!currentUser) return;

    authView.classList.add('hidden');
    if (appSidebar) appSidebar.classList.remove('hidden');

    // Update ONLY ONE Single User Profile & Badge (in Left Sidebar)
    if (sideUserName) sideUserName.textContent = currentUser.fullName;
    if (sideUserRoom) sideUserRoom.textContent = currentUser.roomOrFlatNumber;
    if (sideUserRole) sideUserRole.textContent = currentUser.role;
    if (sideUserAvatar) {
        sideUserAvatar.textContent = currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U';
    }

    if (currentUser.role === 'ADMIN') {
        userDashboardView.classList.add('hidden');
        adminDashboardView.classList.remove('hidden');
        if (adminNavSection) adminNavSection.classList.remove('hidden');
        if (residentNavSection) residentNavSection.classList.add('hidden');
        setActiveSidebarItem(adminMenuOverview);
        if (pageContextLabel) pageContextLabel.textContent = 'Estate Administration Overview';
        loadAdminDashboardData();
    } else {
        adminDashboardView.classList.add('hidden');
        userDashboardView.classList.remove('hidden');
        if (residentNavSection) residentNavSection.classList.remove('hidden');
        if (adminNavSection) adminNavSection.classList.add('hidden');
        // Default resident to Lodge Complaint subview
        setActiveSidebarItem(resMenuSubmit);
        sectionSubmitComplaint.classList.remove('hidden');
        sectionComplaintHistory.classList.add('hidden');
        if (pageContextLabel) pageContextLabel.textContent = 'Lodge New Maintenance Request';
        loadUserComplaints();
    }
}

// ================= USER MODULE =================
async function handleCreateComplaint(e) {
    e.preventDefault();
    const title = document.getElementById('complaintTitle').value.trim();
    const category = document.getElementById('complaintCategory').value;
    const priority = document.getElementById('complaintPriority').value;
    const description = document.getElementById('complaintDescription').value.trim();

    try {
        const res = await fetch(`${API_BASE}/complaints`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                description,
                category,
                priority,
                userId: currentUser.id
            })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Failed to submit complaint');
        }

        lastRegisteredComplaint = data;
        newComplaintForm.reset();
        document.getElementById('complaintPriority').value = 'MEDIUM';

        // Show official registration success modal with PDF download option
        if (registrationSuccessModal) {
            successTicketId.textContent = `#${data.id}`;
            successTicketTitle.textContent = data.title;
            successTicketDate.textContent = formatDate(data.createdAt);
            registrationSuccessModal.classList.remove('hidden');
        } else {
            showToast('Complaint request submitted successfully!');
            switchToHistoryView();
        }
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function loadUserComplaints() {
    if (!currentUser) return;
    try {
        const res = await fetch(`${API_BASE}/complaints/user/${currentUser.id}`);
        const complaints = await res.json();

        if (!res.ok) {
            throw new Error('Failed to load complaints');
        }

        userComplaintsCache = complaints;
        renderUserComplaintCards(complaints);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function renderUserComplaintCards(complaints) {
    const filter = userStatusFilter.value;
    const filtered = filter === 'ALL' ? complaints : complaints.filter(c => c.status === filter);

    if (filtered.length === 0) {
        userComplaintList.innerHTML = `
            <div style="text-align: center; padding: 2.5rem; color: var(--text-muted); font-size: 0.9rem;">
                No complaints matching the selected filter.
            </div>
        `;
        return;
    }

    userComplaintList.innerHTML = filtered.map(c => `
        <div class="complaint-item-card">
            <div class="complaint-item-header">
                <h4>#${c.id} - ${escapeHtml(c.title)}</h4>
                <div class="badges-row">
                    <span class="badge badge-category">${formatCategory(c.category)}</span>
                    <span class="badge badge-priority-${c.priority}">${c.priority}</span>
                    <span class="badge badge-status-${c.status}">${formatStatus(c.status)}</span>
                </div>
            </div>
            <p class="complaint-item-desc">${escapeHtml(c.description)}</p>
            ${c.adminRemarks ? `
                <div class="admin-remarks-box">
                    <strong>Admin Note:</strong> ${escapeHtml(c.adminRemarks)}
                </div>
            ` : ''}
            <div class="complaint-dates-timeline">
                <div class="date-pill date-raised" title="Date of complaint registration">
                    <span class="date-pill-icon">📅</span>
                    <span class="date-pill-text"><strong>Raised:</strong> ${formatDate(c.createdAt)}</span>
                </div>
                <div class="date-pill date-updated" title="Last update timestamp">
                    <span class="date-pill-icon">🔄</span>
                    <span class="date-pill-text"><strong>Updated:</strong> ${formatDate(c.updatedAt)}</span>
                </div>
                ${c.resolvedAt ? `
                    <div class="date-pill date-solved" title="Date problem was marked resolved">
                        <span class="date-pill-icon">✅</span>
                        <span class="date-pill-text"><strong>Solved:</strong> ${formatDate(c.resolvedAt)}</span>
                    </div>
                ` : ''}
                ${c.closedAt ? `
                    <div class="date-pill date-closed" title="Date complaint was archived/closed">
                        <span class="date-pill-icon">🔒</span>
                        <span class="date-pill-text"><strong>Closed:</strong> ${formatDate(c.closedAt)}</span>
                    </div>
                ` : ''}
            </div>
            <div class="complaint-meta-footer" style="margin-top: 0.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                    <span>Unit / Room: <strong>${escapeHtml(c.roomOrFlatNumber || currentUser.roomOrFlatNumber)}</strong></span>
                    <span style="margin-left: 0.75rem;">Tracking ID: <strong>#${c.id}</strong></span>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="downloadComplaintPdf(${c.id})">
                    📥 Download PDF
                </button>
            </div>
        </div>
    `).join('');
}

// ================= ADMIN MODULE =================
async function loadAdminDashboardData() {
    try {
        // Load stats
        const statsRes = await fetch(`${API_BASE}/complaints/stats`);
        if (statsRes.ok) {
            const stats = await statsRes.json();
            statTotal.textContent = stats.total;
            statOpen.textContent = stats.open;
            statInProgress.textContent = stats.inProgress;
            statResolved.textContent = stats.resolved;
            if (statClosed) statClosed.textContent = stats.closed;
        }

        // Load all complaints
        const res = await fetch(`${API_BASE}/complaints`);
        if (!res.ok) throw new Error('Failed to fetch complaints list');
        allAdminComplaints = await res.json();

        // Update Left Sidebar Badges
        const activeCount = allAdminComplaints.filter(c => c.status !== 'CLOSED').length;
        const closedCount = allAdminComplaints.filter(c => c.status === 'CLOSED').length;
        if (sideActiveBadge) sideActiveBadge.textContent = activeCount;
        if (sideClosedBadge) sideClosedBadge.textContent = closedCount;

        filterAdminTable();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function filterAdminTable() {
    const statusVal = adminStatusFilter.value;
    const catVal = adminCategoryFilter.value;
    const query = adminSearchInput.value.toLowerCase().trim();

    let filtered = allAdminComplaints.filter(c => {
        // Tab separation controlled ONLY by the vertical sidebar:
        if (currentAdminTab === 'ACTIVE') {
            if (c.status === 'CLOSED') return false;
            if (statusVal && c.status !== statusVal) return false;
        } else {
            // Closed Cases History
            if (c.status !== 'CLOSED') return false;
        }

        if (catVal && c.category !== catVal) return false;

        if (query) {
            const matchTitle = (c.title || '').toLowerCase().includes(query);
            const matchDesc = (c.description || '').toLowerCase().includes(query);
            const matchUser = (c.userName || '').toLowerCase().includes(query);
            const matchRoom = (c.roomOrFlatNumber || '').toLowerCase().includes(query);
            const matchRemarks = (c.adminRemarks || '').toLowerCase().includes(query);
            if (!matchTitle && !matchDesc && !matchUser && !matchRoom && !matchRemarks) return false;
        }
        return true;
    });

    renderAdminTable(filtered);
}

function renderAdminTable(list) {
    if (list.length === 0) {
        const emptyMsg = currentAdminTab === 'CLOSED'
            ? 'No closed or finalized cases in history archive.'
            : 'No active grievances match your current filter.';
        adminComplaintsTableBody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--text-muted); font-size: 0.88rem;">
                    ${emptyMsg}
                </td>
            </tr>
        `;
        return;
    }

    adminComplaintsTableBody.innerHTML = list.map(c => `
        <tr class="${c.status === 'CLOSED' ? 'history-closed-row' : ''}">
            <td><strong>#${c.id}</strong></td>
            <td>
                <span class="table-title">${escapeHtml(c.title)}</span>
                <span class="table-desc" title="${escapeHtml(c.description)}">${escapeHtml(c.description)}</span>
                ${c.adminRemarks ? `
                    <div style="font-size: 0.72rem; color: ${c.status === 'CLOSED' ? 'var(--bp-medium)' : 'var(--bp-dark)'}; margin-top: 3px; background: ${c.status === 'CLOSED' ? 'var(--bg-surface-hover)' : 'var(--bp-light)'}; padding: 2px 6px; border-radius: 4px;">
                        <em>${escapeHtml(c.adminRemarks)}</em>
                    </div>` : ''}
            </td>
            <td><span class="badge badge-category">${formatCategory(c.category)}</span></td>
            <td><span class="badge badge-priority-${c.priority}">${c.priority}</span></td>
            <td>
                <span class="badge badge-status-${c.status}">
                    ${c.status === 'CLOSED' ? 'ARCHIVED CLOSED' : formatStatus(c.status)}
                </span>
            </td>
            <td>
                <div><strong>${escapeHtml(c.userName || 'Resident')}</strong></div>
                <div style="font-size: 0.73rem; color: var(--text-muted);">${escapeHtml(c.roomOrFlatNumber || 'N/A')}</div>
            </td>
            <td class="table-timeline-cell">
                <div class="timeline-cell-wrapper">
                    <div class="timeline-items-list">
                        <div class="timeline-micro-item" title="Registration Date">
                            <span class="t-icon">📅</span> <strong>Raised:</strong> ${formatDate(c.createdAt)}
                        </div>
                        <div class="timeline-micro-item text-muted" title="Last Updated Date">
                            <span class="t-icon">🔄</span> <strong>Updated:</strong> ${formatDate(c.updatedAt)}
                        </div>
                        ${c.resolvedAt ? `
                            <div class="timeline-micro-item text-success" title="Date Problem Solved">
                                <span class="t-icon">✅</span> <strong>Solved:</strong> ${formatDate(c.resolvedAt)}
                            </div>` : ''}
                        ${c.closedAt ? `
                            <div class="timeline-micro-item text-purple" title="Date Case Closed">
                                <span class="t-icon">🔒</span> <strong>Closed:</strong> ${formatDate(c.closedAt)}
                            </div>` : ''}
                    </div>
                    <button type="button" class="btn-timeline-pdf" title="${c.status === 'RESOLVED' || c.status === 'CLOSED' ? 'Download Work Completion Certificate (PDF)' : 'Download Complaint Registration Slip (PDF)'}" onclick="downloadComplaintPdf(${c.id})">
                        📥 PDF
                    </button>
                </div>
            </td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="openTriageModal(${c.id})">
                    ${c.status === 'CLOSED' ? 'View Details' : 'Triage'}
                </button>
            </td>
        </tr>
    `).join('');
}

// Modal handling
window.openTriageModal = function(complaintId) {
    const complaint = allAdminComplaints.find(c => c.id === complaintId);
    if (!complaint) return;

    currentModalComplaint = complaint;
    triageComplaintId.value = complaint.id;
    modalTitle.textContent = `Triage Complaint #${complaint.id}`;
    modalComplaintTitle.textContent = complaint.title;
    modalComplaintDesc.textContent = complaint.description;

    const resTag = document.getElementById('modalResidentTag');
    if (resTag) resTag.textContent = `Resident: ${complaint.userName || 'N/A'} (Unit: ${complaint.roomOrFlatNumber || 'N/A'})`;

    const raisedTag = document.getElementById('modalDateRaised');
    if (raisedTag) raisedTag.textContent = formatDate(complaint.createdAt);

    const updatedTag = document.getElementById('modalDateUpdated');
    if (updatedTag) updatedTag.textContent = formatDate(complaint.updatedAt);

    const solvedTag = document.getElementById('modalDateSolved');
    if (solvedTag) solvedTag.textContent = complaint.resolvedAt ? formatDate(complaint.resolvedAt) : 'Pending resolution';

    const closedTag = document.getElementById('modalDateClosed');
    if (closedTag) closedTag.textContent = complaint.closedAt ? formatDate(complaint.closedAt) : 'Active case';

    triageCategory.value = complaint.category;
    triagePriority.value = complaint.priority;
    triageStatus.value = complaint.status;
    triageRemarks.value = complaint.adminRemarks || '';

    triageModal.classList.remove('hidden');
};

function hideTriageModal() {
    triageModal.classList.add('hidden');
}

async function handleSaveTriage(e) {
    e.preventDefault();
    const id = triageComplaintId.value;
    const category = triageCategory.value;
    const priority = triagePriority.value;
    const status = triageStatus.value;
    const adminRemarks = triageRemarks.value.trim();

    try {
        const res = await fetch(`${API_BASE}/complaints/${id}/triage`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category, priority, status, adminRemarks })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || 'Failed to update complaint');
        }

        showToast(`Complaint #${id} updated successfully.`);
        hideTriageModal();
        loadAdminDashboardData();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleQuickResolve() {
    const id = triageComplaintId.value;
    const notes = triageRemarks.value.trim() || 'Resolved and verified by estate maintenance.';

    try {
        const res = await fetch(`${API_BASE}/complaints/${id}/resolve`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resolutionNotes: notes })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || 'Failed to mark as resolved');
        }

        showToast(`Complaint #${id} marked as RESOLVED.`);
        hideTriageModal();
        loadAdminDashboardData();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleQuickClose() {
    const id = triageComplaintId.value;
    const notes = triageRemarks.value.trim() || 'Work verified and officially closed.';

    try {
        const res = await fetch(`${API_BASE}/complaints/${id}/close`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resolutionNotes: notes })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || 'Failed to close complaint');
        }

        showToast(`Complaint #${id} finalized and archived in Closed Cases History.`);
        hideTriageModal();
        loadAdminDashboardData();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// Helpers
function formatCategory(cat) {
    if (!cat) return '';
    return cat.replace(/_/g, ' ');
}

function formatStatus(status) {
    if (!status) return '';
    return status.replace(/_/g, ' ');
}

function formatDate(isoStr) {
    if (!isoStr) return '—';
    try {
        const d = new Date(isoStr);
        if (isNaN(d.getTime())) return isoStr;
        const day = String(d.getDate()).padStart(2, '0');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const month = months[d.getMonth()];
        const year = d.getFullYear();
        let hours = d.getHours();
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        const strHours = String(hours).padStart(2, '0');
        return `${day} ${month} ${year}, ${strHours}:${minutes} ${ampm}`;
    } catch (e) {
        return isoStr;
    }
}

// Live date ticker for the complaint registration view
function updateLiveFilingDate() {
    const stampElem = document.getElementById('liveRegistrationDateStamp');
    if (stampElem) {
        stampElem.textContent = formatDate(new Date().toISOString());
    }
}
setInterval(updateLiveFilingDate, 1000);

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}

// ================= PDF DOCUMENT GENERATION ENGINE =================
function escapePdfText(text) {
    if (!text) return '';
    // Normalize whitespace/newlines and replace non-ASCII symbols for Type1 Helvetica compatibility
    const sanitized = String(text)
        .replace(/°/g, ' deg ')
        .replace(/[\r\n]+/g, ' | ')
        .replace(/[^\x20-\x7E]/g, ' ');
    return sanitized.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapPdfText(text, maxChars = 75) {
    if (!text) return [];
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = [];
    let currentLen = 0;
    for (const w of words) {
        const wordLen = w.length;
        if (currentLen + wordLen + (current.length ? 1 : 0) <= maxChars) {
            current.push(w);
            currentLen += wordLen + (current.length > 1 ? 1 : 0);
        } else {
            if (current.length) lines.push(current.join(' '));
            current = [w];
            currentLen = wordLen;
        }
    }
    if (current.length) lines.push(current.join(' '));
    return lines;
}

function buildComplaintPdfBytes(c) {
    const isCompleted = (c.status === 'RESOLVED' || c.status === 'CLOSED');
    const docTitle = isCompleted ? 'WORK COMPLETION & RESOLUTION REPORT' : 'COMPLAINT REGISTRATION & ACKNOWLEDGEMENT SLIP';
    const statusLabel = isCompleted ? 'WORK COMPLETED & OFFICIALLY VERIFIED' : 'COMPLAINT LOGGED & RECORDED';

    const residentName = c.userName || (currentUser ? currentUser.fullName : 'Resident');
    const roomUnit = c.roomOrFlatNumber || (currentUser ? currentUser.roomOrFlatNumber : 'N/A');
    const email = c.userEmail || (currentUser ? currentUser.email : 'N/A');

    const dateRaised = formatDate(c.createdAt);
    const dateUpdated = formatDate(c.updatedAt);
    const dateSolved = c.resolvedAt ? formatDate(c.resolvedAt) : 'Pending Resolution';
    const dateClosed = c.closedAt ? formatDate(c.closedAt) : 'Active Maintenance Case';

    const stream = [];
    // Header Forest Green Banner
    stream.push('0.08 0.24 0.15 rg');
    stream.push('40 760 515 50 re f');

    // Header Text
    stream.push('BT /F1 15 Tf 1 1 1 rg 55 788 Td (COMPLAINTHUT - ESTATE MANAGEMENT DESK) Tj ET');
    stream.push('BT /F2 8 Tf 0.82 0.96 0.87 rg 55 772 Td (OFFICIAL FACILITY & GRIEVANCE RECORD | RESIDENTIAL & CAMPUS HOUSING) Tj ET');

    // Document Title Banner
    stream.push('BT /F1 13 Tf 0.08 0.35 0.18 rg 50 725 Td (' + escapePdfText(docTitle) + ') Tj ET');
    stream.push('0.09 0.64 0.29 RG 2 w 50 715 m 555 715 l S');

    // Metadata Grid
    stream.push('BT /F1 10 Tf 0.1 0.1 0.1 rg');
    stream.push('50 690 Td (Complaint Tracking ID: #' + c.id + ') Tj');
    stream.push('240 0 Td (Current Status: ' + escapePdfText(c.status) + ') Tj');
    stream.push('-240 -18 Td (Category: ' + escapePdfText(formatCategory(c.category)) + ') Tj');
    stream.push('240 0 Td (Priority / Severity: ' + escapePdfText(c.priority) + ') Tj');
    stream.push('ET');

    // Resident Details Box
    stream.push('0.95 0.98 0.96 rg 45 615 510 45 re f');
    stream.push('0.82 0.91 0.85 RG 1 w 45 615 510 45 re s');
    stream.push('BT /F1 9 Tf 0.12 0.25 0.18 rg');
    stream.push('55 645 Td (Resident Name: ' + escapePdfText(residentName) + ') Tj');
    stream.push('210 0 Td (Room / Unit Number: ' + escapePdfText(roomUnit) + ') Tj');
    stream.push('-210 -15 Td (Contact Email: ' + escapePdfText(email) + ') Tj');
    stream.push('ET');

    // Timeline Dates Section (Explicit Day, Month, Year, Time)
    stream.push('BT /F1 10 Tf 0.08 0.35 0.18 rg 50 595 Td (LIFECYCLE TIMELINE & RECORDED DATES) Tj ET');
    stream.push('0.8 0.85 0.82 RG 0.5 w 50 588 m 555 588 l S');
    stream.push('BT /F2 9 Tf 0.15 0.15 0.15 rg');
    stream.push('55 572 Td (Date of Complaint (Raised): ' + escapePdfText(dateRaised) + ') Tj');
    stream.push('0 -15 Td (Last Updated Timestamp:     ' + escapePdfText(dateUpdated) + ') Tj');
    stream.push('0 -15 Td (Problem Solved Date:         ' + escapePdfText(dateSolved) + ') Tj');
    stream.push('0 -15 Td (Case Closed Date:            ' + escapePdfText(dateClosed) + ') Tj');
    stream.push('ET');

    // Grievance Details & Remarks
    stream.push('BT /F1 10 Tf 0.08 0.35 0.18 rg 50 495 Td (GRIEVANCE PARTICULARS & ACTIONS TAKEN) Tj ET');
    stream.push('0.8 0.85 0.82 RG 0.5 w 50 488 m 555 488 l S');

    // Subject
    stream.push('BT /F1 9.5 Tf 0.1 0.1 0.1 rg 55 470 Td (Issue Subject: ' + escapePdfText(c.title) + ') Tj ET');

    // Description (multi-line)
    const descLines = wrapPdfText(c.description || 'No description provided.', 80);
    stream.push('BT /F2 8.5 Tf 0.2 0.2 0.2 rg 55 450 Td (Description: ' + escapePdfText(descLines[0] || '') + ') Tj ET');
    let yOffset = 437;
    for (let i = 1; i < Math.min(descLines.length, 4); i++) {
        stream.push('BT /F2 8.5 Tf 0.2 0.2 0.2 rg 65 ' + yOffset + ' Td (' + escapePdfText(descLines[i]) + ') Tj ET');
        yOffset -= 12;
    }

    // Admin Remarks
    yOffset -= 10;
    stream.push('BT /F1 9 Tf 0.08 0.35 0.18 rg 55 ' + yOffset + ' Td (Staff & Admin Notes / Resolution Action:) Tj ET');
    yOffset -= 14;
    const remarkLines = wrapPdfText(c.adminRemarks || 'No staff remarks logged yet.', 80);
    for (let i = 0; i < Math.min(remarkLines.length, 3); i++) {
        stream.push('BT /F2 8.5 Tf 0.2 0.2 0.2 rg 65 ' + yOffset + ' Td (' + escapePdfText(remarkLines[i]) + ') Tj ET');
        yOffset -= 12;
    }

    // Verification Box
    yOffset -= 25;
    const boxColor = isCompleted ? '0.91 0.98 0.94 rg\n0.09 0.64 0.29 RG' : '0.94 0.98 0.95 rg\n0.15 0.52 0.32 RG';
    stream.push(boxColor + ' 1.5 w 45 ' + (yOffset - 35) + ' 510 45 re B');
    stream.push('BT /F1 10 Tf ' + (isCompleted ? '0.05 0.45 0.2' : '0.08 0.35 0.18') + ' rg 60 ' + (yOffset - 15) + ' Td (' + escapePdfText(statusLabel) + ') Tj ET');
    stream.push('BT /F2 8 Tf 0.2 0.2 0.2 rg 60 ' + (yOffset - 28) + ' Td (Official document generated via ComplaintHut Portal on ' + escapePdfText(formatDate(new Date().toISOString())) + ') Tj ET');

    // Page footer
    stream.push('BT /F2 8 Tf 0.5 0.5 0.5 rg 50 50 Td (ComplaintHut Automated Document System | Page 1 of 1 | Official Digital Record) Tj ET');

    const contentStr = stream.join('\n');
    const enc = new TextEncoder();
    const contentBytes = enc.encode(contentStr);

    const header = '%PDF-1.4\n';
    const obj1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
    const obj2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
    const obj3 = '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 595.28 841.89] /Contents 6 0 R >>\nendobj\n';
    const obj4 = '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n';
    const obj5 = '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n';
    const obj6Prefix = '6 0 obj\n<< /Length ' + contentBytes.length + ' >>\nstream\n';
    const obj6Suffix = '\nendstream\nendobj\n';

    const parts = [
        enc.encode(header),
        enc.encode(obj1),
        enc.encode(obj2),
        enc.encode(obj3),
        enc.encode(obj4),
        enc.encode(obj5),
        enc.encode(obj6Prefix),
        contentBytes,
        enc.encode(obj6Suffix)
    ];

    let curr = parts[0].length;
    const offsets = [];
    offsets.push(curr); // obj1
    curr += parts[1].length;
    offsets.push(curr); // obj2
    curr += parts[2].length;
    offsets.push(curr); // obj3
    curr += parts[3].length;
    offsets.push(curr); // obj4
    curr += parts[4].length;
    offsets.push(curr); // obj5
    curr += parts[5].length;
    offsets.push(curr); // obj6
    curr += parts[6].length + parts[7].length + parts[8].length;

    let xrefStr = 'xref\n0 7\n0000000000 65535 f \n';
    for (const off of offsets) {
        xrefStr += String(off).padStart(10, '0') + ' 00000 n \n';
    }
    const trailerStr = 'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n' + curr + '\n%%EOF\n';

    parts.push(enc.encode(xrefStr));
    parts.push(enc.encode(trailerStr));

    let totalLen = 0;
    for (const p of parts) totalLen += p.length;
    const result = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of parts) {
        result.set(p, pos);
        pos += p.length;
    }
    return result;
}

window.downloadComplaintPdfObject = function(complaint) {
    if (!complaint) return;
    try {
        const pdfBytes = buildComplaintPdfBytes(complaint);
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const isCompleted = (complaint.status === 'RESOLVED' || complaint.status === 'CLOSED');
        a.download = isCompleted
            ? `ComplaintHut-Work-Completion-Report-#${complaint.id}.pdf`
            : `ComplaintHut-Complaint-Slip-#${complaint.id}.pdf`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 1500);
        showToast('PDF Document generated & downloaded!');
    } catch (err) {
        console.error('PDF export error:', err);
        showToast('Failed to generate PDF: ' + err.message, 'error');
    }
};

window.downloadComplaintPdf = async function(complaintId) {
    let complaint = allAdminComplaints.find(c => c.id === complaintId);
    if (!complaint && userComplaintsCache) {
        complaint = userComplaintsCache.find(c => c.id === complaintId);
    }
    if (!complaint) {
        try {
            const res = await fetch(`${API_BASE}/complaints/${complaintId}`);
            if (res.ok) {
                complaint = await res.json();
            }
        } catch (e) {
            console.error('Error fetching complaint details:', e);
        }
    }
    if (complaint) {
        downloadComplaintPdfObject(complaint);
    } else {
        showToast('Complaint data could not be retrieved', 'error');
    }
};

window.downloadModalComplaintPdf = function() {
    if (currentModalComplaint) {
        downloadComplaintPdfObject(currentModalComplaint);
    } else {
        showToast('No complaint currently open', 'error');
    }
};
