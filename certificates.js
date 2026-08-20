/**
 * Digital Certificate Verification System - Certificates Management & Issuance
 * Handles Certificate Form Submission, SHA-256 Hashing, Certificate Directory & Search Filters.
 */

document.addEventListener('DOMContentLoaded', () => {
    initCertificateForm();
    initCertificateDirectory();
});

/* ----------------------------------------------------
   1. Certificate Issuance Form Logic
---------------------------------------------------- */
function initCertificateForm() {
    const issueForm = document.getElementById('issue-certificate-form');
    const autoGenBtn = document.getElementById('auto-gen-id-btn');
    const certIdInput = document.getElementById('issue-cert-id');

    // Auto generate ID button
    if (autoGenBtn && certIdInput) {
        autoGenBtn.addEventListener('click', () => {
            const randomId = 'CERT-2026-' + Math.floor(100000 + Math.random() * 900000);
            certIdInput.value = randomId;
            showToast('ID Generated', `Assigned ID: ${randomId}`, 'info');
        });
    }

    // Form submission
    if (issueForm) {
        issueForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const recipientName = document.getElementById('issue-recipient-name').value.trim();
            const recipientEmail = document.getElementById('issue-recipient-email').value.trim();
            const courseName = document.getElementById('issue-course-name').value.trim();
            const certificateType = document.getElementById('issue-cert-type').value;
            const organization = document.getElementById('issue-organization').value.trim();
            const issueDate = document.getElementById('issue-date').value;
            const expiryDate = document.getElementById('issue-expiry-date').value || 'Lifetime';
            const skills = document.getElementById('issue-skills').value.trim();
            const description = document.getElementById('issue-description').value.trim();
            const issuerName = document.getElementById('issue-issuer-name').value.trim();
            const issuerId = document.getElementById('issue-issuer-id').value.trim();
            let certId = document.getElementById('issue-cert-id').value.trim();

            if (!certId) {
                certId = 'CERT-2026-' + Math.floor(100000 + Math.random() * 900000);
            }

            // Compute Cryptographic SHA-256 Hash of certificate payload
            const rawPayload = `${certId}|${recipientName}|${courseName}|${organization}|${issueDate}|${issuerId}`;
            const hash = await computeSHA256(rawPayload);

            const newCert = {
                id: certId,
                recipientName: recipientName,
                recipientEmail: recipientEmail,
                courseName: courseName,
                certificateType: certificateType,
                organization: organization,
                issueDate: issueDate,
                expiryDate: expiryDate,
                status: 'Verified',
                issuerName: issuerName,
                issuerId: issuerId,
                skills: skills,
                description: description,
                hash: hash,
                qrUrl: `https://digitalcert.cloud/verify.html?id=${certId}`
            };

            // Save to localStorage
            Storage.saveCertificate(newCert);

            showToast('Certificate Issued!', `Successfully created ${certId} for ${recipientName}`, 'success');

            // Open Certificate Preview Modal
            viewCertificateModal(certId);

            // Optional reset form
            issueForm.reset();
            if (certIdInput) certIdInput.value = 'CERT-2026-' + Math.floor(100000 + Math.random() * 900000);
        });
    }
}

