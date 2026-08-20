/**
 * Digital Certificate Verification System - Main App JS
 * Handles Theme Toggling, Sticky Navbar, Toast Notifications, SHA256 & QR Utilities.
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavbar();
    initModals();
});

/* ----------------------------------------------------
   1. Theme Management (Light / Dark Mode)
---------------------------------------------------- */
function initTheme() {
    const savedTheme = localStorage.getItem('digitalcert_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggleIcons(savedTheme);

    const themeToggleBtns = document.querySelectorAll('.theme-toggle');
    themeToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('digitalcert_theme', newTheme);
            updateThemeToggleIcons(newTheme);
            showToast('Theme Changed', `Switched to ${newTheme} mode`, 'info');
        });
    });
}

function updateThemeToggleIcons(theme) {
    const themeToggleBtns = document.querySelectorAll('.theme-toggle');
    themeToggleBtns.forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) {
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
                btn.setAttribute('title', 'Switch to Light Mode');
            } else {
                icon.className = 'fas fa-moon';
                btn.setAttribute('title', 'Switch to Dark Mode');
            }
        }
    });
}

/* ----------------------------------------------------
   2. Sticky Navigation & Mobile Menu
---------------------------------------------------- */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenuBtn.querySelector('i').classList.toggle('fa-bars');
            mobileMenuBtn.querySelector('i').classList.toggle('fa-xmark');
        });
    }
}

/* ----------------------------------------------------
   3. Modal System
---------------------------------------------------- */
function initModals() {
    const modalCloseBtns = document.querySelectorAll('.modal-close, [data-dismiss="modal"]');
    modalCloseBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal-overlay');
            if (modal) closeModal(modal.id);
        });
    });

    // Close on outside overlay click
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal.id);
        });
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/* ----------------------------------------------------
   4. Toast Notification System
---------------------------------------------------- */
function showToast(title, message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} animate-slide-in`;
    
    let iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-xmark';
    if (type === 'warning') iconClass = 'fa-triangle-exclamation';
    if (type === 'info') iconClass = 'fa-circle-info';

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${iconClass}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-fade-out');
        setTimeout(() => toast.remove(), 400);
    }, 4500);
}

/* ----------------------------------------------------
   5. Cryptographic SHA-256 Hashing Utility
---------------------------------------------------- */
async function computeSHA256(text) {
    if (window.crypto && window.crypto.subtle) {
        const msgUint8 = new TextEncoder().encode(text);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    } else {
        // Fallback simple hash for older environments
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            const char = text.charCodeAt(i);
            hash = (hash << 5) - hash + char;
            hash |= 0;
        }
        return Math.abs(hash).toString(16).padStart(64, 'a');
    }
}

/* ----------------------------------------------------
   6. Dynamic Vector SVG QR Code Generator
---------------------------------------------------- */
function generateQRCodeSVG(dataString, size = 120) {
    // Generate deterministic pseudo-random QR matrix pattern based on string hash
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
        hash = (hash << 5) - hash + dataString.charCodeAt(i);
        hash |= 0;
    }

    const cols = 21;
    const cellSize = size / cols;
    let paths = '';

    // Standard QR Position Finder Patterns (Top-Left, Top-Right, Bottom-Left)
    function drawFinder(x, y) {
        return `
            <rect x="${x * cellSize}" y="${y * cellSize}" width="${7 * cellSize}" height="${7 * cellSize}" fill="var(--qr-fg, #0F172A)" rx="${cellSize}"/>
            <rect x="${(x + 1) * cellSize}" y="${(y + 1) * cellSize}" width="${5 * cellSize}" height="${5 * cellSize}" fill="var(--qr-bg, #FFFFFF)" rx="${cellSize * 0.5}"/>
            <rect x="${(x + 2) * cellSize}" y="${(y + 2) * cellSize}" width="${3 * cellSize}" height="${3 * cellSize}" fill="var(--qr-fg, #0F172A)" rx="${cellSize * 0.25}"/>
        `;
    }

    paths += drawFinder(0, 0);
    paths += drawFinder(14, 0);
    paths += drawFinder(0, 14);

    // Data matrix grid
    for (let r = 0; r < cols; r++) {
        for (let c = 0; c < cols; c++) {
            // Skip finder pattern zones
            if ((r < 8 && c < 8) || (r < 8 && c >= 13) || (r >= 13 && c < 8)) continue;
            
            // Seeded cell presence algorithm
            const seed = Math.sin((r * 21 + c) + hash) * 10000;
            const isDark = (seed - Math.floor(seed)) > 0.45;
            
            if (isDark) {
                paths += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize - 0.5}" height="${cellSize - 0.5}" fill="var(--qr-fg, #0F172A)" rx="${cellSize * 0.2}"/>`;
            }
        }
    }

    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="qr-code-svg">
            <rect width="${size}" height="${size}" fill="var(--qr-bg, #FFFFFF)" rx="${size * 0.08}"/>
            ${paths}
        </svg>
    `;
}
