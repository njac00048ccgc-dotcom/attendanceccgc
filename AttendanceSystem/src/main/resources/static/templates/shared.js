// shared.js
// Calaca City Global College - A&E System
// Unified theme + session + notification handler

const API_URL = 'http://localhost:8080/api/';
const currentUser = JSON.parse(sessionStorage.getItem('aesUser'));

document.addEventListener('DOMContentLoaded', () => {
    // Redirect if no logged user
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // ==========================
    // 🎨 THEME SYSTEM
    // ==========================
    const THEME_KEY = 'aes_theme_pref';
    const themeBtn = document.getElementById('theme-toggle');

    // Apply theme instantly
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        document.body.classList.toggle('dark', theme === 'dark');
        localStorage.setItem(THEME_KEY, theme);
    }

    // Detect system or saved theme
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    applyTheme(initialTheme);

    // Toggle handler
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);

            // Animate icon rotation
            themeBtn.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], {
                duration: 400,
                easing: 'ease-in-out'
            });

            // Swap icon (sun / moon)
            const svg = themeBtn.querySelector('svg path');
            if (next === 'dark') {
                svg.setAttribute('d', 'M12 3a9 9 0 000 18 9 9 0 010-18z'); // moon
            } else {
                svg.setAttribute('d', 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.66 7.66l1.41 1.41M4.93 4.93l1.41 1.41M18.36 5.64l1.41-1.41M5.64 18.36l1.41-1.41'); // sun
            }
        });
    } else {
        console.warn('⚠️ Theme toggle button not found.');
    }

    // ==========================
    // 👤 USER DISPLAY
    // ==========================
    const nameEl = document.getElementById('user-name');
    if (nameEl) nameEl.textContent = currentUser.name;

    // ==========================
    // 🚪 LOGOUT
    // ==========================
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('aesUser');
            window.location.href = 'index.html';
        });
    }

    // ==========================
    // 🔔 NOTIFICATIONS
    // ==========================
    window.showNotification = function (message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const colors = {
            success: 'rgba(34,197,94,0.9)',
            error: 'rgba(239,68,68,0.9)',
            info: 'rgba(59,130,246,0.9)'
        };

        const notif = document.createElement('div');
        notif.style.cssText = `
            position: fixed;
            top: 1rem;
            right: 1rem;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 0.75rem 1.25rem;
            border-radius: 12px;
            box-shadow: 0 6px 18px rgba(0,0,0,0.15);
            z-index: 9999;
            font-weight: 600;
            opacity: 0;
            transform: translateY(-10px);
            transition: all 0.3s ease;
        `;
        notif.textContent = message;
        container.appendChild(notif);

        requestAnimationFrame(() => {
            notif.style.opacity = '1';
            notif.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            notif.style.opacity = '0';
            notif.style.transform = 'translateY(-10px)';
            setTimeout(() => notif.remove(), 300);
        }, 4000);
    };

    // ==========================
    // 🧩 ICON INIT
    // ==========================
    if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
});
