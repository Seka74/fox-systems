/**
 * FOX Systems Store v4 — Amazon/Wuilt Tech + Neon Electric Circuit + English Digits + Dynamic Per-Tier Features + Bulletproof Auth
 */
(function () {
    let catalog = JSON.parse(JSON.stringify(window.FOX_CATALOG || {}));
    let cardTiers = {};
    let activeCat = 'all';
    let cart = JSON.parse(localStorage.getItem('fox_store_cart') || '[]');
    let coupon = null;
    let currentUser = null;
    let fbAuth = null, fbDb = null;

    const num = (n) => Number(n || 0).toLocaleString('en-US');

    const TIER_EXTRAS = {
        basic: [
            { text: 'تشغيل أوفلاين 100% على جهاز واحد مدى الحياة', cls: '' },
            { text: 'نسخ احتياطي يومي تلقائي على الجهاز + سجل رقابة محمي', cls: '' },
        ],
        pro: [
            { text: '⚡ ربط أكتر من جهاز/موبايل على الواي فاي الداخلي (LAN Multi-PC)', cls: 'tier-extra-li' },
            { text: '☁️ نسخ احتياطي تلقائي على Google Drive أو بارتشن D: + استعادة فورية', cls: 'tier-extra-li' },
            { text: '📲 بوت تليجرام: تنبيهات فورية ضد الحذف والتلاعب + نسخة يومية', cls: 'tier-extra-li' },
            { text: '⏰ جدولة فتح وتبديل الورديات تلقائياً بالمواعيد (Auto-Shifts)', cls: 'tier-extra-li' },
        ],
        vip: [
            { text: '⚡ كل مزايا باقة PRO بالكامل (LAN + Google Drive + تليجرام + ورديات تلقائية)', cls: 'tier-extra-li' },
            { text: '👑 بوابة FOX Live المستقلة: متابعة لايف كل 5 ثواني من موبايلك في أي مكان', cls: 'tier-vip-li' },
            { text: '🧾 فتح تفاصيل كل فاتورة وأكشن (الأصناف، الخصم، العميل، الكاشير) من الموبايل', cls: 'tier-vip-li' },
            { text: '🎨 تأسيس أولي وتصميم خاص للفاتورة/الروشتة + أولوية دعم فني VIP', cls: 'tier-vip-li' },
        ],
    };

    function initFirebase() {
        const cfg = window.FOX_FIREBASE_CONFIG;
        if (cfg?.enabled && cfg.config?.apiKey && window.firebase) {
            if (!firebase.apps.length) firebase.initializeApp(cfg.config);
            fbAuth = firebase.auth();
            fbDb = firebase.firestore();
            fbAuth.getRedirectResult().catch(() => {});
            fbAuth.onAuthStateChanged(async (u) => {
                if (u) {
                    currentUser = { uid: u.uid, name: u.displayName || u.email.split('@')[0], email: u.email, provider: u.providerData?.[0]?.providerId || 'email' };
                    try { await fbDb.collection('users').doc(u.uid).set({ ...currentUser, lastSeen: new Date().toISOString() }, { merge: true }); } catch {}
                } else currentUser = null;
                updateAuthUI();
            });
            fbDb.collection('store_config').doc('catalog').onSnapshot((snap) => {
                if (snap.exists) {
                    const d = snap.data();
                    if (d.announcement !== undefined) catalog.announcement = d.announcement;
                    if (Array.isArray(d.liveSystems) && d.liveSystems.length) catalog.liveSystems = d.liveSystems;
                    if (Array.isArray(d.coupons)) catalog.coupons = d.coupons;
                    if (Array.isArray(d.hardwareItems)) catalog.hardwareItems = d.hardwareItems;
                    if (d.hardwareEnabled !== undefined) catalog.hardwareEnabled = d.hardwareEnabled;
                    renderStore();
                }
            });
        }
    }

    function updateAuthUI() {
        const btn = document.getElementById('btn-auth');
        const admBtn = document.getElementById('btn-admin');
        const isAdmin = currentUser && currentUser.email?.toLowerCase() === (window.FOX_FIREBASE_CONFIG?.adminEmail || '').toLowerCase();
        if (currentUser) {
            btn.textContent = `👤 ${currentUser.name.split(' ')[0]}`;
            document.getElementById('auth-logged-in').classList.remove('hidden');
            document.getElementById('auth-guest').classList.add('hidden');
            document.getElementById('u-name').textContent = currentUser.name;
            document.getElementById('u-email').textContent = currentUser.email;
            document.getElementById('u-admin-btn').classList.toggle('hidden', !isAdmin);
            loadUserOrders();
        } else {
            btn.textContent = '🔐 تسجيل الدخول';
            document.getElementById('auth-logged-in').classList.add('hidden');
            document.getElementById('auth-guest').classList.remove('hidden');
        }
        admBtn.classList.toggle('hidden', !isAdmin);
    }

    async function loadUserOrders() {
        const box = document.getElementById('u-orders'); if (!box || !currentUser) return;
        let list = [];
        if (fbDb) {
            try {
                const snap = await fbDb.collection('orders').where('customerEmail', '==', currentUser.email).limit(20).get();
                list = snap.docs.map(d => d.data());
            } catch {}
        }
        box.innerHTML = list.map(o => `<div style="padding:8px;background:#081020;border-radius:8px;margin-bottom:6px;"><strong>${o.orderNo}</strong> — <span style="color:#00e676;font-family:var(--mono);">${num(o.total)} ج.م</span> <small>(${o.status})</small></div>`).join('') || '<div style="color:#64748b;">لا توجد طلبات مسجلة بهذا الإيميل بعد</div>';
    }

    window.renderStore = () => {
        const q = (document.getElementById('store-search')?.value || '').toLowerCase().trim();
        document.getElementById('promo-ribbon').textContent = catalog.announcement || '';
        document.getElementById('st-cnt').textContent = `${(catalog.liveSystems || []).length}+`;

        const sysList = (catalog.liveSystems || []).filter(s => {
            const catOk = activeCat === 'all' || s.category === activeCat;
            const qOk = !q || `${s.title} ${s.subtitle} ${s.desc}`.toLowerCase().includes(q);
            return catOk && qOk;
        });

        document.getElementById('systems-grid').innerHTML = sysList.map(s => {
            const t = cardTiers[s.id] || 'pro';
            const price = Number(s.prices?.[t] || 3000);
            const oldP = Number(s.oldPrices?.[t] || 0);
            const discPct = oldP > price ? Math.round(((oldP - price) / oldP) * 100) : 0;
            const baseFeats = (s.features || []).slice(0, t === 'basic' ? 4 : 2).map(f => `<li>${f}</li>`).join('');
            const tierFeats = (TIER_EXTRAS[t] || []).map(x => `<li class="${x.cls}">${x.text}</li>`).join('');
            return `
            <article class="prod-card">
                ${discPct > 0 ? `<span class="disc-tag">-${discPct}%</span>` : ''}
                <div class="prod-cat">⚡ ${s.badge}</div>
                <h3>${s.title}</h3>
                <div class="prod-sub">${s.subtitle}</div>
                <div class="card-tiers">
                    <button class="ct-btn ${t==='basic'?'active':''}" data-t="basic" onclick="setCardTier('${s.id}','basic')">🥉 Basic</button>
                    <button class="ct-btn ${t==='pro'?'active':''}" data-t="pro" onclick="setCardTier('${s.id}','pro')">⚡ Pro</button>
                    <button class="ct-btn ${t==='vip'?'active':''}" data-t="vip" onclick="setCardTier('${s.id}','vip')">👑 VIP</button>
                </div>
                <div class="price-box">
                    <span class="p-now">${num(price)} ج.م</span>
                    ${oldP > price ? `<span class="p-old">بدل ${num(oldP)} ج.م</span>` : ''}
                </div>
                <ul class="feat-list">${baseFeats}${tierFeats}</ul>
                <div class="card-btns">
                    <button class="btn-main btn-orange" style="padding:9px 10px;font-size:13px;" onclick="addCart('${s.id}','system','${t}')">🛒 أضف للسلة</button>
                    <button class="btn-main btn-cyan" style="padding:9px 10px;font-size:13px;" onclick="downloadTrial('${s.id}','${s.title}','${s.downloadPage}')">⬇️ تجربة 24h</button>
                </div>
                <button class="btn-main btn-ghost" style="width:100%;margin-top:8px;padding:7px;font-size:12.5px;" onclick="openDetail('${s.id}')">🔍 مقارنة الباقات الثلاثة بالتفصيل</button>
            </article>`;
        }).join('') || '<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:30px;">لا توجد نتائج مطابقة للبحث</div>';

        const tm = catalog.tiersMeta || {};
        document.getElementById('tiers-grid').innerHTML = ['basic', 'pro', 'vip'].map(k => {
            const x = tm[k]; if (!x) return '';
            const extraList = (TIER_EXTRAS[k] || []).map(i => `<li class="${i.cls}">${i.text}</li>`).join('');
            return `<div class="rev-card" style="border-color:${x.color};"><h3 style="color:${x.color};font-family:var(--display);margin-bottom:6px;">${x.name}</h3><p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">${x.tagline}</p><ul class="feat-list">${extraList}</ul></div>`;
        }).join('');

        const hwSec = document.getElementById('hardware');
        if (catalog.hardwareEnabled === false) hwSec.classList.add('hidden');
        else {
            hwSec.classList.remove('hidden');
            const hwList = (catalog.hardwareItems || []).filter(h => h.available !== false && (!q || `${h.name} ${h.category} ${h.specs}`.toLowerCase().includes(q)));
            document.getElementById('hardware-grid').innerHTML = hwList.map(h => `
                <article class="prod-card">
                    <div class="prod-cat">🖨️ ${h.category}</div>
                    <h3>${h.name}</h3>
                    <div class="prod-sub">${h.specs || ''}</div>
                    <div class="price-box"><span class="p-now">${num(h.price)} ج.م</span>${h.oldPrice>h.price?`<span class="p-old">بدل ${num(h.oldPrice)} ج.م</span>`:''}</div>
                    <button class="btn-main btn-orange" style="width:100%;margin-top:auto;" onclick="addCart('${h.id}','hardware','hw')">🛒 أضف للسلة</button>
                </article>
            `).join('');
        }

        document.getElementById('specs-grid').innerHTML = (catalog.systemSpecs || []).map(sp => `<div class="spec-card" style="text-align:center;"><div style="font-size:30px;">${sp.icon}</div><div style="font-size:12.5px;color:var(--muted);">${sp.title}</div><strong style="color:var(--cyan);font-size:16px;display:block;margin:4px 0;font-family:var(--mono);">${sp.val}</strong><div style="font-size:12px;color:#cbd5e1;">${sp.note}</div></div>`).join('');
        document.getElementById('reviews-grid').innerHTML = (catalog.reviews || []).map(r => `<div class="rev-card"><div style="color:var(--gold);margin-bottom:6px;">${'★'.repeat(r.rating||5)}</div><p style="font-size:13.5px;color:#e2e8f0;margin-bottom:10px;">"${r.text}"</p><strong>${r.name}</strong><div style="font-size:12px;color:var(--muted);">${r.role} • ${r.system}</div></div>`).join('');
        document.getElementById('cart-cnt').textContent = cart.length;
    };

    window.setCardTier = (id, t) => { cardTiers[id] = t; renderStore(); };
    window.openDetail = (id) => {
        const s = (catalog.liveSystems || []).find(x => x.id === id); if (!s) return;
        document.getElementById('detail-body').innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h2 style="font-family:var(--display);color:var(--cyan);">${s.title}</h2><button style="background:none;border:none;color:#94a3b8;font-size:26px;cursor:pointer;" onclick="closeModal('detail-modal')">&times;</button></div>
            <p style="color:#cbd5e1;margin-bottom:12px;">${s.desc}</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:12px;">
                ${['basic','pro','vip'].map(t => {
                    const p = Number(s.prices?.[t]||0), op = Number(s.oldPrices?.[t]||0);
                    return `<div style="background:#081020;border:1.5px solid ${t==='vip'?'#fbbf24':t==='pro'?'#00e5ff':'#475569'};border-radius:14px;padding:12px;display:flex;flex-direction:column;">
                        <div style="font-weight:900;color:${t==='vip'?'#fbbf24':t==='pro'?'#00e5ff':'#cbd5e1'};text-align:center;">${t.toUpperCase()}</div>
                        <div style="font-family:var(--mono);font-size:18px;color:var(--green);text-align:center;margin:6px 0;">${num(p)} ج.م</div>
                        ${op>p?`<div style="font-size:11.5px;color:#64748b;text-decoration:line-through;text-align:center;margin-bottom:6px;">بدل ${num(op)} ج.م</div>`:''}
                        <ul class="feat-list" style="font-size:11.5px;">${(TIER_EXTRAS[t]||[]).map(x=>`<li class="${x.cls}">${x.text}</li>`).join('')}</ul>
                        <button class="btn-main btn-orange" style="width:100%;padding:7px;font-size:12px;margin-top:auto;" onclick="closeModal('detail-modal');addCart('${s.id}','system','${t}')">اطلب ${t.toUpperCase()}</button>
                    </div>`;
                }).join('')}
            </div>`;
        document.getElementById('detail-modal').classList.remove('hidden');
    };

    window.addCart = (id, kind, tier) => {
        if (kind === 'system') {
            const s = (catalog.liveSystems || []).find(x => x.id === id); if (!s) return;
            cart.push({ id, title: `${s.title} (${tier.toUpperCase()})`, price: Number(s.prices?.[tier] || 0) });
        } else {
            const h = (catalog.hardwareItems || []).find(x => x.id === id); if (!h) return;
            cart.push({ id, title: h.name, price: Number(h.price || 0) });
        }
        localStorage.setItem('fox_store_cart', JSON.stringify(cart));
        document.getElementById('cart-cnt').textContent = cart.length;
        openCart();
    };
    window.openCart = () => { renderCart(); document.getElementById('cart-drawer').classList.remove('hidden'); if (currentUser && !document.getElementById('co-name').value) document.getElementById('co-name').value = currentUser.name; };
    window.closeCart = () => document.getElementById('cart-drawer').classList.add('hidden');
    window.openAuth = () => { updateAuthUI(); document.getElementById('auth-modal').classList.remove('hidden'); };
    window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

    function renderCart() {
        const l = document.getElementById('cart-list'), sum = document.getElementById('cart-sum');
        if (!cart.length) { l.innerHTML = '<div style="text-align:center;color:#64748b;padding:30px;">السلة فارغة حالياً</div>'; sum.innerHTML = 'الإجمالي: <strong>0 ج.م</strong>'; return; }
        l.innerHTML = cart.map((x, i) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0e1a30;padding:10px;border-radius:10px;margin-bottom:8px;"><div><strong>${x.title}</strong><div style="color:var(--green);font-size:13px;font-family:var(--mono);">${num(x.price)} ج.م</div></div><button style="background:var(--red);color:#fff;border:none;border-radius:7px;padding:4px 9px;cursor:pointer;" onclick="cart.splice(${i},1);localStorage.setItem('fox_store_cart',JSON.stringify(cart));document.getElementById('cart-cnt').textContent=cart.length;renderCart()">حذف</button></div>`).join('');
        const sub = cart.reduce((a, b) => a + b.price, 0);
        const disc = coupon ? (coupon.type === 'percent' ? Math.round(sub * coupon.value / 100) : Math.min(sub, Number(coupon.value))) : 0;
        sum.innerHTML = `<div>المجموع: <strong class="font-mono">${num(sub)} ج.م</strong></div>${disc>0?`<div style="color:var(--gold);">خصم (${coupon.code}): <strong>-${num(disc)} ج.م</strong></div>`:''}<div style="font-size:17px;color:var(--green);margin-top:4px;">الإجمالي: <strong style="font-family:var(--mono);">${num(Math.max(0,sub-disc))} ج.م</strong></div>`;
    }
    window.applyCoupon = () => {
        const c = (document.getElementById('cp-in').value || '').trim().toUpperCase();
        coupon = (catalog.coupons || []).find(x => x.active !== false && x.code.toUpperCase() === c) || null;
        alert(coupon ? `تم تطبيق كوبون ${coupon.code} بنجاح!` : 'كوبون غير صالح');
        renderCart();
    };
    window.checkoutOrder = async () => {
        if (!cart.length) return alert('السلة فارغة!');
        const name = document.getElementById('co-name').value.trim(), phone = document.getElementById('co-phone').value.trim();
        if (!name || !phone) return alert('أدخل الاسم ورقم الواتساب');
        const sub = cart.reduce((a, b) => a + b.price, 0);
        const disc = coupon ? (coupon.type === 'percent' ? Math.round(sub * coupon.value / 100) : Math.min(sub, Number(coupon.value))) : 0;
        const total = Math.max(0, sub - disc);
        const orderNo = 'FOX-' + Math.floor(100000 + Math.random() * 900000);
        const obj = { orderNo, customerName: name, customerPhone: phone, customerEmail: currentUser?.email || 'زائر', items: cart, subtotal: sub, discount: disc, coupon: coupon?.code || '', total, paymentMethod: document.getElementById('co-pay').value, status: 'جديد', createdAt: new Date().toISOString() };
        if (fbDb) { try { await fbDb.collection('orders').doc(orderNo).set(obj); } catch {} }
        const msg = `السلام عليكم م/ السيد علام\nطلب جديد من متجر FOX Systems:\n• رقم الطلب: ${orderNo}\n• الاسم: ${name}\n• المنتجات:\n${cart.map(i=>`- ${i.title} (${num(i.price)} EGP)`).join('\n')}\n• الإجمالي: ${num(total)} EGP`;
        cart = []; coupon = null; localStorage.setItem('fox_store_cart', '[]'); closeCart(); renderStore();
        window.open(`https://wa.me/201558565832?text=${encodeURIComponent(msg)}`, '_blank');
    };
    window.downloadTrial = async (id, title, url) => {
        if (fbDb) { try { await fbDb.collection('downloads').add({ systemId: id, systemTitle: title, email: currentUser?.email || 'زائر', at: new Date().toISOString() }); } catch {} }
        window.open(url, '_blank');
    };

    // Bulletproof Google Auth (Direct synchronous popup trigger + clear diagnostics + redirect fallback)
    window.loginGoogle = () => {
        if (!fbAuth) return alert('Firebase غير مفعل');
        const prov = new firebase.auth.GoogleAuthProvider();
        prov.setCustomParameters({ prompt: 'select_account' });
        fbAuth.signInWithPopup(prov).then(() => {
            closeModal('auth-modal');
        }).catch((e) => {
            if (e.code === 'auth/popup-blocked') {
                fbAuth.signInWithRedirect(prov);
            } else if (e.code === 'auth/unauthorized-domain') {
                alert('تنبيه: أضف الدومين seka74.github.io في Firebase -> Authentication -> Settings -> Authorized domains');
            } else if (e.code === 'auth/popup-closed-by-user') {
                alert('تم إغلاق نافذة جوجل قبل إكمال الدخول. لو بتفتح من متصفح داخل فيسبوك/واتساب، افتح الموقع في Chrome أو سجّل بالإيميل وكلمة المرور بالأسفل.');
            } else {
                alert('خطأ في الدخول بجوجل: ' + e.message);
            }
        });
    };
    window.loginEmail = async (isNew) => {
        const email = document.getElementById('in-email').value.trim(), pass = document.getElementById('in-pass').value, name = document.getElementById('in-name').value.trim();
        if (!email || !pass) return alert('أدخل الإيميل وكلمة المرور');
        try {
            if (isNew) { const r = await fbAuth.createUserWithEmailAndPassword(email, pass); if (name) await r.user.updateProfile({ displayName: name }); }
            else await fbAuth.signInWithEmailAndPassword(email, pass);
            closeModal('auth-modal');
        } catch (e) { alert(e.message); }
    };
    window.signOut = async () => { if (fbAuth) await fbAuth.signOut(); closeModal('auth-modal'); };

    document.querySelectorAll('.f-pill').forEach(b => b.addEventListener('click', () => {
        activeCat = b.dataset.cat;
        document.querySelectorAll('.f-pill').forEach(x => x.classList.toggle('active', x === b));
        renderStore();
    }));

    // Electric Circuit Neon Background Animation
    const cvs = document.getElementById('circuit-bg');
    if (cvs) {
        const ctx = cvs.getContext('2d');
        const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
        resize(); window.addEventListener('resize', resize);
        const nodes = Array.from({ length: 40 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45 }));
        (function tick() {
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            for (const n of nodes) {
                n.x += n.vx; n.y += n.vy;
                if (n.x < 0 || n.x > cvs.width) n.vx *= -1;
                if (n.y < 0 || n.y > cvs.height) n.vy *= -1;
                ctx.fillStyle = 'rgba(0,229,255,0.5)'; ctx.beginPath(); ctx.arc(n.x, n.y, 1.9, 0, Math.PI * 2); ctx.fill();
            }
            for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
                const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
                if (d < 135) { ctx.strokeStyle = `rgba(0,229,255,${0.14 * (1 - d / 135)})`; ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke(); }
            }
            requestAnimationFrame(tick);
        })();
    }

    initFirebase();
    renderStore();
})();
