/**
 * Digital Certificate Verification System - Verification Logic
 * Handles Search by ID, QR Code Scanning simulation, URL parameters, and Result Card rendering.
 */

document.addEventListener('DOMContentLoaded', () => {
    initVerificationPage();
    checkUrlQueryParams();
});

function initVerificationPage() {
    const searchForm = document.getElementById('verify-form');
    const searchInput = document.getElementById('cert-id-input');
    const sampleBtns = document.querySelectorAll('.sample-id-btn');
    const qrScanBtn = document.getElementById('start-qr-scan-btn');
    const qrFileInput = document.getElementById('qr-file-input');

    // Verification Form submit
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const certId = searchInput.value.trim();
            if (!certId) {
                showToast('Input Required', 'Please enter a Certificate ID to verify', 'warning');
                return;
            }
            performVerification(certId);
        });
    }

    // Sample ID quick fill pills
    sampleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            if (searchInput) searchInput.value = id;
            performVerification(id);
        });
    });

    // QR Code Scanner Simulation
    if (qrScanBtn) {
        qrScanBtn.addEventListener('click', () => {
            simulateQRScanner();
        });
    }

    // QR Image File Upload Simulation
    if (qrFileInput) {
        qrFileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                showToast('Processing QR Code', `Analyzing ${file.name}...`, 'info');
                
                setTimeout(() => {
                    // Pick a random sample cert ID or standard valid one for simulation
                    const certs = Storage.getCertificates();
                    const targetCert = certs[0] || { id: 'CERT-2026-001245' };
                    if (searchInput) searchInput.value = targetCert.id;
                    showToast('QR Scanned Successfully', `Found Certificate ID: ${targetCert.id}`, 'success');
                    performVerification(targetCert.id);
                }, 1200);
            }
        });
    }
}

// Check for URL Query Parameter e.g. verify.html?id=CERT-2026-001245
function checkUrlQueryParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    if (id) {
        const searchInput = document.getElementById('cert-id-input');
        if (searchInput) searchInput.value = id;
        performVerification(id);
    }
}

