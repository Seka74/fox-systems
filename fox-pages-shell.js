/**
 * FOX Systems Multi-Page Shared Header & Footer Chrome
 * Ensures every dedicated page (tools, academy, hardware, partners, why-fox) has identical
 * vibrant neon header, active sub-nav link, footer, and floating WhatsApp/Facebook dock.
 */
(function () {
    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const links = [
        { href: './index.html',    label: '⚡ الرئيسية والأنظمة',            color: '' },
        { href: './tools.html',    label: '🎯 اختار سيستمك وحاسبة التوفير',  color: '#00f2ff' },
        { href: './why-fox.html',  label: '🔥 ليه FOX؟ والتحقق من الترخيص', color: '' },
        { href: './academy.html',  label: '🎓 أكاديمية FOX (يوتيوب)',        color: '#c084fc' },
        { href: './hardware.html', label: '🖨️ متجر الهاردوير',              color: '' },
        { href: './partners.html', label: '🤝 كن موزعاً (عمولة 25%)',        color: '#ff7a18' },
    ];

    const hdr = document.getElementById('fox-shared-header');
    if (hdr) {
        hdr.innerHTML = `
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
                    <a href="./index.html#systems" class="h-btn" style="border-color:rgba(0,242,255,0.45);color:#00f2ff;">⚡ تصفح الأنظمة</a>
                    <a href="https://wa.me/201558565832" target="_blank" class="h-btn h-btn-cart">💬 واتساب مباشر</a>
                </div>
            </div>
            <nav class="sub-nav">
                <div class="sub-nav-inner">
                    ${links.map(l => {
                        const active = page === l.href.replace('./', '') ? 'nav-active' : '';
                        return `<a href="${l.href}" class="${active}" ${l.color && !active ? `style="color:${l.color};"` : ''}>${l.label}</a>`;
                    }).join('')}
                </div>
            </nav>
        </header>`;
    }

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
})();
