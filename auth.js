/**
 * Digital Certificate Verification System - Auth & Profile Module
 * Simulates user login/signup, role-based access, and organization profile settings.
 */

document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initProfilePage();
});

function initAuth() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const user = {
                name: email.split('@')[0].toUpperCase(),
                email: email,
                role: 'Admin Authority',
                organization: 'ABC Institute of Technology'
            };
            localStorage.setItem('digitalcert_user', JSON.stringify(user));
            closeModal('login-modal');
            showToast('Logged In Successfully', `Welcome back, ${user.name}`, 'success');
            updateUserUI();
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const org = document.getElementById('signup-org').value;

            const user = {
                name: name,
                email: email,
                role: 'Issuer Admin',
                organization: org
            };
            localStorage.setItem('digitalcert_user', JSON.stringify(user));
            closeModal('signup-modal');
            showToast('Account Created', `Welcome to DigitalCert, ${name}`, 'success');
            updateUserUI();
        });
    }

    updateUserUI();
}

function updateUserUI() {
    const userJson = localStorage.getItem('digitalcert_user');
    const userNavBtns = document.getElementById('auth-nav-buttons');

    if (userJson && userNavBtns) {
        const user = JSON.parse(userJson);
        userNavBtns.innerHTML = `
            <div class="user-profile-badge">
                <i class="fas fa-building-columns"></i>
                <span>${escapeHtml(user.organization || user.name)}</span>
                <button class="btn btn-sm btn-outline ml-2" onclick="logoutUser()" title="Logout">
                    <i class="fas fa-right-from-bracket"></i>
                </button>
            </div>
        `;
    }
}

function logoutUser() {
    localStorage.removeItem('digitalcert_user');
    showToast('Logged Out', 'You have been logged out of your session', 'info');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 800);
}

/* ----------------------------------------------------
   Profile & Verification Logs Logic
---------------------------------------------------- */
function initProfilePage() {
    const profileForm = document.getElementById('org-profile-form');
    const logsTable = document.getElementById('verification-logs-table-body');

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Settings Saved', 'Organization profile updated successfully.', 'success');
        });
    }

    if (logsTable) {
        renderVerificationLogs();
    }
}

function renderVerificationLogs() {
    const logsTable = document.getElementById('verification-logs-table-body');
    if (!logsTable) return;

    const logs = Storage.getVerificationLogs();

    logsTable.innerHTML = logs.map(log => `
        <tr>
            <td><strong class="code-font">${log.id}</strong></td>
            <td><span class="code-font">${log.certId}</span></td>
            <td>${escapeHtml(log.verifiedBy)}</td>
            <td>${log.date}</td>
            <td><span class="code-font text-muted">${log.ip}</span></td>
            <td>
                <span class="status-badge status-${log.status.toLowerCase()}">
                    <i class="fas fa-${log.status === 'Verified' ? 'check-circle' : log.status === 'Revoked' ? 'ban' : 'circle-question'}"></i> ${log.status}
                </span>
            </td>
        </tr>
    `).join('');
}
