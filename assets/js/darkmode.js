/**
 * darkmode.js — Vaulta Theme Manager
 * Handles dark/light mode persistence, toggle button icons, and Tailwind dark class.
 */

(function () {
    'use strict';

    // ── 1. Apply saved theme immediately (before DOM paint to avoid flash) ──
    const saved = localStorage.getItem('vaulta-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : prefersDark !== false; // default dark

    if (isDark) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }

    // ── 2. Initialise toggles after DOM ready ──
    document.addEventListener('DOMContentLoaded', function () {
        const MOON = '🌙';
        const SUN = '☀️';

        // Find all toggle buttons (support multiple on the same page)
        const toggleBtns = document.querySelectorAll(
            '#darkModeToggle, #dark-mode-btn, [data-dark-toggle]'
        );

        function getTheme() {
            return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        }

        function setIcon(btn, theme) {
            if (!btn) return;
            const icon = btn.querySelector('[data-theme-icon]') || btn;
            const isDark = theme === 'dark';
            // If it's an <input type=checkbox> (profile page toggle)
            if (btn.type === 'checkbox') {
                btn.checked = isDark;
                return;
            }
            // Otherwise update text/icon content
            if (icon.tagName === 'BUTTON' || icon === btn) {
                btn.textContent = isDark ? MOON : SUN;
            }
        }

        function applyTheme(theme) {
            const html = document.documentElement;
            if (theme === 'dark') {
                html.classList.add('dark');
            } else {
                html.classList.remove('dark');
            }
            localStorage.setItem('vaulta-theme', theme);
            toggleBtns.forEach(btn => setIcon(btn, theme));
        }

        // Set initial icons
        toggleBtns.forEach(btn => setIcon(btn, getTheme()));

        // Wire up click / change events
        toggleBtns.forEach(btn => {
            if (btn.type === 'checkbox') {
                btn.addEventListener('change', function () {
                    applyTheme(this.checked ? 'dark' : 'light');
                });
            } else {
                btn.addEventListener('click', function () {
                    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
                });
            }
        });

        // ── 3. Top-bar dark mode button (dashboard/investments/transactions/profile) ──
        // These pages have a button with id="darkModeToggle" or a generic button
        // If a page doesn't have one of those, find any button containing 🌙 / ☀️
        const topBarBtns = document.querySelectorAll('button[id*="dark"], button[title*="dark"], button[title*="Dark"], button[aria-label*="dark"]');
        topBarBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
                setIcon(btn, getTheme());
            });
        });
    });
})();