/* ----------------------------------------------------
   2. Certificate Preview Modal
---------------------------------------------------- */
function viewCertificateModal(certId) {
    const cert = Storage.getCertificateById(certId);
    if (!cert) {
        showToast('Error', 'Certificate not found', 'error');
        return;
    }

    const modalBody = document.getElementById('certificate-modal-body');
    if (!modalBody) return;

    const qrSvg = generateQRCodeSVG(cert.qrUrl || `https://digitalcert.cloud/verify.html?id=${cert.id}`, 110);

    modalBody.innerHTML = `
        <div class="digital-certificate-paper" id="printable-certificate">
            <div class="cert-watermark">
                <i class="fas fa-cloud-check"></i>
            </div>
            
            <div class="cert-border-outer">
                <div class="cert-border-inner">
                    <!-- Top Certificate Header -->
                    <div class="cert-paper-header">
                        <div class="cert-paper-brand">
                            <i class="fas fa-cloud-bolt brand-icon"></i>
                            <span class="brand-name">${escapeHtml(cert.organization || 'DigitalCert Cloud')}</span>
                        </div>
                        <div class="cert-seal">
                            <i class="fas fa-shield-halved"></i>
                            <span>OFFICIAL CLOUD SEAL</span>
                        </div>
                    </div>

                    <h1 class="cert-main-title">CERTIFICATE OF ACHIEVEMENT</h1>
                    <p class="cert-subtitle">THIS IS PROUDLY PRESENTED TO</p>
                    
                    <h2 class="cert-recipient-name">${escapeHtml(cert.recipientName)}</h2>
                    
                    <p class="cert-fulfillment-text">
                        For successfully completing the coursework and demonstrating mastery in
                    </p>
                    
                    <h3 class="cert-course-title">${escapeHtml(cert.courseName)}</h3>
                    
                    ${cert.description ? `<p class="cert-description">${escapeHtml(cert.description)}</p>` : ''}
                    
                    ${cert.skills ? `
                    <div class="cert-skills-badge-list">
                        ${cert.skills.split(',').map(s => `<span class="cert-skill-pill">${escapeHtml(s.trim())}</span>`).join('')}
                    </div>
                    ` : ''}

                    <!-- Certificate Footer Signatures & QR -->
                    <div class="cert-paper-footer">
                        <div class="cert-signature-box">
                            <div class="signature-line">${escapeHtml(cert.issuerName)}</div>
                            <div class="signature-title">Authorized Issuer (${escapeHtml(cert.issuerId)})</div>
                        </div>

                        <div class="cert-qr-center">
                            ${qrSvg}
                            <span class="cert-id-stamp">${escapeHtml(cert.id)}</span>
                        </div>

                        <div class="cert-signature-box">
                            <div class="signature-line">${escapeHtml(cert.issueDate)}</div>
                            <div class="signature-title">Date of Issuance</div>
                        </div>
                    </div>

                    <div class="cert-hash-footer">
                        <span><i class="fas fa-key"></i> SHA-256 Integrity Hash: <code>${cert.hash || 'e3b0c44298fc1...'}</code></span>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal-actions-bar">
            <button class="btn btn-primary" onclick="printCertificate()">
                <i class="fas fa-print"></i> Download / Print PDF
            </button>
            <button class="btn btn-secondary" onclick="shareCertificate('${cert.id}')">
                <i class="fas fa-share-nodes"></i> Share Link
            </button>
            <a href="verify.html?id=${cert.id}" class="btn btn-outline" target="_blank">
                <i class="fas fa-check-double"></i> Verify Link
            </a>
        </div>
    `;

    openModal('certificate-view-modal');
}

// Print / PDF Simulator
function printCertificate() {
    showToast('Preparing Document', 'Generating high-resolution PDF for print...', 'info');
    setTimeout(() => {
        window.print();
    }, 500);
}

// Share Link Simulator
function shareCertificate(certId) {
    const url = `${window.location.origin}/verify.html?id=${certId}`;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            showToast('Link Copied!', 'Verification link copied to clipboard', 'success');
        });
    } else {
        showToast('Verification Link', url, 'info');
    }
}

/* ----------------------------------------------------
   3. Certificate Directory Search & Filtering
---------------------------------------------------- */
function initCertificateDirectory() {
    const searchInput = document.getElementById('search-cert-input');
    const statusFilter = document.getElementById('filter-status');
    const orgFilter = document.getElementById('filter-org');
    const tableBody = document.getElementById('directory-table-body');
    const gridContainer = document.getElementById('directory-grid-container');

    if (!tableBody && !gridContainer) return; // Not on directory page

    renderDirectory();

    // Attach Filter Change Listeners
    if (searchInput) searchInput.addEventListener('input', renderDirectory);
    if (statusFilter) statusFilter.addEventListener('change', renderDirectory);
    if (orgFilter) orgFilter.addEventListener('change', renderDirectory);
}

