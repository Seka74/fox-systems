/**
 * FOX Systems — Electric Circuit Canvas, Crisp Brand SVGs, Reviews & Dynamic Catalog Renderer
 */
(() => {
    // Official Brand & System Crisp Vector SVGs
    const SVGS = {
        whatsapp: `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.47-8.43zM12.08 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/></svg>`,
        download: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        bolt: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>`,
        star: `<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
        pos: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M7 8h4M7 12h10"/></svg>`,
        cafe: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
        cyber: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="4"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
        mobile: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/><path d="M9 7h6M9 11h4"/></svg>`,
        gym: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/></svg>`,
        center: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
        clinic: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`,
        salon: `<svg class="svg-ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
    };

    // 1. Mobile Drawer Toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => drawer.classList.toggle('open'));
        drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('open')));
    }

    // 2. Electric Circuit Board Canvas Animation
    const canvas = document.getElementById('circuit-bg');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let w = 0, h = 0;
        const nodes = [];
        const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
        window.addEventListener('resize', resize);
        resize();

        const NODE_COUNT = window.innerWidth < 700 ? 28 : 48;
        for (let i = 0; i < NODE_COUNT; i++) {
            nodes.push({
                x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.42, vy: (Math.random() - 0.5) * 0.42,
                color: i % 2 === 0 ? '#ff6b2b' : '#00e5ff',
                r: 2 + Math.random() * 1.8,
            });
        }
        function draw() {
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                a.x += a.vx; a.y += a.vy;
                if (a.x < 0 || a.x > w) a.vx *= -1;
                if (a.y < 0 || a.y > h) a.vy *= -1;
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < 150) {
                        const alpha = (1 - dist / 150) * 0.25;
                        ctx.strokeStyle = a.color === '#ff6b2b' ? `rgba(255, 107, 43, ${alpha})` : `rgba(0, 229, 255, ${alpha})`;
                        ctx.lineWidth = 1.1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = a.color;
                ctx.shadowBlur = 12; ctx.shadowColor = a.color;
                ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            }
            requestAnimationFrame(draw);
        }
        draw();
    }

    // 3. Render Dynamic Systems, Reviews, and Upcoming from systems-data.js
    const catalog = window.FOX_CATALOG;
    if (!catalog) return;

    const countEl = document.getElementById('stat-systems-count');
    if (countEl) countEl.textContent = `+${catalog.liveSystems.length}`;

    let activeCat = 'all';
    function renderSystems() {
        const grid = document.getElementById('systems-grid');
        if (!grid) return;
        const list = catalog.liveSystems.filter(s => activeCat === 'all' || s.category === activeCat);
        grid.innerHTML = list.map(s => `
            <article class="sys-card" style="--card-accent: ${s.accent};">
                <div class="sys-top">
                    <div class="sys-ico">${SVGS[s.iconKey] || SVGS.pos}</div>
                    <span class="sys-badge">${s.badge}</span>
                </div>
                <h3 class="sys-title">${s.title}</h3>
                <div class="sys-sub">${s.subtitle}</div>
                <p class="sys-desc">${s.desc}</p>
                <ul class="sys-feats">
                    ${s.features.map(f => `<li>${SVGS.bolt}<span>${f}</span></li>`).join('')}
                </ul>
                <div class="sys-btns">
                    <a href="${s.downloadPage}" target="_blank" class="btn-neon btn-orange">${SVGS.download} تحميل وتجربة 24 ساعة</a>
                    <a href="https://wa.me/${catalog.brand.whatsapp}?text=${encodeURIComponent(s.waText)}" target="_blank" class="btn-neon btn-wa">${SVGS.whatsapp} تفعيل واتساب</a>
                </div>
            </article>
        `).join('');
    }

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCat = btn.dataset.cat;
            renderSystems();
        });
    });

    const revGrid = document.getElementById('reviews-grid');
    if (revGrid && catalog.reviews) {
        revGrid.innerHTML = catalog.reviews.map(r => `
            <article class="review-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div class="rev-stars">${SVGS.star.repeat(r.rating || 5)}</div>
                    <span class="rev-verified">✓ عميل موثق</span>
                </div>
                <p class="rev-text">"${r.text}"</p>
                <div class="rev-author">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="rev-avatar">${r.initials}</div>
                        <div>
                            <div style="font-weight:900; font-size:14.5px; color:#fff;">${r.name}</div>
                            <div style="font-size:12px; color:var(--muted);">${r.role}</div>
                        </div>
                    </div>
                    <span style="font-family:var(--font-tech); font-size:10.5px; color:var(--cyan); font-weight:800;">${r.system}</span>
                </div>
            </article>
        `).join('');
    }

    const upGrid = document.getElementById('upcoming-grid');
    if (upGrid && catalog.upcomingSystems) {
        upGrid.innerHTML = catalog.upcomingSystems.map(u => `
            <div class="up-card">
                <div class="tech-ico-box" style="margin:0 auto 12px; color:var(--purple); border-color:var(--purple);">${SVGS[u.iconKey] || SVGS.pos}</div>
                <h3 style="font-family:var(--font-tech); font-size:17px; font-weight:900; margin-bottom:6px; direction:ltr;">${u.title}</h3>
                <p style="font-size:13px; color:var(--muted); margin-bottom:14px;">${u.desc}</p>
                <a href="https://wa.me/${catalog.brand.whatsapp}?text=${encodeURIComponent(`السلام عليكم م/ السيد علام، مهتم بحجز نظام ${u.title} أول ما ينزل`)}" target="_blank" class="btn-neon btn-ghost" style="padding:8px 14px; min-height:40px; font-size:13px;">${SVGS.whatsapp} احجز نسختك مبكراً</a>
            </div>
        `).join('');
    }

    renderSystems();
})();
