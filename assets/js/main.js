/**
 * main.js — Vaulta Core JavaScript
 * Features: animated counters, sidebar toggle, notification bell,
 * active nav detection, page transitions, scroll animations,
 * notification dropdown, password strength.
 */

(function () {
  'use strict';

  // ═══════════════════════════════════════════
  // 1. PAGE TRANSITION (fade in on load)
  // ═══════════════════════════════════════════
  (function initPageTransition() {
    // Inject CSS if not already present
    if (!document.getElementById('vaulta-transition-css')) {
      const style = document.createElement('style');
      style.id = 'vaulta-transition-css';
      style.textContent = `
        body { opacity: 0; transition: opacity 0.35s ease; }
        body.page-visible { opacity: 1; }
        .fade-up { opacity: 0; transform: translateY(24px); transition: opacity 0.5s ease, transform 0.5s ease; }
        .fade-up.visible { opacity: 1; transform: translateY(0); }
      `;
      document.head.appendChild(style);
    }

    // Show page after a brief delay (allows styles to paint)
    window.addEventListener('load', function () {
      requestAnimationFrame(() => {
        document.body.classList.add('page-visible');
      });
    });
  })();

  // ═══════════════════════════════════════════
  // 2. LOADING OVERLAY (1.5s splash screen)
  // ═══════════════════════════════════════════
  (function initLoadingScreen() {
    // Only show on first visit or forced pages
    if (document.querySelector('#vaulta-loader')) return;

    const loader = document.createElement('div');
    loader.id = 'vaulta-loader';
    loader.innerHTML = `
      <div style="
        position:fixed;inset:0;z-index:99999;
        background:#060B1A;
        display:flex;flex-direction:column;
        align-items:center;justify-content:center;
        transition:opacity 0.5s ease;
      ">
        <div style="text-align:center">
          <div style="
            font-size:3rem;font-weight:900;letter-spacing:-1px;
            font-family:'Space Grotesk','Inter',sans-serif;
            color:white;margin-bottom:8px;
          ">VAU<span style="color:#F59E0B;text-shadow:0 0 20px rgba(245,158,11,0.6)">$</span>LTA</div>
          <div style="color:#6B7280;font-size:0.75rem;letter-spacing:2px;margin-bottom:32px;">SECURE · GROW · SIMPLIFY</div>
          <div style="
            width:48px;height:48px;border-radius:50%;
            border:3px solid rgba(37,99,235,0.15);
            border-top-color:#2563EB;
            animation:vaultaSpin 0.8s linear infinite;
            margin:0 auto;
          "></div>
        </div>
      </div>
      <style>@keyframes vaultaSpin{to{transform:rotate(360deg)}}</style>
    `;
    document.body.insertBefore(loader, document.body.firstChild);

    // Hide after 1.5s
    setTimeout(function () {
      const el = loader.querySelector('div');
      if (el) {
        el.style.opacity = '0';
        setTimeout(() => loader.remove(), 500);
      }
    }, 1500);
  })();

  // ═══════════════════════════════════════════
  // 3. ACTIVE SIDEBAR LINK (by pathname)
  // ═══════════════════════════════════════════
  (function initActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-item[href], a.nav-item').forEach(link => {
      const href = (link.getAttribute('href') || '').split('/').pop();
      if (href === path) {
        link.classList.add('active');
      } else if (href !== '#' && href !== '') {
        link.classList.remove('active');
      }
    });
  })();

  document.addEventListener('DOMContentLoaded', function () {

    // ═══════════════════════════════════════════
    // 4. ANIMATED NUMBER COUNTERS
    // ═══════════════════════════════════════════
    function animateCounter(el) {
      const target = parseFloat(el.dataset.target || '0');
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 1500; // ms
      const start = performance.now();

      function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const value = target * easeOut(progress);
        el.textContent = prefix + value.toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
      requestAnimationFrame(step);
    }

    // Run counters visible on load immediately; others via IntersectionObserver
    const counterEls = document.querySelectorAll('[data-counter]');
    if (counterEls.length) {
      const counterObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      counterEls.forEach(el => counterObs.observe(el));
    }

    // ═══════════════════════════════════════════
    // 5. SCROLL-TRIGGERED FADE-UP ANIMATIONS
    // ═══════════════════════════════════════════
    const animateEls = document.querySelectorAll('[data-animate]');
    if (animateEls.length) {
      animateEls.forEach(el => el.classList.add('fade-up'));

      const animObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            animObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      animateEls.forEach(el => animObs.observe(el));
    }

    // ═══════════════════════════════════════════
    // 6. MOBILE SIDEBAR TOGGLE
    // ═══════════════════════════════════════════
    const sidebar = document.getElementById('sidebar');
    const openBtn = document.getElementById('openSidebar');
    const closeBtn = document.getElementById('closeSidebar');

    if (sidebar && openBtn) {
      openBtn.addEventListener('click', () => sidebar.classList.add('open'));
    }
    if (sidebar && closeBtn) {
      closeBtn.addEventListener('click', () => sidebar.classList.remove('open'));
    }
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function (e) {
      if (sidebar && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && e.target !== openBtn) {
          sidebar.classList.remove('open');
        }
      }
    });

    // ═══════════════════════════════════════════
    // 7. INDEX.HTML MOBILE MENU
    // ═══════════════════════════════════════════
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }

    // ═══════════════════════════════════════════
    // 8. NOTIFICATION BELL DROPDOWN
    // ═══════════════════════════════════════════
    (function initNotificationBell() {
      // Find notification bell button (has the badge with "3")
      const bellBtns = document.querySelectorAll('button:has(svg path[d*="M15 17h5"]), [data-bell]');

      // Build dropdown once
      function buildDropdown() {
        const el = document.createElement('div');
        el.id = 'notif-dropdown';
        el.style.cssText = `
          position:absolute;top:calc(100% + 8px);right:0;
          width:320px;z-index:1000;
          background:#0A0F2C;border:1px solid rgba(255,255,255,0.08);
          border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.5);
          overflow:hidden;display:none;
        `;
        el.innerHTML = `
          <div style="padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;justify-content:space-between;align-items:center;">
            <span style="color:white;font-weight:600;font-size:14px;">Notifications</span>
            <button onclick="this.closest('#notif-dropdown').style.display='none'" 
              style="color:#6B7280;font-size:11px;background:none;border:none;cursor:pointer;padding:2px 6px;border-radius:6px;"
              onmouseover="this.style.color='white'" onmouseout="this.style.color='#6B7280'">Mark all read</button>
          </div>
          ${[
            { icon: '📈', title: 'SIP Executed', body: 'HDFC Mid-Cap SIP of ₹3,000 debited', time: '2 min ago', dot: '#10B981' },
            { icon: '⚡', title: 'Market Alert', body: 'Nifty 50 crossed 22,500 — up +1.4%', time: '15 min ago', dot: '#F59E0B' },
            { icon: '💰', title: 'Dividend Credited', body: 'Infosys dividend ₹1,540 received', time: '1 hour ago', dot: '#2563EB' },
          ].map(n => `
            <div style="
              padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.04);
              display:flex;gap:12px;cursor:pointer;transition:background 0.15s;
            " onmouseover="this.style.background='rgba(255,255,255,0.03)'" onmouseout="this.style.background='none'">
              <div style="
                width:36px;height:36px;border-radius:10px;
                background:rgba(255,255,255,0.05);
                flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:16px;
              ">${n.icon}</div>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                  <p style="color:white;font-size:13px;font-weight:600;margin:0;">${n.title}</p>
                  <span style="color:#6B7280;font-size:10px;white-space:nowrap;margin-left:8px;">${n.time}</span>
                </div>
                <p style="color:#9CA3AF;font-size:12px;margin:2px 0 0;">${n.body}</p>
              </div>
              <div style="width:6px;height:6px;border-radius:50%;background:${n.dot};flex-shrink:0;margin-top:6px;"></div>
            </div>
          `).join('')}
          <div style="padding:12px 16px;text-align:center;">
            <a href="transactions.html" style="color:#2563EB;font-size:12px;font-weight:500;text-decoration:none;">
              View all activity →
            </a>
          </div>
        `;
        return el;
      }

      bellBtns.forEach(btn => {
        // Wrap in relative container
        if (btn.style.position !== 'relative') {
          btn.style.position = 'relative';
        }
        const dropdown = buildDropdown();
        btn.parentElement.style.position = 'relative';
        btn.parentElement.appendChild(dropdown);

        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const isVisible = dropdown.style.display === 'block';
          // Close all other dropdowns first
          document.querySelectorAll('#notif-dropdown').forEach(d => d.style.display = 'none');
          dropdown.style.display = isVisible ? 'none' : 'block';
        });
      });

      // Close on outside click
      document.addEventListener('click', () => {
        document.querySelectorAll('#notif-dropdown').forEach(d => d.style.display = 'none');
      });
    })();

    // ═══════════════════════════════════════════
    // 9. TRANSACTION TABLE FILTER + SEARCH
    //    (used on pages where filter-btn + txBody exist)
    // ═══════════════════════════════════════════
    (function initTableFilters() {
      const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
      const tbody = document.getElementById('txBody');
      if (!filterBtns.length || !tbody) return;

      let activeFilter = 'all';
      let searchQuery = '';

      function filterRows() {
        const rows = tbody.querySelectorAll('tr[data-type]');
        rows.forEach(row => {
          const type = row.dataset.type || '';
          const text = row.textContent.toLowerCase();
          const matchFilter = activeFilter === 'all' || type === activeFilter;
          const matchSearch = !searchQuery || text.includes(searchQuery);
          row.style.display = matchFilter && matchSearch ? '' : 'none';
        });
      }

      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeFilter = btn.dataset.filter;
          filterRows();
        });
      });

      const searchEl = document.getElementById('descSearch') || document.getElementById('topSearch');
      if (searchEl) {
        searchEl.addEventListener('input', function () {
          searchQuery = this.value.trim().toLowerCase();
          filterRows();
        });
      }
    })();

    // ═══════════════════════════════════════════
    // 10. PASSWORD STRENGTH (signup.html)
    // ═══════════════════════════════════════════
    (function initPasswordStrength() {
      const pwdInputs = document.querySelectorAll('input[type="password"][id*="pass"], input[type="password"][id*="pwd"], #password, #newPwd');
      pwdInputs.forEach(input => {
        // Find or create strength bar relative to input
        let bar = input.closest('form, .glass-card, div')?.querySelector('[id*="ps1"]');
        if (!bar && !input.dataset.strengthInit) {
          input.dataset.strengthInit = '1';
          const wrap = document.createElement('div');
          wrap.innerHTML = `
            <div style="display:flex;gap:4px;margin-top:8px;">
              <div id="_ps1" style="height:4px;flex:1;border-radius:4px;background:rgba(255,255,255,0.05);transition:background 0.2s"></div>
              <div id="_ps2" style="height:4px;flex:1;border-radius:4px;background:rgba(255,255,255,0.05);transition:background 0.2s"></div>
              <div id="_ps3" style="height:4px;flex:1;border-radius:4px;background:rgba(255,255,255,0.05);transition:background 0.2s"></div>
              <div id="_ps4" style="height:4px;flex:1;border-radius:4px;background:rgba(255,255,255,0.05);transition:background 0.2s"></div>
            </div>
            <p id="_psLabel" style="font-size:11px;color:#6B7280;margin-top:4px;">Enter a password</p>
          `;
          input.parentElement.insertAdjacentElement('afterend', wrap);
        }

        input.addEventListener('input', function () {
          const v = this.value;
          let score = 0;
          if (v.length >= 8) score++;
          if (/[A-Z]/.test(v)) score++;
          if (/[0-9]/.test(v)) score++;
          if (/[^A-Za-z0-9]/.test(v)) score++;

          const colors = ['#EF4444', '#F59E0B', '#F59E0B', '#10B981'];
          const labels = ['', 'Weak', 'Fair', 'Strong', 'Very Strong'];

          // Try both ID patterns
          ['ps', '_ps'].forEach(prefix => {
            [1, 2, 3, 4].forEach(i => {
              const el = document.getElementById(prefix + i);
              if (el) {
                el.style.background = i <= score ? colors[score - 1] : 'rgba(255,255,255,0.05)';
              }
            });
            const label = document.getElementById(prefix + 'Label');
            if (label) label.textContent = v ? (labels[score] || 'Very Strong') : 'Enter a password';
          });
        });
      });
    })();

    // ═══════════════════════════════════════════
    // 11. SMOOTH SCROLL for anchor links
    // ═══════════════════════════════════════════
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // ═══════════════════════════════════════════
    // 12. NAVBAR SCROLL EFFECT (index.html)
    // ═══════════════════════════════════════════
    const navbar = document.getElementById('main-navbar');
    if (navbar) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 20) {
          navbar.style.background = 'rgba(6,11,26,0.95)';
          navbar.style.backdropFilter = 'blur(16px)';
          navbar.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
        } else {
          navbar.style.background = '';
          navbar.style.backdropFilter = '';
          navbar.style.borderBottom = '';
        }
      }, { passive: true });
    }

  }); // end DOMContentLoaded
})();
