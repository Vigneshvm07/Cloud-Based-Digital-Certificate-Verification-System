/**
 * Digital Certificate Verification System - Dashboard Logic
 * Configures Chart.js charts, populates metric cards, dynamic tables, and analytics.
 */

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('total-certs-count')) {
        initDashboard();
    }
});

function initDashboard() {
    updateMetrics();
    initCharts();
    renderRecentTable();
}

/* ----------------------------------------------------
   1. Update Stat Counter Cards
---------------------------------------------------- */
function updateMetrics() {
    const certs = Storage.getCertificates();

    const total = certs.length;
    const verified = certs.filter(c => c.status === 'Verified').length;
    const pending = certs.filter(c => c.status === 'Pending').length;
    const revoked = certs.filter(c => c.status === 'Revoked').length;

    animateCounter('total-certs-count', 1250 + total);
    animateCounter('verified-certs-count', 1187 + verified);
    animateCounter('pending-certs-count', 38 + pending);
    animateCounter('revoked-certs-count', 25 + revoked);
}

function animateCounter(elementId, targetValue) {
    const el = document.getElementById(elementId);
    if (!el) return;

    let start = 0;
    const duration = 1000;
    const stepTime = 30;
    const steps = duration / stepTime;
    const increment = targetValue / steps;

    const timer = setInterval(() => {
        start += increment;
        if (start >= targetValue) {
            el.textContent = targetValue.toLocaleString();
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(start).toLocaleString();
        }
    }, stepTime);
}

/* ----------------------------------------------------
   2. Chart.js Graphs Initialization
---------------------------------------------------- */
function initCharts() {
    // Shared dark/light theme color detection
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';

    // Chart 1: Certificates Issued by Month (Line Chart)
    const ctxLine = document.getElementById('issuedByMonthChart');
    if (ctxLine && typeof Chart !== 'undefined') {
        new Chart(ctxLine, {
            type: 'line',
            data: {
                labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
                datasets: [{
                    label: 'Certificates Issued',
                    data: [140, 185, 210, 260, 310, 385],
                    borderColor: '#0066FF',
                    backgroundColor: 'rgba(0, 102, 255, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#00F0FF',
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: textColor } }
                },
                scales: {
                    x: { ticks: { color: textColor }, grid: { color: gridColor } },
                    y: { ticks: { color: textColor }, grid: { color: gridColor } }
                }
            }
        });
    }

    // Chart 2: Certificate Status Breakdown (Doughnut Chart)
    const ctxDoughnut = document.getElementById('statusBreakdownChart');
    if (ctxDoughnut && typeof Chart !== 'undefined') {
        const certs = Storage.getCertificates();
        const verified = certs.filter(c => c.status === 'Verified').length;
        const pending = certs.filter(c => c.status === 'Pending').length;
        const revoked = certs.filter(c => c.status === 'Revoked').length;

        new Chart(ctxDoughnut, {
            type: 'doughnut',
            data: {
                labels: ['Verified', 'Pending', 'Revoked'],
                datasets: [{
                    data: [1187 + verified, 38 + pending, 25 + revoked],
                    backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: textColor } }
                },
                cutout: '70%'
            }
        });
    }

    // Chart 3: Verification Activity by Day (Bar Chart)
    const ctxBar = document.getElementById('verificationActivityChart');
    if (ctxBar && typeof Chart !== 'undefined') {
        new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Verifications Checked',
                    data: [120, 190, 240, 210, 310, 150, 95],
                    backgroundColor: '#7000FF',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: textColor } }
                },
                scales: {
                    x: { ticks: { color: textColor }, grid: { display: false } },
                    y: { ticks: { color: textColor }, grid: { color: gridColor } }
                }
            }
        });
    }
}

/* ----------------------------------------------------
   3. Recent Certificates Table
---------------------------------------------------- */
function renderRecentTable() {
    const tableBody = document.getElementById('recent-certs-table-body');
    if (!tableBody) return;

    const certs = Storage.getCertificates().slice(0, 6); // Take top 6

    tableBody.innerHTML = certs.map(cert => `
        <tr>
            <td><strong class="code-font">${cert.id}</strong></td>
            <td>${escapeHtml(cert.recipientName)}</td>
            <td>${escapeHtml(cert.courseName)}</td>
            <td>${escapeHtml(cert.issueDate)}</td>
            <td>
                <span class="status-badge status-${cert.status.toLowerCase()}">
                    <i class="fas fa-${cert.status === 'Verified' ? 'check-circle' : cert.status === 'Revoked' ? 'ban' : 'clock'}"></i> ${cert.status}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline" onclick="viewCertificateModal('${cert.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <a href="verify.html?id=${cert.id}" class="btn btn-sm btn-outline">
                    <i class="fas fa-check-double"></i> Verify
                </a>
            </td>
        </tr>
    `).join('');
}
