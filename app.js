/**
 * FOX Systems Store — 3-Tier E-Commerce Engine, Google Auth, Coupons, Hardware, Specs & Live Firestore Sync
 */
(function () {
    let catalog = JSON.parse(JSON.stringify(window.FOX_CATALOG || {}));
    let activeTier = 'basic';
    let activeCat = 'all';
    let cart = JSON.parse(localStorage.getItem('fox_store_cart') || '[]');
    let appliedCoupon = null;
    let currentUser = JSON.parse(localStorage.getItem('fox_demo_user') || 'null');
    let fbDb = null, fbAuth = null;

    // Load local CMS overrides (if admin edited locally before connecting Firebase)
    try {
        const localOverride = JSON.parse(localStorage.getItem('fox_cms_override') || 'null');
        if (localOverride) catalog = { ...catalog, ...localOverride };
    } catch {}

    // Initialize Firebase if enabled
    function initFirebase() {
        const cfg = window.FOX_FIREBASE_CONFIG;
        if (cfg?.enabled && cfg.config?.apiKey && window.firebase) {
            if (!firebase.apps.length) firebase.initializeApp(cfg.config);
            fbAuth = firebase.auth();
            fbDb = firebase.firestore();
            fbAuth.onAuthStateChanged(async (u) => {
                if (u) {
                    currentUser = { uid: u.uid, name: u.displayName || u.email.split('@')[0], email: u.email, provider: u.providerData?.[0]?.providerId || 'email' };
                    try {
                        await fbDb.collection('users').doc(u.uid).set({
                            name: currentUser.name, email: currentUser.email, provider: currentUser.provider,
                            lastSeen: new Date().toISOString(),
                        }, { merge: true });
                    } catch {}
                } else {
                    currentUser = null;
                }
                updateAuthUI();
            });
            // Load Live CMS Catalog from Firestore
            fbDb.collection('store_config').doc('catalog').onSnapshot((snap) => {
                if (snap.exists) {
                    const d = snap.data();
                    if (d.announcement !== undefined) catalog.announcement = d.announcement;
                    if (Array.isArray(d.liveSystems) && d.liveSystems.length) catalog.liveSystems = d.liveSystems;
                    if (Array.isArray(d.coupons)) catalog.coupons = d.coupons;
                    if (Array.isArray(d.hardwareItems)) catalog.hardwareItems = d.hardwareItems;
                    if (d.hardwareEnabled !== undefined) catalog.hardwareEnabled = d.hardwareEnabled;
                    renderAll();
                }
            });
        }
    }

    function updateAuthUI() {
        const btn = document.getElementById('btn-auth-nav');
        const adm = document.getElementById('btn-admin-nav');
        const isAdmin = currentUser && currentUser.email?.toLowerCase() === (window.FOX_FIREBASE_CONFIG?.adminEmail || '').toLowerCase();
        if (currentUser) {
            btn.textContent = `👤 ${currentUser.name.split(' ')[0]}`;
            document.getElementById('auth-signed-in-box')?.classList.remove('hidden');
            document.getElementById('auth-form-box')?.classList.add('hidden');
            document.getElementById('auth-user-name').textContent = currentUser.name;
            document.getElementById('auth-user-email').textContent = currentUser.email;
            document.getElementById('auth-admin-link')?.classList.toggle('hidden', !isAdmin);
        } else {
            btn.textContent = '🔐 دخول بجوجل';
            document.getElementById('auth-signed-in-box')?.classList.add('hidden');
            document.getElementById('auth-form-box')?.classList.remove('hidden');
        }
        adm?.classList.toggle('hidden', !isAdmin);
    }

    function renderAll() {
        const rib = document.getElementById('promo-ribbon');
        if (rib) rib.textContent = catalog.announcement || '';
        const statCnt = document.getElementById('stat-systems-count');
        if (statCnt) statCnt.textContent = `+${(catalog.liveSystems || []).length}`;
        renderTiersOverview();
        renderSystems();
        renderHardware();
        renderSpecs();
        renderReviews();
        renderUpcoming();
        updateCartBadge();
    }

    function renderTiersOverview() {
        const el = document.getElementById('tiers-cards-grid'); if (!el) return;
        const tm = catalog.tiersMeta || {};
        el.innerHTML = ['basic', 'pro', 'vip'].map(k => {
            const t = tm[k]; if (!t) return '';
            return `
            <div class="tier-card tier-${k}">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="font-family:var(--font-display); font-size:21px; color:${t.color};">${t.name}</h3>
                    <span class="sys-badge" style="border-color:${t.color}; color:${t.color};">${t.badge}</span>
                </div>
                <p style="font-size:13.5px; color:#cbd5e1; margin-bottom:14px;">${t.tagline}</p>
                <ul class="sys-features">${(t.perks || []).map(p => `<li>${p}</li>`).join('')}</ul>
                <button class="btn-neon ${k === 'vip' ? 'btn-orange' : k === 'pro' ? 'btn-cyan' : 'btn-fb'}" style="width:100%; justify-content:center; margin-top:14px;" onclick="selectGlobalTier('${k}')">عرض الأنظمة بباقة ${t.short}</button>
            </div>`;
        }).join('');
    }

    function renderSystems() {
        const grid = document.getElementById('systems-grid'); if (!grid) return;
        const list = (catalog.liveSystems || []).filter(s => activeCat === 'all' || s.category === activeCat);
        const tierInfo = catalog.tiersMeta?.[activeTier] || { short: 'Basic', color: '#00e5ff' };
        grid.innerHTML = list.map(s => {
            const price = s.prices?.[activeTier] || 3000;
            const oldP = s.oldPrices?.[activeTier] || 0;
            return `
            <article class="sys-card" style="--card-accent:${s.accent || '#00e5ff'};">
                <div class="sys-head">
                    <span class="sys-badge">${s.badge}</span>
                    <span class="sys-badge" style="border-color:${tierInfo.color}; color:${tierInfo.color};">باقة ${tierInfo.short}</span>
                </div>
                <h3>${s.title}</h3>
                <div class="sys-sub">${s.subtitle}</div>
                <p class="sys-desc">${s.desc}</p>
                <div class="price-row">
                    <span class="price-now">${price.toLocaleString('ar-EG')} ج.م</span>
                    ${oldP > price ? `<span class="price-old">${oldP.toLocaleString('ar-EG')} ج.م</span>` : ''}
                </div>
                <ul class="sys-features">${(s.features || []).map(f => `<li>${f}</li>`).join('')}</ul>
                <div class="sys-actions" style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
                    <button class="btn-neon btn-orange" style="flex:1; justify-content:center;" onclick="addToCart('${s.id}','system','${activeTier}')">🛒 أضف للسلة (${tierInfo.short})</button>
                    <button class="btn-neon btn-cyan" style="flex:1; justify-content:center;" onclick="trackAndDownload('${s.id}','${s.title}','${s.downloadPage}')">⬇️ تجربة 24 ساعة</button>
                </div>
            </article>`;
        }).join('');
    }

    function renderHardware() {
        const sec = document.getElementById('hardware');
        const grid = document.getElementById('hardware-grid');
        if (!sec || !grid) return;
        if (catalog.hardwareEnabled === false) { sec.classList.add('hidden'); return; }
        sec.classList.remove('hidden');
        grid.innerHTML = (catalog.hardwareItems || []).filter(h => h.available !== false).map(h => `
            <article class="sys-card" style="--card-accent:#ff6b2b;">
                <div class="sys-head">
                    <span class="sys-badge">🖨️ ${h.category}</span>
                    ${h.badge ? `<span class="sys-badge" style="color:#fbbf24; border-color:#fbbf24;">${h.badge}</span>` : ''}
                </div>
                <h3>${h.name}</h3>
                <p class="sys-desc">${h.specs || ''}</p>
                <div class="price-row">
                    <span class="price-now">${Number(h.price || 0).toLocaleString('ar-EG')} ج.م</span>
                    ${h.oldPrice > h.price ? `<span class="price-old">${Number(h.oldPrice).toLocaleString('ar-EG')} ج.م</span>` : ''}
                </div>
                <button class="btn-neon btn-orange" style="width:100%; justify-content:center; margin-top:10px;" onclick="addToCart('${h.id}','hardware','hw')">🛒 أضف للسلة</button>
            </article>
        `).join('');
    }

    function renderSpecs() {
        const el = document.getElementById('specs-grid'); if (!el) return;
        el.innerHTML = (catalog.systemSpecs || []).map(sp => `
            <div class="spec-card">
                <div style="font-size:34px; margin-bottom:8px;">${sp.icon}</div>
                <div style="font-size:13px; color:#94a3b8; font-weight:700;">${sp.title}</div>
                <div style="font-family:var(--font-display); font-size:18px; font-weight:900; color:#00e5ff; margin:6px 0;">${sp.val}</div>
                <div style="font-size:12.5px; color:#cbd5e1;">${sp.note}</div>
            </div>
        `).join('');
    }

    function renderReviews() {
        const el = document.getElementById('reviews-grid'); if (!el) return;
        el.innerHTML = (catalog.reviews || []).map(r => `
            <div class="review-card">
                <div class="review-stars">${'★'.repeat(r.rating || 5)}</div>
                <p class="review-text">"${r.text}"</p>
                <div class="review-author">
                    <div class="review-avatar">${r.initials || 'F'}</div>
                    <div><strong>${r.name}</strong><div style="font-size:12px; color:#94a3b8;">${r.role} • ${r.system}</div></div>
                </div>
            </div>
        `).join('');
    }

    function renderUpcoming() {
        const el = document.getElementById('upcoming-grid'); if (!el) return;
        el.innerHTML = (catalog.upcomingSystems || []).map(u => `
            <div class="upcoming-card"><h3>🚀 ${u.title}</h3><p>${u.desc}</p></div>
        `).join('');
    }

    window.selectGlobalTier = (tier) => {
        activeTier = tier;
        document.querySelectorAll('#global-tier-bar .tier-tab').forEach(b => b.classList.toggle('active', b.dataset.tier === tier));
        renderSystems();
        document.getElementById('systems')?.scrollIntoView({ behavior: 'smooth' });
    };

    window.addToCart = (id, kind, tier) => {
        if (kind === 'system') {
            const s = (catalog.liveSystems || []).find(x => x.id === id); if (!s) return;
            const tName = catalog.tiersMeta?.[tier]?.short || tier;
            cart.push({ uid: `${id}_${tier}_${Date.now()}`, id, kind, tier, title: `${s.title} (${tName})`, price: Number(s.prices?.[tier] || 0) });
        } else {
            const h = (catalog.hardwareItems || []).find(x => x.id === id); if (!h) return;
            cart.push({ uid: `${id}_${Date.now()}`, id, kind, tier: 'Hardware', title: h.name, price: Number(h.price || 0) });
        }
        localStorage.setItem('fox_store_cart', JSON.stringify(cart));
        updateCartBadge();
        openCartModal();
    };

    function updateCartBadge() { const c = document.getElementById('cart-count'); if (c) c.textContent = cart.length; }

    window.openCartModal = () => {
        renderCartModal();
        document.getElementById('modal-cart').classList.remove('hidden');
        if (currentUser && !document.getElementById('ord-name').value) document.getElementById('ord-name').value = currentUser.name;
    };
    window.openAuthModal = () => { updateAuthUI(); document.getElementById('modal-auth').classList.remove('hidden'); };
    window.closeStoreModal = (id) => document.getElementById(id)?.classList.add('hidden');

    function renderCartModal() {
        const list = document.getElementById('cart-items-list');
        const totals = document.getElementById('cart-totals');
        if (!cart.length) {
            list.innerHTML = '<div style="text-align:center; color:#94a3b8; padding:20px;">السلة فارغة — أضف أي سيستم أو هاردوير للطلب!</div>';
            totals.innerHTML = 'الإجمالي: <strong>0 ج.م</strong>';
            return;
        }
        list.innerHTML = cart.map((item, i) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(255,255,255,0.04); border-radius:10px; margin-bottom:6px;">
                <div><strong>${item.title}</strong><div style="font-size:12px; color:#00e676;">${item.price.toLocaleString('ar-EG')} ج.م</div></div>
                <button style="background:#ff3b5c; color:#fff; border:none; border-radius:8px; padding:4px 10px; cursor:pointer;" onclick="removeCartItem(${i})">حذف</button>
            </div>
        `).join('');
        const sub = cart.reduce((a, b) => a + b.price, 0);
        let disc = 0;
        if (appliedCoupon) {
            disc = appliedCoupon.type === 'percent' ? Math.round((sub * appliedCoupon.value) / 100) : Math.min(sub, Number(appliedCoupon.value) || 0);
        }
        const net = Math.max(0, sub - disc);
        totals.innerHTML = `
            <div>المجموع: <strong>${sub.toLocaleString('ar-EG')} ج.م</strong></div>
            ${disc > 0 ? `<div style="color:#fbbf24;">خصم الكوبون (${appliedCoupon.code}): <strong>-${disc.toLocaleString('ar-EG')} ج.م</strong></div>` : ''}
            <div style="font-size:17px; color:#00e676; margin-top:4px;">الإجمالي النهائي: <strong>${net.toLocaleString('ar-EG')} ج.م</strong></div>
        `;
    }
    window.removeCartItem = (i) => { cart.splice(i, 1); localStorage.setItem('fox_store_cart', JSON.stringify(cart)); updateCartBadge(); renderCartModal(); };
    window.applyCoupon = () => {
        const code = (document.getElementById('coupon-input').value || '').trim().toUpperCase();
        const found = (catalog.coupons || []).find(c => c.active !== false && c.code.toUpperCase() === code);
        if (!found) { alert('❌ كود الكوبون غير صحيح أو منتهي الصلاحية'); appliedCoupon = null; }
        else { appliedCoupon = found; alert(`🎉 تم تطبيق الكوبون ${found.code} بنجاح!`); }
        renderCartModal();
    };

    window.submitOrder = async () => {
        if (!cart.length) return alert('أضف منتجاً للسلة أولاً!');
        const name = document.getElementById('ord-name').value.trim();
        const phone = document.getElementById('ord-phone').value.trim();
        const payMethod = document.getElementById('ord-pay').value;
        if (!name || !phone) return alert('يرجى إدخال الاسم ورقم الواتساب!');
        const sub = cart.reduce((a, b) => a + b.price, 0);
        const disc = appliedCoupon ? (appliedCoupon.type === 'percent' ? Math.round((sub * appliedCoupon.value) / 100) : Math.min(sub, Number(appliedCoupon.value) || 0)) : 0;
        const net = Math.max(0, sub - disc);
        const orderNo = 'FOX-' + Math.floor(100000 + Math.random() * 900000);
        const orderObj = {
            orderNo, customerName: name, customerPhone: phone, customerEmail: currentUser?.email || 'زائر',
            items: cart, subtotal: sub, discount: disc, coupon: appliedCoupon?.code || '', total: net,
            paymentMethod: payMethod, status: 'new', createdAt: new Date().toISOString(),
        };
        if (fbDb) { try { await fbDb.collection('orders').doc(orderNo).set(orderObj); } catch {} }
        const localOrders = JSON.parse(localStorage.getItem('fox_local_orders') || '[]');
        localOrders.unshift(orderObj);
        localStorage.setItem('fox_local_orders', JSON.stringify(localOrders));

        const waMsg = `السلام عليكم م/ السيد علام 🦊\nطلب جديد من متجر FOX Systems:\n• رقم الطلب: ${orderNo}\n• الاسم: ${name}\n• الإيميل: ${orderObj.customerEmail}\n• المنتجات:\n${cart.map(i => `  - ${i.title} (${i.price} ج.م)`).join('\n')}\n${disc > 0 ? `• كوبون الخصم: ${appliedCoupon.code} (-${disc} ج.م)\n` : ''}• الإجمالي النهائي: ${net} ج.م\n• طريقة الدفع: ${payMethod}`;
        cart = []; appliedCoupon = null; localStorage.setItem('fox_store_cart', '[]'); updateCartBadge();
        closeStoreModal('modal-cart');
        window.open(`https://wa.me/201558565832?text=${encodeURIComponent(waMsg)}`, '_blank');
    };

    window.trackAndDownload = async (sysId, title, url) => {
        const rec = { systemId: sysId, systemTitle: title, email: currentUser?.email || 'زائر غير مسجل', name: currentUser?.name || 'زائر', at: new Date().toISOString() };
        if (fbDb) { try { await fbDb.collection('downloads').add(rec); } catch {} }
        const dl = JSON.parse(localStorage.getItem('fox_local_downloads') || '[]');
        dl.unshift(rec); localStorage.setItem('fox_local_downloads', JSON.stringify(dl));
        window.open(url, '_blank');
    };

    window.signInWithGoogle = async () => {
        if (!fbAuth) {
            const em = prompt('أدخل إيميل جوجل للتجربة المحلية (حتى تربط Firebase):', 'elsayedallam699@gmail.com');
            if (!em) return;
            currentUser = { uid: 'local-' + Date.now(), name: em.split('@')[0], email: em.trim(), provider: 'google.com' };
            localStorage.setItem('fox_demo_user', JSON.stringify(currentUser));
            const users = JSON.parse(localStorage.getItem('fox_local_users') || '[]');
            if (!users.find(u => u.email === currentUser.email)) { users.unshift({ ...currentUser, lastSeen: new Date().toISOString() }); localStorage.setItem('fox_local_users', JSON.stringify(users)); }
            updateAuthUI(); closeStoreModal('modal-auth'); return;
        }
        try {
            const prov = new firebase.auth.GoogleAuthProvider();
            await fbAuth.signInWithPopup(prov);
            closeStoreModal('modal-auth');
        } catch (e) { alert('خطأ في تسجيل الدخول بجوجل: ' + e.message); }
    };

    window.signInWithEmail = async (isSignUp) => {
        const name = document.getElementById('auth-name').value.trim();
        const email = document.getElementById('auth-email').value.trim();
        const pass = document.getElementById('auth-pass').value;
        if (!email || !pass) return alert('أدخل الإيميل وكلمة المرور');
        if (!fbAuth) {
            currentUser = { uid: 'local-' + Date.now(), name: name || email.split('@')[0], email, provider: 'password' };
            localStorage.setItem('fox_demo_user', JSON.stringify(currentUser));
            const users = JSON.parse(localStorage.getItem('fox_local_users') || '[]');
            if (!users.find(u => u.email === email)) { users.unshift({ ...currentUser, lastSeen: new Date().toISOString() }); localStorage.setItem('fox_local_users', JSON.stringify(users)); }
            updateAuthUI(); closeStoreModal('modal-auth'); return;
        }
        try {
            if (isSignUp) {
                const res = await fbAuth.createUserWithEmailAndPassword(email, pass);
                if (name) await res.user.updateProfile({ displayName: name });
            } else {
                await fbAuth.signInWithEmailAndPassword(email, pass);
            }
            closeStoreModal('modal-auth');
        } catch (e) { alert('خطأ: ' + e.message); }
    };

    window.doSignOut = async () => {
        if (fbAuth) await fbAuth.signOut();
        currentUser = null; localStorage.removeItem('fox_demo_user'); updateAuthUI(); closeStoreModal('modal-auth');
    };

    // Bind tabs & mobile menu
    document.querySelectorAll('#global-tier-bar .tier-tab').forEach(b => b.addEventListener('click', () => {
        activeTier = b.dataset.tier;
        document.querySelectorAll('#global-tier-bar .tier-tab').forEach(x => x.classList.toggle('active', x === b));
        renderSystems();
    }));
    document.querySelectorAll('.filter-btn').forEach(b => b.addEventListener('click', () => {
        activeCat = b.dataset.cat;
        document.querySelectorAll('.filter-btn').forEach(x => x.classList.toggle('active', x === b));
        renderSystems();
    }));
    const mBtn = document.getElementById('mobile-menu-btn');
    const mDraw = document.getElementById('mobile-drawer');
    mBtn?.addEventListener('click', () => mDraw.classList.toggle('open'));
    mDraw?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mDraw.classList.remove('open')));

    // Circuit Background Animation
    const cvs = document.getElementById('circuit-bg');
    if (cvs) {
        const ctx = cvs.getContext('2d');
        const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
        resize(); window.addEventListener('resize', resize);
        const nodes = Array.from({ length: 38 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 }));
        (function tick() {
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            for (const n of nodes) {
                n.x += n.vx; n.y += n.vy;
                if (n.x < 0 || n.x > cvs.width) n.vx *= -1;
                if (n.y < 0 || n.y > cvs.height) n.vy *= -1;
                ctx.fillStyle = 'rgba(0,229,255,0.45)'; ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill();
            }
            for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
                const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
                if (d < 130) { ctx.strokeStyle = `rgba(0,229,255,${0.12 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke(); }
            }
            requestAnimationFrame(tick);
        })();
    }

    initFirebase();
    updateAuthUI();
    renderAll();
})();