function renderDirectory() {
    const searchInput = document.getElementById('search-cert-input');
    const statusFilter = document.getElementById('filter-status');
    const orgFilter = document.getElementById('filter-org');
    const tableBody = document.getElementById('directory-table-body');
    const gridContainer = document.getElementById('directory-grid-container');

    const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const statusVal = statusFilter ? statusFilter.value : 'all';
    const orgVal = orgFilter ? orgFilter.value : 'all';

    let certs = Storage.getCertificates();

    // Populate Organization Filter dropdown if empty
    if (orgFilter && orgFilter.options.length <= 1) {
        const orgs = [...new Set(certs.map(c => c.organization))];
        orgs.forEach(org => {
            const opt = document.createElement('option');
            opt.value = org;
            opt.textContent = org;
            orgFilter.appendChild(opt);
        });
    }

    // Apply Filter Logic
    const filtered = certs.filter(cert => {
        const matchSearch = cert.id.toLowerCase().includes(searchVal) ||
                            cert.recipientName.toLowerCase().includes(searchVal) ||
                            cert.courseName.toLowerCase().includes(searchVal) ||
                            cert.organization.toLowerCase().includes(searchVal);
        
        const matchStatus = (statusVal === 'all') || (cert.status.toLowerCase() === statusVal.toLowerCase());
        const matchOrg = (orgVal === 'all') || (cert.organization === orgVal);

        return matchSearch && matchStatus && matchOrg;
    });

    // Render Table View if table exists
    if (tableBody) {
        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4 text-muted">
                        <i class="fas fa-search fa-2x mb-2"></i><br>No certificates match your search criteria.
                    </td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = filtered.map(cert => `
                <tr>
                    <td><strong class="code-font">${escapeHtml(cert.id)}</strong></td>
                    <td>
                        <div class="user-cell">
                            <span class="user-avatar">${cert.recipientName.charAt(0)}</span>
                            <div>
                                <div class="user-name">${escapeHtml(cert.recipientName)}</div>
                                <div class="user-email">${escapeHtml(cert.recipientEmail)}</div>
                            </div>
                        </div>
                    </td>
                    <td>${escapeHtml(cert.courseName)}</td>
                    <td>${escapeHtml(cert.organization)}</td>
                    <td>${escapeHtml(cert.issueDate)}</td>
                    <td>
                        <span class="status-badge status-${cert.status.toLowerCase()}">
                            <i class="fas fa-${cert.status === 'Verified' ? 'check-circle' : cert.status === 'Revoked' ? 'ban' : 'clock'}"></i> ${cert.status}
                        </span>
                    </td>
                    <td>
                        <div class="action-btn-group">
                            <button class="btn btn-sm btn-outline" onclick="viewCertificateModal('${cert.id}')" title="View Certificate">
                                <i class="fas fa-eye"></i>
                            </button>
                            <a href="verify.html?id=${cert.id}" class="btn btn-sm btn-outline" title="Verify Online">
                                <i class="fas fa-check-double"></i>
                            </a>
                            ${cert.status !== 'Revoked' ? `
                            <button class="btn btn-sm btn-danger-outline" onclick="triggerRevokeModal('${cert.id}')" title="Revoke Certificate">
                                <i class="fas fa-ban"></i>
                            </button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `).join('');
        }
    }
}

// Revocation Modal Helper
function triggerRevokeModal(certId) {
    const revokeIdInput = document.getElementById('revoke-cert-id');
    if (revokeIdInput) revokeIdInput.value = certId;
    openModal('revoke-modal');
}

function executeRevocation() {
    const certId = document.getElementById('revoke-cert-id').value;
    const reason = document.getElementById('revoke-reason-input').value.trim();

    if (!reason) {
        showToast('Reason Required', 'Please state a reason for certificate revocation', 'warning');
        return;
    }

    const success = Storage.revokeCertificate(certId, reason, 'Admin Authority');
    if (success) {
        closeModal('revoke-modal');
        showToast('Certificate Revoked', `${certId} has been marked as Revoked`, 'error');
        renderDirectory();
    }
}
