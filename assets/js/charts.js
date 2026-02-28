/**
 * charts.js — Vaulta Chart.js Configurations
 * All charts check for canvas existence before initializing.
 */

// ─── Global Defaults ─────────────────────────────────────────────────────────
Chart.defaults.color = '#F9FAFB';
Chart.defaults.font.family = "'Inter', 'system-ui', sans-serif";
Chart.defaults.font.size = 12;

// ─── Brand Palette ────────────────────────────────────────────────────────────
const COLORS = {
    electric: '#2563EB',
    gold: '#F59E0B',
    success: '#10B981',
    purple: '#8B5CF6',
    pink: '#EC4899',
    textMuted: '#6B7280',
    cardBg: 'rgba(17,24,39,0)',
};

// ─── Shared Tooltip Theme ─────────────────────────────────────────────────────
const tooltipDefaults = {
    backgroundColor: 'rgba(11,17,43,0.92)',
    borderColor: 'rgba(37,99,235,0.3)',
    borderWidth: 1,
    titleColor: '#9CA3AF',
    bodyColor: '#F9FAFB',
    padding: 12,
    cornerRadius: 10,
    displayColors: false,
};

// ─── Helper: Vertical Gradient Fill ──────────────────────────────────────────
function makeGradient(ctx, height, top, bottom) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    return grad;
}

// ─── Helper: Last N Month Labels ─────────────────────────────────────────────
function lastNMonths(n) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        result.push(months[d.getMonth()]);
    }
    return result;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. PORTFOLIO LINE CHART  (id: portfolioChart)
// ─────────────────────────────────────────────────────────────────────────────
(function initPortfolioChart() {
    const canvas = document.getElementById('portfolioChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const gradFill = makeGradient(ctx, 220,
        'rgba(37,99,235,0.30)',
        'rgba(37,99,235,0.00)'
    );

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
            datasets: [{
                label: 'Portfolio Value',
                data: [95000, 102000, 99500, 108000, 118000, 124500],
                borderColor: COLORS.electric,
                borderWidth: 2.5,
                backgroundColor: gradFill,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: COLORS.electric,
                pointBorderColor: '#0A0F2C',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointHoverBackgroundColor: '#fff',
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart',
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipDefaults,
                    callbacks: {
                        title: items => items[0].label,
                        label: item => '  ₹' + Number(item.raw).toLocaleString('en-IN'),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: { color: COLORS.textMuted, font: { size: 11 } },
                },
                y: {
                    grid: {
                        color: 'rgba(255,255,255,0.04)',
                        drawBorder: false,
                    },
                    border: { display: false },
                    ticks: {
                        color: COLORS.textMuted,
                        font: { size: 11 },
                        callback: v => '₹' + (v / 1000).toFixed(0) + 'K',
                    },
                },
            },
        },
    });
})();


// ─────────────────────────────────────────────────────────────────────────────
// 2. ASSET ALLOCATION DOUGHNUT  (id: allocationChart)
// ─────────────────────────────────────────────────────────────────────────────
(function initAllocationChart() {
    const canvas = document.getElementById('allocationChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Center text plugin (inline — no external dep)
    const centerTextPlugin = {
        id: 'centerText',
        afterDraw(chart) {
            const { ctx: c, chartArea: { top, bottom, left, right } } = chart;
            const cx = (left + right) / 2;
            const cy = (top + bottom) / 2;
            c.save();
            c.textAlign = 'center';
            c.textBaseline = 'middle';

            // Amount
            c.font = 'bold 18px Inter, system-ui';
            c.fillStyle = '#F9FAFB';
            c.fillText('₹1.24L', cx, cy - 8);

            // Label
            c.font = '11px Inter, system-ui';
            c.fillStyle = '#6B7280';
            c.fillText('Total', cx, cy + 12);

            c.restore();
        },
    };

    new Chart(ctx, {
        type: 'doughnut',
        plugins: [centerTextPlugin],
        data: {
            labels: ['Stocks', 'Mutual Funds', 'SIP', 'Crypto', 'FD'],
            datasets: [{
                data: [35, 30, 20, 10, 5],
                backgroundColor: [
                    COLORS.electric,
                    COLORS.gold,
                    COLORS.success,
                    COLORS.purple,
                    COLORS.pink,
                ],
                borderColor: '#0A0F2C',
                borderWidth: 3,
                hoverOffset: 12,
                hoverBorderColor: '#060B1A',
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            animation: {
                animateRotate: true,
                duration: 900,
                easing: 'easeInOutCubic',
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipDefaults,
                    callbacks: {
                        label: item => `  ${item.label}: ${item.raw}%`,
                    },
                },
            },
        },
    });
})();


// ─────────────────────────────────────────────────────────────────────────────
// 3. MONTHLY SIP BAR CHART  (id: sipChart) — investments.html
// ─────────────────────────────────────────────────────────────────────────────
(function initSipChart() {
    const canvas = document.getElementById('sipChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Gradient bar fill
    const barGrad = makeGradient(ctx, 240,
        'rgba(37,99,235,0.85)',
        'rgba(37,99,235,0.30)'
    );

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: lastNMonths(6),
            datasets: [{
                label: 'SIP Investment (₹)',
                data: [6000, 7000, 7000, 8000, 8000, 8000],
                backgroundColor: barGrad,
                borderRadius: 8,
                borderSkipped: false,
                barThickness: 32,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 900,
                easing: 'easeOutQuart',
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...tooltipDefaults,
                    callbacks: {
                        title: items => items[0].label,
                        label: item => '  ₹' + Number(item.raw).toLocaleString('en-IN'),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    border: { display: false },
                    ticks: { color: COLORS.textMuted, font: { size: 11 } },
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                    border: { display: false },
                    ticks: {
                        color: COLORS.textMuted,
                        font: { size: 11 },
                        callback: v => '₹' + (v / 1000) + 'K',
                    },
                    suggestedMin: 4000,
                },
            },
        },
    });
})();
