/* FOX Systems — Interactive ROI Calculator, Offline vs Cloud Comparison, and Official SHA-256 Releases Changelog
 * Strict rules: 5 published systems ONLY (POS/Cafe/Dental/Mobile/Clinic), zero fake promises, mobile-safe 390px. */
(function () {
  'use strict';

  var RELEASES = [
    {
      key: 'POS',
      name: 'FOX POS — ERP Edition',
      version: 'v4.0.0',
      size: '30.13 MB',
      date: '2026-12-26',
      sha256: 'B39AFC3F3D88B44E01F5BAD8DAFC4E959D92AB1A8A187F14FDB1D128111CF676',
      url: 'https://github.com/Seka74/fox-pos/releases/download/v4.0.0/FOX_POS_Setup_v4.0.0.exe',
      notes: 'واجهة موحدة v5.0، تكييف موبايل كامل، معالج وردية 3 خطوات، سجل تدقيق، وفحص جاهزية الطابعة والباركود.'
    },
    {
      key: 'Cafe',
      name: 'FOX Cafe & Restaurant',
      version: 'v2.0.0',
      size: '30.11 MB',
      date: '2026-12-26',
      sha256: '95BAA632521AD9A567B3F95F29213E9222CA3C8A7840E6BB18770CA067BFE815',
      url: 'https://github.com/Seka74/fox-cafe/releases/download/v2.0.0/FOX_Cafe_Setup_v2.0.0.exe',
      notes: 'حماية شيكات الترابيزات من التداخل، ترحيل عهدة منضبط، وتباين أزرار داكن مطابق لمعيار AA.'
    },
    {
      key: 'Dental',
      name: 'FOX Dental Clinic & Center',
      version: 'v2.0.0',
      size: '30.11 MB',
      date: '2026-12-26',
      sha256: '693AC1B93C99436063B1DAD2D75F78DCA2C8ACFCCDA4E7603970E0899F96B516',
      url: 'https://github.com/Seka74/fox-dental/releases/download/v2.0.0/FOX_Dental_Setup_v2.0.0.exe',
      notes: 'حماية عمولات الأطباء وتسويات المعمل، تقارير متوازنة، وواجهة موحدة متوافقة مع الشاشات الصغيرة.'
    },
    {
      key: 'Mobile',
      name: 'FOX Mobile & Maintenance',
      version: 'v2.0.0',
      size: '30.11 MB',
      date: '2026-12-26',
      sha256: 'C0012E502A76D9849B4B6DD2C1DDF8D9FE8B66FE4683663142CBBC9478CF5B11',
      url: 'https://github.com/Seka74/fox-mobile/releases/download/v2.0.0/FOX_Mobile_Setup_v2.0.0.exe',
      notes: 'حساب صافي ربح الموبايلات بالتكلفة الفعلية، ربط مرتجع الآجل بالتحصيلات، وتمرير منظم لجدول التذاكر.'
    },
    {
      key: 'Clinic',
      name: 'FOX Clinic & Medical Center',
      version: 'v2.0.0',
      size: '30.09 MB',
      date: '2026-12-26',
      sha256: '69511FC4779B0A37D7548C19951B3B35231781FC2BCF0F41D869CE0B4F7CBFA6',
      url: 'https://github.com/Seka74/fox-clinic/releases/download/v2.0.0/FOX_Clinic_Setup_v2.0.0.exe',
      notes: 'تحصيل مرتبط بمعرّف الكشف، منع التكرار عبر قاعدة البيانات، وواجهة إقفال وردية موحدة.'
    }
  ];

  function injectStyles() {
    if (document.getElementById('foxAdvStyles')) return;
    var css = [
      '.fox-adv-wrap{margin:28px 0 36px;display:grid;gap:22px}',
      '.fox-adv-card{background:var(--surface,#fff);border:1px solid var(--border,#e5e7eb);border-radius:14px;padding:22px}',
      '.fox-adv-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:16px}',
      '.fox-adv-title{font-size:19px;font-weight:800;margin:0;color:var(--text,#0f172a)}',
      '.fox-adv-sub{font-size:13px;color:var(--text-muted,#475569);margin:4px 0 0}',
      '.fox-roi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:end}',
      '.fox-roi-field label{display:block;font-size:12.5px;font-weight:700;margin-bottom:6px;color:var(--text,#0f172a)}',
      '.fox-roi-field input,.fox-roi-field select{width:100%;height:42px;padding:0 12px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,#f8fafc);color:var(--text,#0f172a);font-size:14px;box-sizing:border-box}',
      '.fox-roi-out{margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}',
      '.fox-roi-kpi{background:var(--surface-2,#f8fafc);border:1px solid var(--border,#e2e8f0);border-radius:10px;padding:12px 14px}',
      '.fox-roi-kpi span{display:block;font-size:12px;color:var(--text-muted,#475569);margin-bottom:4px}',
      '.fox-roi-kpi strong{font-size:20px;font-weight:800;color:var(--accent,#c2410c);font-variant-numeric:tabular-nums}',
      '.fox-adv-table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--border,#e2e8f0);border-radius:10px}',
      '.fox-adv-table{width:100%;min-width:540px;border-collapse:collapse;font-size:13px}',
      '.fox-adv-table th,.fox-adv-table td{padding:11px 12px;text-align:right;border-bottom:1px solid var(--border,#e2e8f0);vertical-align:top}',
      '.fox-adv-table th{background:var(--surface-2,#f8fafc);font-weight:800;color:var(--text,#0f172a)}',
      '.fox-adv-table tr:last-child td{border-bottom:none}',
      '.fox-badge-ok{display:inline-block;padding:2px 8px;border-radius:6px;font-size:11.5px;font-weight:700;background:rgba(4,120,87,.12);color:#047857}',
      '.fox-sha-code{font-family:Consolas,monospace;font-size:11px;direction:ltr;display:inline-block;word-break:break-all;color:var(--text-muted,#475569)}',
      '.fox-copy-btn{padding:6px 10px;border-radius:7px;border:1px solid var(--border,#cbd5e1);background:var(--surface-2,#f8fafc);color:var(--text,#0f172a);font-size:12px;font-weight:700;cursor:pointer;min-height:36px}',
      '.fox-quiz-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}',
      '.fox-quiz-res{margin-top:14px;padding:14px 16px;border-radius:10px;background:rgba(4,120,87,.08);border:1px solid rgba(4,120,87,.3);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}',
      '.fox-faq-item{border:1px solid var(--border,#e2e8f0);border-radius:10px;padding:12px 14px;background:var(--surface-2,#f8fafc);margin-bottom:8px}',
      '.fox-faq-item summary{cursor:pointer;font-weight:800;font-size:13.5px;color:var(--text,#0f172a);list-style:none}',
      '.fox-faq-item p{margin:8px 0 0;font-size:13px;color:var(--text-muted,#475569);line-height:1.7}',
      '@media(max-width:600px){.fox-adv-card{padding:16px}.fox-adv-title{font-size:17px}}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'foxAdvStyles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function fmt(n) {
    return Math.round(Number(n || 0)).toLocaleString('en-US');
  }

  function render() {
    var host = document.getElementById('foxAdvantageWidgets');
    if (!host) return;
    injectStyles();

    var rowsHtml = RELEASES.map(function (r) {
      return [
        '<tr>',
        '<td><strong>' + r.name + '</strong><div style="font-size:11.5px;color:var(--text-muted)">' + r.notes + '</div></td>',
        '<td class="num"><span class="fox-badge-ok">' + r.version + '</span><div style="font-size:11.5px;margin-top:4px">' + r.size + ' • ' + r.date + '</div></td>',
        '<td><code class="fox-sha-code">' + r.sha256.slice(0, 18) + '...' + r.sha256.slice(-10) + '</code><div style="margin-top:6px"><button type="button" class="fox-copy-btn" data-sha="' + r.sha256 + '">نسخ SHA-256</button></div></td>',
        '<td><a class="btn btn-primary" style="padding:8px 12px;font-size:12.5px;display:inline-block;white-space:nowrap" href="' + r.url + '" target="_blank" rel="noopener">تحميل تجريبي (.exe)</a></td>',
        '</tr>'
      ].join('');
    }).join('');

    host.innerHTML = [
      '<section class="fox-adv-wrap" aria-label="أدوات المقارنة والتوفير وسجل الإصدارات">',
      '  <div class="fox-adv-card" id="foxRoiCalc">',
      '    <div class="fox-adv-head">',
      '      <div>',
      '        <h2 class="fox-adv-title">حاسبة التوفير التقديرية (بدون نظام محاسبي منضبط)</h2>',
      '        <p class="fox-adv-sub">أرقام إرشادية بناءً على مدخلاتك لتقدير أثر تقليل عجز الدرج والهالك والآجل المنسي.</p>',
      '      </div>',
      '    </div>',
      '    <div class="fox-roi-grid">',
      '      <div class="fox-roi-field">',
      '        <label for="foxRoiDaily">متوسط مبيعاتك اليومية (ج.م)</label>',
      '        <input id="foxRoiDaily" type="number" min="500" max="500000" step="500" value="5000" />',
      '      </div>',
      '      <div class="fox-roi-field">',
      '        <label for="foxRoiLeak">نسبة العجز / الهالك التقديرية (%)</label>',
      '        <select id="foxRoiLeak">',
      '          <option value="1">1% (محل منظم)</option>',
      '          <option value="2" selected>2% (متوسط السوق)</option>',
      '          <option value="3">3% (زحمة يومية عالية)</option>',
      '          <option value="5">5% (هالك أو آجل غير مضبوط)</option>',
      '        </select>',
      '      </div>',
      '      <div class="fox-roi-field">',
      '        <label for="foxRoiPrice">باقة النظام للمقارنة (ج.م)</label>',
      '        <select id="foxRoiPrice">',
      '          <option value="3000" selected>FOX POS Basic — 3,000 ج.م</option>',
      '          <option value="4000">FOX Cafe Basic — 4,000 ج.م</option>',
      '          <option value="3200">FOX Mobile Basic — 3,200 ج.م</option>',
      '          <option value="4500">FOX Dental Basic — 4,500 ج.م</option>',
      '          <option value="4200">FOX Clinic Basic — 4,200 ج.م</option>',
      '        </select>',
      '      </div>',
      '    </div>',
      '    <div class="fox-roi-out">',
      '      <div class="fox-roi-kpi"><span>تقدير التسريب الشهري (30 يوم)</span><strong id="foxRoiMonthly">3,000 ج.م</strong></div>',
      '      <div class="fox-roi-kpi"><span>التوفير التقديري سنوياً</span><strong id="foxRoiYearly">36,000 ج.م</strong></div>',
      '      <div class="fox-roi-kpi"><span>فترة استرداد تكلفة الترخيص</span><strong id="foxRoiPayback">~1.0 شهر</strong></div>',
      '    </div>',
      '  </div>',
      '  <div class="fox-adv-card" id="foxCompareTable">',
      '    <div class="fox-adv-head">',
      '      <div>',
      '        <h2 class="fox-adv-title">لماذا FOX الأوفلاين مقابل البرامج السحابية باشتراك شهري؟</h2>',
      '        <p class="fox-adv-sub">مقارنة عملية على أرض الواقع لأصحاب المحلات والعيادات في مصر.</p>',
      '      </div>',
      '    </div>',
      '    <div class="fox-adv-table-wrap">',
      '      <table class="fox-adv-table">',
      '        <thead><tr><th>المعيار</th><th>أنظمة FOX (أوفلاين محلي)</th><th>البرامج السحابية التقليدية</th></tr></thead>',
      '        <tbody>',
      '          <tr><td><strong>انقطاع الإنترنت</strong></td><td><span class="fox-badge-ok">يعمل 100% بدون توقف</span> على جهازك المحلي</td><td>يتوقف الكاشير أو يبطؤ مع ضعف الشبكة</td></tr>',
      '          <tr><td><strong>نموذج الترخيص</strong></td><td>ترخيص دائم للجهاز الواحد وفق الشروط بدون اشتراك شهري إلزامي</td><td>اشتراك شهري أو سنوي متجدد مدى التشغيل</td></tr>',
      '          <tr><td><strong>ملكية البيانات</strong></td><td>قاعدة بيانات محلية على جهازك + نسخ احتياطي مشفر اختياري</td><td>البيانات مخزنة لدى طرف خارجي فقط</td></tr>',
      '          <tr><td><strong>سرعة الباركود والطباعة</strong></td><td>استجابة محلية فورية لطابعات 80mm ومسدس الباركود</td><td>تعتمد على استجابة المتصفح والاتصال</td></tr>',
      '          <tr><td><strong>الرقابة المالية</strong></td><td>فصل صلاحيات الكاشير، معالج إغلاق وردية، وسجل تدقيق محلي</td><td>تختلف حسب الباقة وغالباً بمصاريف إضافية</td></tr>',
      '        </tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
      '  <div class="fox-adv-card" id="foxReleasesChangelog">',
      '    <div class="fox-adv-head">',
      '      <div>',
      '        <h2 class="fox-adv-title">سجل الإصدارات الرسمية والتحقق ببصمة SHA-256 (5 أنظمة منشورة)</h2>',
      '        <p class="fox-adv-sub">روابط التحميل التجريبية المباشرة من GitHub Releases مع بصمة التحقق لسلامة كل ملف تثبيت.</p>',
      '      </div>',
      '    </div>',
      '    <div class="fox-adv-table-wrap">',
      '      <table class="fox-adv-table">',
      '        <thead><tr><th>النظام وأبرز التحديثات</th><th>الإصدار والحجم</th><th>بصمة التحقق SHA-256</th><th>التحميل</th></tr></thead>',
      '        <tbody>' + rowsHtml + '</tbody>',
      '      </table>',
      '    </div>',
      '  </div>',
            '  <div class="fox-adv-card" id="foxQuickQuiz">',
      '    <div class="fox-adv-head">',
      '      <div>',
      '        <h2 class="fox-adv-title">اختر نظامك المناسب في 30 ثانية</h2>',
      '        <p class="fox-adv-sub">حدّد نوع نشاطك وحجم شغلك وهنرشّحلك النظام والباقة الأنسب من الخمس أنظمة المنشورة.</p>',
      '      </div>',
      '    </div>',
      '    <div class="fox-quiz-grid">',
      '      <div class="fox-roi-field">',
      '        <label for="foxQuizType">1) نوع النشاط</label>',
      '        <select id="foxQuizType">',
      '          <option value="POS">سوبر ماركت / محل ملابس / بيع تجزئة أو جملة</option>',
      '          <option value="Cafe">كافيه / مطعم / تيك أواي ودليفري</option>',
      '          <option value="Dental">عيادة أو مركز أسنان</option>',
      '          <option value="Mobile">محل موبايلات أو مركز صيانة</option>',
      '          <option value="Clinic">عيادة طبية تخصصية أو مركز طبي</option>',
      '        </select>',
      '      </div>',
      '      <div class="fox-roi-field">',
      '        <label for="foxQuizSize">2) حجم التشغيل</label>',
      '        <select id="foxQuizSize">',
      '          <option value="Basic">جهاز واحد / بداية منظمة (باقة Basic)</option>',
      '          <option value="Pro" selected>ضغط يومي + صلاحيات كاشير ومخازن (باقة Pro)</option>',
      '          <option value="VIP">متابعة كاملة وتقارير متقدمة (باقة VIP)</option>',
      '        </select>',
      '      </div>',
      '    </div>',
      '    <div class="fox-quiz-res" id="foxQuizResult"></div>',
      '  </div>',
      '  <div class="fox-adv-card" id="foxFaqCard">',
      '    <div class="fox-adv-head">',
      '      <div>',
      '        <h2 class="fox-adv-title">الأسئلة الصريحة قبل ما تشتري</h2>',
      '        <p class="fox-adv-sub">إجابات واضحة بدون كلام تسويقي مبالغ فيه.</p>',
      '      </div>',
      '    </div>',
      '    <details class="fox-faq-item" open><summary>هل السيستم بيقف لو الإنترنت قطع في المحل أو العيادة؟</summary><p>لا. الأنظمة الخمسة تعمل 100% أوفلاين على جهازك المحلي، فالبيع والطباعة والباركود والورديات لا تتأثر نهائياً بانقطاع الإنترنت.</p></details>',
      '    <details class="fox-faq-item"><summary>هل فيه اشتراك شهري إلزامي؟</summary><p>لا. الترخيص دائم للجهاز الواحد وفق شروط الباقة المختارة بدون اشتراكات شهرية إلزامية لتشغيل النظام المحلي.</p></details>',
      '    <details class="fox-faq-item"><summary>إزاي أتأكد إن ملف التثبيت سليم ومش متعدل عليه؟</summary><p>كل ملف تثبيت في سجل الإصدارات فوق منشور مباشرة على GitHub Releases ومعاه بصمة التحقق الرقمية SHA-256 لمطابقتها على جهازك قبل التثبيت.</p></details>',
      '    <details class="fox-faq-item"><summary>إيه اللي بيحصل لبياناتي لو الهارد باظ أو عملت ويندوز جديد؟</summary><p>تقدر تاخد نسخة احتياطية محلية مشفرة بضغطة زر في أي وقت واستعادتها بنفس الدقة، مع وجود أداة FOX Master Vault لتنظيم النسخ اليومية.</p></details>',
      '    <details class="fox-faq-item"><summary>إزاي أجرّب النظام قبل الشراء؟</summary><p>تقدر تحمل النسخة التجريبية المباشرة (.exe) لأي نظام من الخمسة فوق وتختبره على جهازك وطابعتك قبل ما تتواصل معنا على واتساب الرسمي 01558565832.</p></details>',
      '  </div>',
      '</section>'
    ].join('');

    function recalc() {
      var daily = Math.max(0, Number((document.getElementById('foxRoiDaily') || {}).value || 0));
      var pct = Math.max(0.5, Number((document.getElementById('foxRoiLeak') || {}).value || 2));
      var price = Math.max(1, Number((document.getElementById('foxRoiPrice') || {}).value || 3000));
      var monthly = daily * 30 * (pct / 100);
      var yearly = monthly * 12;
      var months = monthly > 0 ? (price / monthly) : 0;
      var elM = document.getElementById('foxRoiMonthly');
      var elY = document.getElementById('foxRoiYearly');
      var elP = document.getElementById('foxRoiPayback');
      if (elM) elM.textContent = fmt(monthly) + ' ج.م';
      if (elY) elY.textContent = fmt(yearly) + ' ج.م';
      if (elP) elP.textContent = months > 0 ? ('~' + months.toFixed(1) + ' شهر') : '—';
    }

    ['foxRoiDaily', 'foxRoiLeak', 'foxRoiPrice'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', recalc);
        el.addEventListener('change', recalc);
      }
    });
    recalc();

    function updateQuiz() {
      var key = (document.getElementById('foxQuizType') || {}).value || 'POS';
      var tier = (document.getElementById('foxQuizSize') || {}).value || 'Pro';
      var rel = RELEASES.filter(function (x) { return x.key === key; })[0] || RELEASES[0];
      var box = document.getElementById('foxQuizResult');
      if (!box || !rel) return;
      box.innerHTML = [
        '<div>',
        '  <div style="font-size:12px;color:#047857;font-weight:800">الترشيح الأنسب لنشاطك:</div>',
        '  <div style="font-size:16px;font-weight:800;margin-top:2px">' + rel.name + ' (' + rel.version + ') — باقة ' + tier + '</div>',
        '  <div style="font-size:12.5px;color:var(--text-muted);margin-top:2px">' + rel.notes + '</div>',
        '</div>',
        '<div style="display:flex;gap:8px;flex-wrap:wrap">',
        '  <a class="btn btn-primary" style="padding:9px 14px;font-size:13px" href="' + rel.url + '" target="_blank" rel="noopener">تحميل النسخة التجريبية (.exe)</a>',
        '</div>'
      ].join('');
    }
    ['foxQuizType', 'foxQuizSize'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', updateQuiz);
    });
    updateQuiz();

    host.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.fox-copy-btn') : null;
      if (!btn) return;
      var sha = btn.getAttribute('data-sha') || '';
      if (navigator.clipboard && sha) {
        navigator.clipboard.writeText(sha).then(function () {
          var prev = btn.textContent;
          btn.textContent = 'تم النسخ';
          setTimeout(function () { btn.textContent = prev; }, 1600);
        }).catch(function () {});
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