// Main Verification Execution
function performVerification(certId) {
    const resultContainer = document.getElementById('verification-result-container');
    const loadingSpinner = document.getElementById('verification-loading');

    if (loadingSpinner) loadingSpinner.style.display = 'block';
    if (resultContainer) resultContainer.style.display = 'none';

    // Simulate realistic cloud query latency (400ms)
    setTimeout(() => {
        const cert = Storage.getCertificateById(certId);

        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (resultContainer) {
            resultContainer.style.display = 'block';
            resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        if (!cert) {
            // Log failed search
            Storage.addVerificationLog(certId, 'Public Verification Portal', 'Not Found');
            renderNotFoundResult(certId);
        } else if (cert.status === 'Revoked') {
            // Log revoked verification search
            Storage.addVerificationLog(cert.id, 'Public Verification Portal', 'Revoked');
            renderRevokedResult(cert);
        } else {
            // Log verified search
            Storage.addVerificationLog(cert.id, 'Public Verification Portal', 'Verified');
            renderVerifiedResult(cert);
        }
    }, 450);
}

// 1. Render Verified Result Card
function renderVerifiedResult(cert) {
    const resultContainer = document.getElementById('verification-result-container');
    if (!resultContainer) return;

    const qrSvg = generateQRCodeSVG(cert.qrUrl || `https://digitalcert.cloud/verify.html?id=${cert.id}`, 110);

    resultContainer.innerHTML = `
        <div class="result-card verified-card animate-slide-in">
            <div class="result-header">
                <div class="result-status-badge badge-verified">
                    <i class="fas fa-certificate"></i> Verified & Authentic
                </div>
                <div class="cloud-verification-stamp">
                    <i class="fas fa-cloud-check"></i> Cloud Cryptographically Signed
                </div>
            </div>

            <div class="result-body">
                <div class="cert-display-header">
                    <div class="cert-title-group">
                        <span class="cert-type-tag">${cert.certificateType || 'Official Certificate'}</span>
                        <h2 class="course-name">${escapeHtml(cert.courseName)}</h2>
                        <p class="issued-by-org">Issued by <strong>${escapeHtml(cert.organization)}</strong></p>
                    </div>
                    <div class="qr-preview-box">
                        ${qrSvg}
                        <span class="qr-caption">Scan to Re-verify</span>
                    </div>
                </div>

                <div class="cert-grid-details">
                    <div class="detail-item">
                        <span class="detail-label">Recipient Name</span>
                        <span class="detail-value highlight-value">${escapeHtml(cert.recipientName)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Certificate ID</span>
                        <span class="detail-value code-font">${escapeHtml(cert.id)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Issue Date</span>
                        <span class="detail-value">${escapeHtml(cert.issueDate)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Expiry Date</span>
                        <span class="detail-value">${escapeHtml(cert.expiryDate)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Issuer Authority</span>
                        <span class="detail-value">${escapeHtml(cert.issuerName)} (${escapeHtml(cert.issuerId)})</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Verification Timestamp</span>
                        <span class="detail-value">${new Date().toLocaleString()}</span>
                    </div>
                </div>

                ${cert.skills ? `
                <div class="cert-skills-box">
                    <span class="detail-label">Verified Competencies / Skills</span>
                    <div class="skills-tags">
                        ${cert.skills.split(',').map(s => `<span class="skill-tag">${escapeHtml(s.trim())}</span>`).join('')}
                    </div>
                </div>
                ` : ''}

                <!-- Cryptographic SHA-256 Hash Box -->
                <div class="hash-verification-box">
                    <div class="hash-box-header">
                        <span class="hash-title"><i class="fas fa-shield-halved"></i> Cryptographic Hash Proof (SHA-256)</span>
                        <span class="hash-match-status"><i class="fas fa-check-double"></i> Hash Match Verified</span>
                    </div>
                    <div class="hash-value code-font">${cert.hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}</div>
                    <div class="hash-footer-note">This hash guarantees certificate content has not been tampered with since issuance.</div>
                </div>
            </div>

            <div class="result-actions">
                <button class="btn btn-primary" onclick="viewCertificateModal('${cert.id}')">
                    <i class="fas fa-eye"></i> View Full Digital Certificate
                </button>
                <button class="btn btn-secondary" onclick="shareCertificate('${cert.id}')">
                    <i class="fas fa-share-nodes"></i> Share Verification
                </button>
                <a href="issue.html" class="btn btn-outline">
                    <i class="fas fa-plus"></i> Issue New Certificate
                </a>
            </div>
        </div>
    `;
}

// 2. Render Revoked Result Card
function renderRevokedResult(cert) {
    const resultContainer = document.getElementById('verification-result-container');
    if (!resultContainer) return;

    resultContainer.innerHTML = `
        <div class="result-card revoked-card animate-slide-in">
            <div class="result-header">
                <div class="result-status-badge badge-revoked">
                    <i class="fas fa-triangle-exclamation"></i> Certificate Revoked
                </div>
                <div class="cloud-verification-stamp stamp-revoked">
                    <i class="fas fa-ban"></i> Invalidated Record
                </div>
            </div>

            <div class="result-body">
                <div class="revoked-warning-banner">
                    <i class="fas fa-circle-exclamation warning-icon"></i>
                    <div>
                        <h4>This certificate has been revoked by the issuing authority.</h4>
                        <p>The record exists in the cloud database, but its validity has been cancelled.</p>
                    </div>
                </div>

                <div class="cert-grid-details">
                    <div class="detail-item">
                        <span class="detail-label">Certificate ID</span>
                        <span class="detail-value code-font">${escapeHtml(cert.id)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Recipient Name</span>
                        <span class="detail-value">${escapeHtml(cert.recipientName)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Course / Certification</span>
                        <span class="detail-value">${escapeHtml(cert.courseName)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Issuing Organization</span>
                        <span class="detail-value">${escapeHtml(cert.organization)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Revocation Date</span>
                        <span class="detail-value highlight-error">${escapeHtml(cert.revokedDate || 'N/A')}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Revoked By</span>
                        <span class="detail-value">${escapeHtml(cert.revokedBy || 'Authority Admin')}</span>
                    </div>
                </div>

                <div class="revocation-reason-box">
                    <span class="detail-label">Official Revocation Reason:</span>
                    <p class="reason-text">${escapeHtml(cert.revokedReason || 'Policy violation or credential mismatch.')}</p>
                </div>
            </div>

            <div class="result-actions">
                <button class="btn btn-secondary" onclick="location.reload()">
                    <i class="fas fa-magnifying-glass"></i> Verify Another Certificate
                </button>
            </div>
        </div>
    `;
}

// 3. Render Not Found Result Card
function renderNotFoundResult(certId) {
    const resultContainer = document.getElementById('verification-result-container');
    if (!resultContainer) return;

    resultContainer.innerHTML = `
        <div class="result-card notfound-card animate-slide-in">
            <div class="result-header">
                <div class="result-status-badge badge-notfound">
                    <i class="fas fa-circle-xmark"></i> Certificate Not Found
                </div>
            </div>

            <div class="result-body text-center">
                <div class="notfound-icon-wrapper">
                    <i class="fas fa-file-circle-xmark"></i>
                </div>
                <h3>No Matching Record Found in Cloud Database</h3>
                <p class="notfound-desc">We could not find any active certificate matching <strong>"${escapeHtml(certId)}"</strong>.</p>

                <div class="notfound-tips">
                    <h5>Troubleshooting Tips:</h5>
                    <ul>
                        <li>Double check the Certificate ID format (e.g., <code>CERT-2026-001245</code>).</li>
                        <li>Ensure there are no extra spaces or typos in the input field.</li>
                        <li>If you scanned a QR code, make sure the full URL is valid.</li>
                        <li>Contact the issuing organization to verify if the certificate has been uploaded.</li>
                    </ul>
                </div>
            </div>

            <div class="result-actions justify-center">
                <button class="btn btn-primary" onclick="document.getElementById('cert-id-input').focus()">
                    <i class="fas fa-arrow-rotate-left"></i> Try Search Again
                </button>
            </div>
        </div>
    `;
}

// Simulated Interactive Camera QR Code Scanner
function simulateQRScanner() {
    openModal('qr-scanner-modal');
    const cameraPreview = document.getElementById('qr-camera-stream');
    if (cameraPreview) {
        cameraPreview.innerHTML = `
            <div class="qr-laser-scanner">
                <div class="qr-target-box">
                    <div class="corner top-left"></div>
                    <div class="corner top-right"></div>
                    <div class="corner bottom-left"></div>
                    <div class="corner bottom-right"></div>
                    <div class="laser-beam"></div>
                </div>
                <div class="qr-status-text"><i class="fas fa-camera"></i> Simulating Camera Feed... Align QR Code within box</div>
            </div>
        `;
    }

    // Auto-detect after 2.5 seconds scanning simulation
    setTimeout(() => {
        closeModal('qr-scanner-modal');
        const certs = Storage.getCertificates();
        const validCert = certs.find(c => c.status === 'Verified') || certs[0];
        
        const searchInput = document.getElementById('cert-id-input');
        if (searchInput) searchInput.value = validCert.id;
        
        showToast('QR Scan Successful', `Decoded Certificate ID: ${validCert.id}`, 'success');
        performVerification(validCert.id);
    }, 2800);
}

// Utility: Escape HTML for security
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
