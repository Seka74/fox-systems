/**
 * FOX Systems Multi-Page Shared Chrome v2
 * - Inserts <header class="store-header"> directly into .page-wrap so position:sticky NEVER breaks!
 * - Unified Cart counter across all 6 pages
 * - Automatic Breadcrumb bar on sub-pages
 * - Mobile Bottom App Bar + Floating Back-to-Top Neon Button on ALL 6 pages
 */
(function () {
    // 0. Global Marketer Referral Code Capture (?ref=CODE or ?code=CODE) — persists 30 days across ALL pages
    const REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;
    (function captureRef() {
        try {
            const sp = new URLSearchParams(location.search);
            const raw = (sp.get('ref') || sp.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
            if (raw && raw.length >= 2 && raw.length <= 24) {
                localStorage.setItem('fox_ref_code', raw);
                localStorage.setItem('fox_ref_ts', String(Date.now()));
            }
        } catch {}
    })();
    window.FOX_GET_REF = function () {
        try {
            const c = (localStorage.getItem('fox_ref_code') || '').trim().toUpperCase();
            const ts = Number(localStorage.getItem('fox_ref_ts') || 0);
            if (!c) return '';
            if (ts && (Date.now() - ts) > REF_TTL_MS) {
                localStorage.removeItem('fox_ref_code');
                localStorage.removeItem('fox_ref_ts');
                return '';
            }
            return c;
        } catch { return ''; }
    };
    window.FOX_CLEAR_REF = function () {
        try { localStorage.removeItem('fox_ref_code'); localStorage.removeItem('fox_ref_ts'); } catch {}
        document.getElementById('fox-ref-banner')?.remove();
    };

    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const cartCount = (() => { try { return JSON.parse(localStorage.getItem('fox_store_cart') || '[]').length; } catch { return 0; } })();

    const links = [
        { href: './index.html',      key: 'index.html',      ico: '⚡', short: 'الأنظمة',   label: '⚡ الرئيسية والأنظمة' },
        { href: './sandbox.html',    key: 'sandbox.html',    ico: '🎮', short: 'جرّب لايف', label: '🎮 جرّب الكاشير لايف' },
        { href: './calculator.html', key: 'calculator.html', ico: '🧮', short: 'الأسعار',   label: '🧮 حاسبة الأسعار والباقات' },
        { href: './tools.html',      key: 'tools.html',      ico: '🎯', short: 'اختار',     label: '🎯 اختار سيستمك وحاسبة التوفير' },
        { href: './why-fox.html',  key: 'why-fox.html',  ico: '🔥', short: 'ليه FOX',   label: '🔥 ليه FOX؟ والتحقق من الترخيص' },
        { href: './academy.html',  key: 'academy.html',  ico: '🎓', short: 'الأكاديمية', label: '🎓 أكاديمية FOX (يوتيوب)' },
        { href: './hardware.html', key: 'hardware.html', ico: '🖨️', short: 'هاردوير',   label: '🖨️ متجر الهاردوير' },
        { href: './partners.html', key: 'partners.html', ico: '🤝', short: 'الموزعين',  label: '🤝 كن موزعاً (عمولة 25%)' },
    ];

    const curLink = links.find(l => l.key === page) || links[0];

    // 1. Replace #fox-shared-header with direct children of .page-wrap (fixes sticky 100%!)
    const hdr = document.getElementById('fox-shared-header');
    if (hdr) {
        const frag = document.createElement('div');
        frag.innerHTML = `
        <div class="promo-bar">🔥 عرض خاص لفترة محدودة: خصم إضافي عند استخدام كوبون FOX20 + تجربة مجانية 24 ساعة بكل مزايا VIP!</div>
        <header class="store-header">
            <div class="header-main">
                <a href="./index.html" class="brand-link">
                    <img src="./assets/fox-logo.jpg" alt="FOX Systems" onerror="this.style.display='none'">
                    <div>
                        <div class="brand-name"><span class="o">FOX</span> <span class="c">Systems</span></div>
                        <div class="brand-tag">متجر الأنظمة والهاردوير الرسمي</div>
                    </div>
                </a>
                <div style="flex:1;"></div>
                <div class="header-actions">
                    <a href="./index.html?openCart=1" class="h-btn h-btn-cart">🛒 السلة <span class="cart-pill">${cartCount}</span></a>
                    <a href="https://wa.me/201558565832" target="_blank" class="h-btn" style="border-color:rgba(0,245,155,0.5);color:#00f59b;">💬 واتساب</a>
                </div>
            </div>
            <nav class="sub-nav">
                <div class="sub-nav-inner">
                    ${links.map(l => `<a href="${l.href}" class="${page === l.key ? 'nav-active' : ''}">${l.label}</a>`).join('')}
                </div>
            </nav>
        </header>
        ${page !== 'index.html' ? `<div class="fox-breadcrumb"><a href="./index.html">🏠 الرئيسية</a><span>◀</span><span style="color:#fff;">${curLink.label}</span></div>` : ''}`;
        const parent = hdr.parentNode;
        while (frag.firstChild) parent.insertBefore(frag.firstChild, hdr);
        hdr.remove();
    }

    // 2. Shared Footer + Floating WhatsApp/FB Dock on sub-pages
    const ftr = document.getElementById('fox-shared-footer');
    if (ftr) {
        ftr.innerHTML = `
        <footer class="footer">
            <div class="container">
                <img src="./assets/fox-logo.jpg" style="width:64px; height:64px; border-radius:50%; border:2px solid var(--cyan); margin-bottom:10px;" onerror="this.style.display='none'">
                <h2 style="font-family:var(--display); margin-bottom:6px;">تواصل مباشر مع م / السيد علام — FOX Systems</h2>
                <p style="color:var(--muted); margin-bottom:16px;">واتساب: 01558565832 • دعم فني وتفعيل فوري وتجربة مجانية 24 ساعة</p>
                <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:18px;">
                    <a href="https://wa.me/201558565832" target="_blank" class="btn-main btn-wa">💬 واتساب مباشر</a>
                    <a href="https://www.facebook.com/elsayed.allam.33633" target="_blank" class="btn-main btn-cyan">📘 صفحة الفيسبوك</a>
                    <a href="./index.html" class="btn-main btn-ghost">🏠 العودة للمتجر الرئيسي</a>
                </div>
                <div style="font-size:12px; color:#64748b;">© 2026 FOX Systems Store — جميع الحقوق محفوظة</div>
            </div>
        </footer>
        <div class="dock">
            <a href="https://wa.me/201558565832" target="_blank" class="wa float-anim" title="واتساب م/ السيد علام"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.5 0 .16 5.34.16 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.47-8.43zM12.08 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/></svg></a>
            <a href="https://www.facebook.com/elsayed.allam.33633" target="_blank" class="fb" title="فيسبوك FOX Systems"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z"/></svg></a>
        </div>`;
    }

    // 3. Mobile Bottom App Bar (ALL 6 pages!)
    if (!document.querySelector('.mobile-app-bar')) {
        const mobLinks = [links[0], links[1], links[3], links[4], links[5]];
        const bar = document.createElement('nav');
        bar.className = 'mobile-app-bar';
        bar.innerHTML = mobLinks.map(l => `<a href="${l.href}" class="${page === l.key ? 'm-active' : ''}"><span class="ico">${l.ico}</span><span>${l.short}</span></a>`).join('');
        document.body.appendChild(bar);
    }

    // 4. Floating Neon Back-to-Top Button (ALL 6 pages!)
    if (!document.getElementById('fox-top-btn')) {
        const b = document.createElement('button');
        b.id = 'fox-top-btn';
        b.className = 'fox-top-btn';
        b.title = 'الصعود للأعلى';
        b.innerHTML = '↑';
        b.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
        document.body.appendChild(b);
        window.addEventListener('scroll', () => { b.classList.toggle('show', window.scrollY > 340); }, { passive: true });
    }

    // 5. Active Partner Referral Banner (shown on any page when ?ref=CODE is stored)
    const activeRef = window.FOX_GET_REF();
    if (activeRef && !document.getElementById('fox-ref-banner')) {
        const refBar = document.createElement('div');
        refBar.id = 'fox-ref-banner';
        refBar.style.cssText = 'background:linear-gradient(90deg,rgba(0,245,155,0.16),rgba(0,229,255,0.14));border-bottom:1px solid rgba(0,245,155,0.45);color:#d1fae5;padding:7px 14px;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center;';
        refBar.innerHTML = `<span>🎁 كود خصم المسوّق <strong style="color:#00f59b;font-family:var(--mono,monospace);direction:ltr;display:inline-block;">${activeRef}</strong> مفعّل تلقائياً — خصم إضافي محفوظ على طلبك في السلة وحاسبة الأسعار!</span><button onclick="FOX_CLEAR_REF()" title="إلغاء الكود" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:6px;padding:1px 7px;cursor:pointer;font-size:12px;">×</button>`;
        const headerEl = document.querySelector('.store-header');
        if (headerEl && headerEl.parentNode) headerEl.parentNode.insertBefore(refBar, headerEl.nextSibling);
        else document.body.insertBefore(refBar, document.body.firstChild);
    }
})();
