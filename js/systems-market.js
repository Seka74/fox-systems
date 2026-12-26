/**
 * FOX Systems Store — Marketplace & Direct License Activation Engine v7.0
 * Published Offline Systems + Xprinter Hardware + Receipt Upload Payment -> Firebase Firestore
 */
(function () {
  'use strict';
  const REVIEW_MODE = true;

  const CAT = window.FOX_CATALOG || { liveSystems: [], hardwareItems: [], coupons: [] };
  const pubList = () => (CAT.getPublishedSystems ? CAT.getPublishedSystems() : pubList().filter(s => s.published === true));
  const FB_BASE = 'https://firestore.googleapis.com/v1/projects/fox-systems-store/databases/(default)/documents';
  const WA_SALES = '201558565832';
  /* deferred payments */

  const MEDICAL_IDS = new Set(['fox-dental', 'fox-clinic', 'fox-pharmacy', 'fox-lab', 'fox-optical', 'fox-vet']);

  const state = {
    globalTier: 'pro',
    cardTiers: {},
    cart: JSON.parse(localStorage.getItem('fox_sys_cart_v7') || '[]'),
    coupon: null,
    cat: 'all',
    q: '',
    payMethod: 'vfcash',
    receiptDataUrl: '',
  };

  const $ = id => document.getElementById(id);
  const fmt = n => Number(n || 0).toLocaleString('en-US');

  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.style.display = 'none'; }, 2800);
  }

  function sysSector(s) {
    if (MEDICAL_IDS.has(s.id)) return 'medical';
    return s.category || 'services';
  }

  function cardImg(s) {
    return `./assets/cards/${s.id}.jpg`;
  }

  function saveCart() {
    localStorage.setItem('fox_sys_cart_v7', JSON.stringify(state.cart));
    const cnt = state.cart.reduce((a, b) => a + b.qty, 0);
    if ($('cartBadge')) $('cartBadge').textContent = cnt;
    if ($('cartHeadCount')) $('cartHeadCount').textContent = cnt;
  }

  function calcCart() {
    const sub = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    let disc = 0;
    if (state.coupon) {
      disc = state.coupon.type === 'percent'
        ? Math.round(sub * (state.coupon.value / 100))
        : Math.min(sub, state.coupon.value);
    }
    return { sub, disc, total: Math.max(0, sub - disc) };
  }

  const normAr = s => String(s || '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '').trim();

  function matchesQuery(s, q) {
    const nq = normAr(q);
    if (!nq) return true;
    const hay = normAr(`${s.title || ''} ${s.subtitle || ''} ${s.desc || ''} ${(s.features || []).join(' ')}`);
    if (hay.includes(nq)) return true;
    // Handle common Arabic singular/plural stems (e.g. صيدليه -> صيدلي)
    const stem = nq.length >= 4 && nq.endsWith('ه') ? nq.slice(0, -1) : nq;
    return stem.length >= 3 && hay.includes(stem);
  }

  function renderSystems() {
    const pubSystems = (CAT.getPublishedSystems ? CAT.getPublishedSystems() : pubList().filter(s => s.published === true));
    let list = [...pubSystems];
    if (state.cat !== 'all') list = list.filter(s => sysSector(s) === state.cat);
    if (state.q.trim()) {
      list = list.filter(s => matchesQuery(s, state.q));
    }
    $('sysCountLabel').innerHTML = `عرض <strong class="num">${list.length}</strong> من <strong class="num" data-fox-sys-count>${pubSystems.length}</strong> أنظمة متاحة`;
    if (CAT.syncDynamicCounts) CAT.syncDynamicCounts(document);

    $('systemsGrid').innerHTML = list.map(s => {
      const t = state.cardTiers[s.id] || state.globalTier;
      const price = s.prices?.[t] || 3000;
      const oldPrice = s.oldPrices?.[t] || 0;
      const disc = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
      return `
        <article class="sys-card" style="--card-accent:${s.accent || '#C2410C'}">
          <div class="sys-thumb" onclick="FOX_SYS.openDetail('${s.id}')">
            <img src="${cardImg(s)}" alt="${s.title}" loading="lazy" onerror="this.src='./assets/fox-cover.jpg'" />
            <span class="sys-badge">${s.badge || 'ترخيص دائم للجهاز الواحد وفق الشروط'}</span>
            ${disc > 0 ? `<span class="sys-disc num">-${disc}%</span>` : ''}
          </div>
          <div class="sys-body">
            <div class="fox-review-pill" style="font-size:12px;font-weight:800;color:#fbbf24;margin-bottom:4px;">حالة التحميل: وضع المراجعة</div>
            <h3 class="sys-title" onclick="FOX_SYS.openDetail('${s.id}')">${s.title}</h3>
            <div class="sys-sub">${s.subtitle}</div>
            <ul class="sys-feats">
              ${(s.features || []).slice(0, 3).map(f => `<li>${f}</li>`).join('')}
            </ul>
            <div class="sys-tiers">
              ${['basic', 'pro', 'vip'].map(k => `<button type="button" class="t-chip ${t === k ? 'active' : ''}" onclick="FOX_SYS.setCardTier('${s.id}','${k}')">${k.toUpperCase()}</button>`).join('')}
            </div>
            <div class="price-row">
              <span class="price-now num">${fmt(price)}</span><span style="font-size:12px;font-weight:700">ج.م</span>
              ${oldPrice > price ? `<span class="price-old num">${fmt(oldPrice)} ج.م</span>` : ''}
            </div>
            <div style="display:flex;gap:7px;margin-top:auto">
              <button type="button" class="btn btn-primary" style="flex:1;padding:8px 10px;font-size:12.5px" onclick="FOX_SYS.openDetail('${s.id}')">التفاصيل والباقات</button>
              <a class="btn btn-ghost" style="padding:8px 10px;font-size:12px" href="https://wa.me/${WA_SALES}?text=${encodeURIComponent(s.waText || ('استفسار عن ' + s.title))}" target="_blank" rel="noopener">استفسار عام (واتساب)</a>
            </div>
          </div>
        </article>
      `;
    }).join('') || '<div style="grid-column:1/-1;text-align:center;padding:36px;color:var(--text-muted)">لا توجد أنظمة مطابقة للبحث.</div>';
  }

  function renderHardware() {
    if (REVIEW_MODE || !$('hardwareGrid')) return;
    $('hardwareGrid').innerHTML = (CAT.hardwareItems || []).map(h => `
      <div class="hw-card">
        <img src="${h.imageUrl}" alt="${h.name}" onerror="this.src='./assets/fox-logo.jpg'" />
        <div style="flex:1">
          <div style="font-size: 12px;font-weight:700;color:var(--trust);margin-bottom:3px">${h.badge}</div>
          <h4 style="font-size:14.5px;font-weight:800;margin-bottom:4px">${h.name}</h4>
          <p style="font-size:12px;color:var(--text-muted);margin-bottom:9px">${h.specs}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <strong class="num" style="font-size:18px;color:var(--accent)">${fmt(h.price)} ج.م</strong>
            <button type="button" class="btn btn-ghost" style="padding:6px 12px;font-size:12px" onclick="FOX_SYS.addHardware('${h.id}')">إضافة للسلة</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderSuggest(q) {
    const box = $('searchSuggest');
    const clean = q.trim().toLowerCase();
    if (!clean) { box.classList.remove('open'); return; }
    const cat = $('searchCat').value;
    const matches = pubList().filter(s =>
      (cat === 'all' || sysSector(s) === cat) && matchesQuery(s, q)
    ).slice(0, 5);
    if (!matches.length) {
      box.innerHTML = `<div style="padding:12px 14px;font-size:13px;color:var(--text-muted)">لا توجد نتائج لـ "${q}"</div>`;
      box.classList.add('open'); return;
    }
    box.innerHTML = matches.map(s => `
      <div class="sug-row" onclick="FOX_SYS.openDetail('${s.id}');document.getElementById('searchSuggest').classList.remove('open')">
        <img src="${cardImg(s)}" alt="${s.title}" onerror="this.src='./assets/fox-logo.jpg'" />
        <div style="flex:1">
          <div style="font-size:13px;font-weight:700">${s.title}</div>
          <div style="font-size: 12px;color:var(--text-muted)">${s.subtitle}</div>
        </div>
        <strong class="num" style="color:var(--accent);font-size:13.5px">${fmt(s.prices?.pro || 3000)} ج.م</strong>
      </div>
    `).join('');
    box.classList.add('open');
  }

  function renderCart() {
    const body = $('cartBody');
    if (!state.cart.length) {
      body.innerHTML = '<div style="text-align:center;padding:42px 10px;color:var(--text-muted)"><strong>السلة فارغة</strong><p style="font-size:12.5px;margin-top:6px">اختر السيستم المناسب أو باقة الطابعات للبدء.</p></div>';
    } else {
      body.innerHTML = state.cart.map((it, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">
          <div style="flex:1">
            <div style="font-size:13.5px;font-weight:700">${it.name}</div>
            <div style="font-size: 12px;color:var(--text-muted)">${it.meta || ''}</div>
            <div class="num" style="font-size:13.5px;font-weight:800;color:var(--accent);margin-top:2px">${fmt(it.price)} ج.م × ${it.qty}</div>
          </div>
          <button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size: 12px;color:var(--danger)" onclick="FOX_SYS.removeCart(${idx})">حذف</button>
        </div>
      `).join('');
    }
    const c = calcCart();
    $('cartTotal').textContent = `${fmt(c.total)} ج.م`;
  }

  function openDetail(id) {
    const s = pubList().find(x => x.id === id);
    if (!s) return;
    const t = state.cardTiers[s.id] || state.globalTier;
    const price = s.prices?.[t] || 3000;
    const demoUrl = `./assets/demos/${s.id}-demo.mp4`;
    $('detailModalBody').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <span style="font-size:12px;font-weight:700;color:var(--trust)">${s.badge || 'FOX Systems'}</span>
        <button class="btn btn-ghost" style="padding:4px 10px" onclick="FOX_SYS.closeAll()">إغلاق</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:20px;align-items:start">
        <div>
          <img src="${cardImg(s)}" alt="${s.title}" style="width:100%;border-radius:10px;border:1px solid var(--border);margin-bottom:10px" onerror="this.src='./assets/fox-cover.jpg'" />
          <video controls preload="none" poster="${cardImg(s)}" style="width:100%;border-radius:10px;background:#000;max-height:210px">
            <source src="${demoUrl}" type="video/mp4" />
          </video>
        </div>
        <div>
          <h2 style="font-size:20px;font-weight:800;margin-bottom:4px">${s.title}</h2>
          <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">${s.desc}</p>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:12px">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:3px">سعر الترخيص دائم للجهاز الواحد وفق الشروط (باقة ${t.toUpperCase()}):</div>
            <strong class="num" style="font-size:24px;color:var(--accent)">${fmt(price)} ج.م</strong>
            <span style="font-size:12px;color:var(--trust);margin-right:8px;font-weight:700">بدون اشتراكات شهرية</span>
          </div>
          <ul class="sys-feats" style="margin-bottom:16px">
            ${(s.features || []).map(f => `<li>${f}</li>`).join('')}
          </ul>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-primary" style="flex:1;padding:11px;text-align:center" href="https://wa.me/${WA_SALES}?text=${encodeURIComponent(s.waText || ('استفسار عن ' + s.title))}" target="_blank" rel="noopener">تواصل واتساب (استفسار عام فقط)</a>
            <a class="btn btn-ghost" style="padding:11px 14px" href="${s.downloadPage}" target="_blank" rel="noopener">${(s.downloadPage || '').startsWith('https://') ? 'تحميل النسخة التجريبية (.exe)' : 'صفحة بيانات النظام'}</a>
          </div>
        </div>
      </div>
    `;
    $('detailModalBg').classList.add('open');
  }

  function openActivationModal() {
    if (REVIEW_MODE) { toast('الدفع ورفع الإيصالات معطّلان مؤقتاً في وضع المراجعة — تواصل عبر واتساب'); return; }
    closeAll();
    if (!state.cart.length) {
      // Pre-select FOX POS Pro if user clicked direct activation without adding to cart
      const pos = pubList()[0];
      if (pos) state.cart.push({ id: pos.id, name: `${pos.title} (باقة PRO)`, meta: 'ترخيص دائم للجهاز الواحد وفق الشروط', price: pos.prices.pro, qty: 1 });
      saveCart();
      renderCart();
    }
    const c = calcCart();
    $('actOrderSummary').innerHTML = `
      <div style="font-weight:800;margin-bottom:6px">ملخص طلب التفعيل:</div>
      ${state.cart.map(i => `<div style="display:flex;justify-content:space-between;margin-bottom:3px"><span>${i.name} × ${i.qty}</span><strong class="num">${fmt(i.price * i.qty)} ج.م</strong></div>`).join('')}
      ${c.disc > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--trust)"><span>خصم الكوبون</span><strong class="num">-${fmt(c.disc)} ج.م</strong></div>` : ''}
      <div style="display:flex;justify-content:space-between;border-top:1px solid var(--border);padding-top:6px;margin-top:6px;font-size:15px">
        <strong>المطلوب تحويله:</strong><strong class="num" style="color:var(--accent)">${fmt(c.total)} ج.م</strong>
      </div>
    `;
    $('actForm').style.display = 'block';
    $('actSuccessBox').style.display = 'none';
    $('actModalBg').classList.add('open');
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          const maxW = 900;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function closeAll() {
    ['cartDrawerBg', 'detailModalBg', 'actModalBg', 'trackModalBg'].forEach(id => { if ($(id)) $(id).classList.remove('open'); });
  }

  function bindEvents() {
    const savedTheme = localStorage.getItem('fox_sys_theme_v8') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    $('themeBtn').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('fox_sys_theme_v8', next);
    });

    if ($('cartOpenBtn')) $('cartOpenBtn').addEventListener('click', () => { renderCart(); $('cartDrawerBg').classList.add('open'); });
    if ($('directActBtn')) $('directActBtn').addEventListener('click', openActivationModal);
    if ($('trackLicBtn')) $('trackLicBtn').addEventListener('click', () => $('trackModalBg').classList.add('open'));

    ['cartDrawerBg', 'detailModalBg', 'actModalBg', 'trackModalBg'].forEach(id => {
      if ($(id)) $(id).addEventListener('click', e => { if (e.target === $(id)) closeAll(); });
    });

    document.querySelectorAll('#deptNav .dept-link[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.cat = btn.dataset.cat;
        document.querySelectorAll('#deptNav .dept-link').forEach(b => b.classList.toggle('active', b === btn));
        const rad = document.querySelector(`input[name="sCat"][value="${state.cat}"]`);
        if (rad) rad.checked = true;
        renderSystems();
      });
    });

    document.querySelectorAll('input[name="sCat"]').forEach(r => r.addEventListener('change', e => {
      state.cat = e.target.value;
      renderSystems();
    }));

    document.querySelectorAll('#globalTierBar .tier-gbtn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.globalTier = btn.dataset.tier;
        state.cardTiers = {};
        document.querySelectorAll('#globalTierBar .tier-gbtn').forEach(b => b.classList.toggle('active', b === btn));
        renderSystems();
      });
    });

    $('searchInput').addEventListener('input', e => {
      state.q = e.target.value;
      renderSuggest(e.target.value);
      renderSystems();
    });
    $('searchBtn').addEventListener('click', () => {
      state.q = $('searchInput').value;
      state.cat = $('searchCat').value;
      $('searchSuggest').classList.remove('open');
      renderSystems();
      $('catalogSec').scrollIntoView({ behavior: 'smooth' });
    });
    document.addEventListener('click', e => { if (!$('megaSearchWrap').contains(e.target)) $('searchSuggest').classList.remove('open'); });

    $('resetFiltersBtn').addEventListener('click', () => {
      state.cat = 'all'; state.q = ''; $('searchInput').value = '';
      document.querySelector('input[name="sCat"][value="all"]').checked = true;
      renderSystems();
    });

    $('applyCouponBtn').addEventListener('click', () => {
      if (REVIEW_MODE) { state.coupon = null; $('couponMsg').style.color = '#fbbf24'; $('couponMsg').textContent = 'الكوبونات وأكواد الإحالة معطّلة مؤقتاً في وضع المراجعة'; return; }
      const code = $('couponInput').value.trim().toUpperCase();
      const found = (CAT.coupons || []).find(c => c.code === code && c.active !== false);
      if (!found) {
        state.coupon = null;
        $('couponMsg').style.color = 'var(--danger)';
        $('couponMsg').textContent = 'كود الخصم غير صالح';
      } else {
        state.coupon = found;
        $('couponMsg').style.color = 'var(--trust)';
        $('couponMsg').textContent = `تم تطبيق ${found.code} — ${found.label || ''}`;
      }
      renderCart();
    });

    document.querySelectorAll('#actPayOpts .pay-opt').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('#actPayOpts .pay-opt').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        state.payMethod = el.dataset.pay;
        const box = $('actPayBox');
        if (box) box.innerHTML = '<span>طرق الدفع مؤجلة ومقفولة مؤقتاً بقرار الإدارة لحين اعتماد بوابة دفع مناسبة.</span>';
      });
    });

    if ($('actReceiptFile')) $('actReceiptFile').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        state.receiptDataUrl = await compressImage(file);
        $('receiptPreviewImg').src = state.receiptDataUrl;
        $('receiptPreviewImg').style.display = 'block';
        $('receiptPreviewText').textContent = `تم إرفاق الإيصال بنجاح (${file.name})`;
      } catch {
        toast('تعذر قراءة الصورة — اختر صورة صالحة');
      }
    });

    if ($('actForm')) $('actForm').addEventListener('submit', async e => {
      e.preventDefault();
      if (REVIEW_MODE) { toast('نموذج الدفع ورفع الإيصال معطّل في وضع المراجعة'); return; }
      if (REVIEW_MODE) { toast('نموذج الدفع ورفع الإيصال معطّل في وضع المراجعة'); return; }
      if (!state.receiptDataUrl) {
        toast('يرجى رفع صورة إيصال التحويل أولاً');
        return;
      }
      const btn = $('actSubmitBtn');
      btn.disabled = true; btn.textContent = 'جاري رفع الإيصال وتسجيل طلب التفعيل...';
      try {
        const c = calcCart();
        const orderCode = 'FOX-LIC-' + Math.random().toString(16).slice(2, 8).toUpperCase();
        const payload = {
          order_code: orderCode,
          customer_name: $('actName').value.trim(),
          phone: $('actPhone').value.trim(),
          business_name: $('actBiz').value.trim(),
          hardware_id: $('actHwid').value.trim() || 'سيتم إرساله بعد التحميل',
          payment_method: state.payMethod,
          coupon: state.coupon?.code || '',
          total: c.total,
          items: state.cart,
          receipt_image: state.receiptDataUrl,
          status: 'pending_verification',
          activation_code: '',
          created_at: new Date().toISOString().slice(0, 16).replace('T', ' ')
        };
        const r = await fetch(`${FB_BASE}/fox_license_orders/${encodeURIComponent(orderCode)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              id: { stringValue: orderCode },
              payload: { stringValue: JSON.stringify(payload) },
              updated_at: { integerValue: String(Date.now()) }
            }
          })
        });
        if (!r.ok) throw new Error('Cloud error');

        const waMsg = encodeURIComponent(
          `أهلاً م/ السيد علام، قمت بتحويل قيمة الترخيص ورفع صورة الإيصال على الموقع:\n` +
          `كود الطلب: ${orderCode}\n` +
          `الاسم: ${payload.customer_name}\n` +
          `النشاط: ${payload.business_name}\n` +
          `المطلوب: ${payload.items.map(i => i.name).join(' + ')}\n` +
          `كود الجهاز: ${payload.hardware_id}\n` +
          `الإجمالي المحوّل: ${fmt(payload.total)} ج.م (${payload.payment_method})`
        );

        state.cart = [];
        state.coupon = null;
        state.receiptDataUrl = '';
        saveCart(); renderCart();

        $('actForm').style.display = 'none';
        $('actSuccessBox').style.display = 'block';
        $('actSuccessBox').innerHTML = `
          <h3 style="font-size:20px;font-weight:800;color:var(--trust);margin-bottom:8px">تم استلام طلب التفعيل وصورة الإيصال بنجاح</h3>
          <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">كود متابعة التفعيل الخاص بك (احتفظ به للاستعلام عن كود التفعيل وشهادة الترخيص):</p>
          <div class="num" style="display:inline-block;background:var(--surface-2);border:1.5px dashed var(--accent);padding:9px 22px;border-radius:8px;font-size:20px;font-weight:800;color:var(--accent);margin-bottom:16px">${orderCode}</div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <a class="btn btn-wa" href="https://wa.me/${WA_SALES}?text=${waMsg}" target="_blank">إرسال التأكيد لـ م/ السيد علام واتساب</a>
            <button type="button" class="btn btn-ghost" onclick="FOX_SYS.closeAll()">العودة للمتجر</button>
          </div>
        `;
      } catch {
        toast('حدث خطأ في الاتصال بالسحابة — حاول مجدداً');
      } finally {
        btn.disabled = false; btn.textContent = 'إرسال طلب التفعيل والإيصال الآن';
      }
    });

    if ($('trackSearchBtn')) $('trackSearchBtn').addEventListener('click', async () => {
      const code = $('trackCodeInput').value.trim().toUpperCase();
      if (!code) return;
      $('trackResult').textContent = 'جاري الاستعلام من السحابة...';
      try {
        const r = await fetch(`${FB_BASE}/fox_license_orders/${encodeURIComponent(code)}`, { cache: 'no-store' });
        if (!r.ok) { $('trackResult').innerHTML = `<span style="color:var(--danger);font-weight:700">لم نجد طلب تفعيل بالكود ${code}</span>`; return; }
        const j = await r.json();
        const ord = JSON.parse(j.fields.payload.stringValue);
        $('trackResult').innerHTML = `
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:13px">
            <div style="font-weight:800;margin-bottom:5px;color:var(--trust)">${ord.activation_code ? 'تم إصدار كود التفعيل الرسمي' : 'جاري مراجعة إيصال التحويل وإصدار الكود'}</div>
            <div>النشاط: <strong>${ord.business_name}</strong></div>
            <div>المبلغ: <strong class="num">${fmt(ord.total)} ج.م</strong></div>
            ${ord.activation_code ? `<div style="margin-top:8px;padding:8px;background:var(--surface);border:1px dashed var(--trust);border-radius:6px">كود التفعيل: <strong class="num" style="color:var(--trust)">${ord.activation_code}</strong></div>` : ''}
          </div>
        `;
      } catch {
        $('trackResult').textContent = 'تعذر الاتصال حالياً.';
      }
    });
  }

  window.FOX_SYS = {
    openDetail,
    openActivationModal,
    closeAll,
    setCardTier(id, tier) { state.cardTiers[id] = tier; renderSystems(); },
    addSystem(id) {
      if (REVIEW_MODE) { toast('البيع المباشر معطّل في وضع المراجعة — تواصل عبر واتساب'); return; }
      if (REVIEW_MODE) { toast('البيع المباشر معطّل في وضع المراجعة — تواصل عبر واتساب'); return; }
      const s = pubList().find(x => x.id === id);
      if (!s) return;
      const t = state.cardTiers[s.id] || state.globalTier;
      state.cart.push({ id: s.id + '-' + t, name: `${s.title} (${t.toUpperCase()})`, meta: 'ترخيص دائم للجهاز الواحد وفق الشروط', price: s.prices[t], qty: 1 });
      saveCart(); renderCart();
      toast(`تمت إضافة ${s.title} (${t.toUpperCase()}) للسلة`);
    },
    buyNow(id) {
      if (REVIEW_MODE) { toast('الدفع الإلكتروني معطّل في وضع المراجعة — تواصل عبر واتساب'); return; }
      if (REVIEW_MODE) { toast('الدفع الإلكتروني معطّل في وضع المراجعة — تواصل عبر واتساب'); return; }
      const s = pubList().find(x => x.id === id);
      if (!s) return;
      const t = state.cardTiers[s.id] || state.globalTier;
      state.cart = [{ id: s.id + '-' + t, name: `${s.title} (${t.toUpperCase()})`, meta: 'ترخيص دائم للجهاز الواحد وفق الشروط', price: s.prices[t], qty: 1 }];
      saveCart(); renderCart();
      openActivationModal();
    },
    addHardware(id) {
      if (REVIEW_MODE) { toast('بيع الهاردوير معطّل في وضع المراجعة'); return; }
      if (REVIEW_MODE) { toast('بيع الهاردوير معطّل في وضع المراجعة'); return; }
      const h = (CAT.hardwareItems || []).find(x => x.id === id);
      if (!h) return;
      state.cart.push({ id: h.id, name: h.name, meta: 'هاردوير Xprinter', price: h.price, qty: 1 });
      saveCart(); renderCart();
      toast(`تمت إضافة ${h.name} للسلة`);
    },
    addHardwareBundle() {
      if (REVIEW_MODE) { toast('باقة الأجهزة معطّلة في وضع المراجعة'); return; }
      if (REVIEW_MODE) { toast('باقة الأجهزة معطّلة في وضع المراجعة'); return; }
      state.cart.push({ id: 'hw-bundle-200', name: 'باقة طابعتين Xprinter (233B + 80T) — خصم 200 ج.م + شحن مجاني', meta: 'عرض الباقة الشاملة', price: 4600, qty: 1 });
      saveCart(); renderCart();
      $('cartDrawerBg').classList.add('open');
    },
    removeCart(idx) { state.cart.splice(idx, 1); saveCart(); renderCart(); },
    copyCoupon(code) { /* FIX_COPY_COUPON_REVIEW_GUARD */ if (REVIEW_MODE) { toast('الكوبونات معطّلة في وضع المراجعة'); return; } navigator.clipboard?.writeText(code).catch(() => {}); $('couponInput').value = code; toast(`تم نسخ كود الخصم ${code}`); },
    copyText(txt, msg) { navigator.clipboard?.writeText(txt).catch(() => {}); toast(msg); }
  };

  bindEvents();
  saveCart();
  renderSystems();
  renderHardware();
  renderCart();
})();
