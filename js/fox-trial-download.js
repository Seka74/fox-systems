/* FOX Systems & FOX Agency — Direct 5-System Trial Download & Per-Visitor Dedicated Code Engine
 * Strict Scope: 5 Published Systems ONLY (POS v4.1.0, Cafe/Dental/Mobile/Clinic v2.1.0 (7-Day Trial)).
 * Payment & Coupons remain explicitly locked (saleEnabled: false). */
(function () {
  'use strict';

  var WA_NUMBER = '201558565832';
  var STORAGE_VID = 'fox_visitor_id_v1';
  var STORAGE_CODES = 'fox_trial_codes_v1';

  var SYSTEMS = [
    {
      id: 'fox-pos',
      codeKey: 'POS',
      name: 'FOX POS — ERP Edition',
      sector: 'المحلات والسوبر ماركت والتجزئة',
      version: 'v4.1.0',
      size: '23.73 MB',
      sha256: '0875A48479998A812859F2C854FE04EC7E8F8E9F32124B5AA7A7CACBF13A42A7',
      url: 'https://github.com/Seka74/fox-pos/releases/download/v4.1.0/FOX_POS_Setup_v4.1.0.exe'
    },
    {
      id: 'fox-cafe',
      codeKey: 'CAFE',
      name: 'FOX Cafe & Restaurant',
      sector: 'الكافيهات والمطاعم',
      version: 'v2.1.0',
      size: '23.72 MB',
      sha256: '555CAD135CC63DD48DEA7D9CF44600BBD91C89ADA4B9FFD380B1E56C5613BD71',
      url: 'https://github.com/Seka74/fox-cafe/releases/download/v2.1.0/FOX_Cafe_Setup_v2.1.0.exe'
    },
    {
      id: 'fox-dental',
      codeKey: 'DENTAL',
      name: 'FOX Dental Clinic & Center',
      sector: 'عيادات ومراكز الأسنان',
      version: 'v2.1.0',
      size: '23.72 MB',
      sha256: 'A553561A2BE31F686AF85FB3D6D85802FC2367DD25F7EFFC44DC0880081D4A34',
      url: 'https://github.com/Seka74/fox-dental/releases/download/v2.1.0/FOX_Dental_Setup_v2.1.0.exe'
    },
    {
      id: 'fox-mobile',
      codeKey: 'MOBILE',
      name: 'FOX Mobile & Maintenance',
      sector: 'محلات الموبايل ومراكز الصيانة',
      version: 'v2.1.0',
      size: '23.71 MB',
      sha256: '1F971B10276ABDD2FB5AA0F42EFB1DCF8EE5DA72BD44932E352859AA03F74F5A',
      url: 'https://github.com/Seka74/fox-mobile/releases/download/v2.1.0/FOX_Mobile_Setup_v2.1.0.exe'
    },
    {
      id: 'fox-clinic',
      codeKey: 'CLINIC',
      name: 'FOX Clinic & Medical Center',
      sector: 'العيادات والمراكز الطبية',
      version: 'v2.1.0',
      size: '23.7 MB',
      sha256: '5A0254222D4497902C8AF0A6F329FC1E3E49C8B97F6C9D93F41486561C6E1F26',
      url: 'https://github.com/Seka74/fox-clinic/releases/download/v2.1.0/FOX_Clinic_Setup_v2.1.0.exe'
    }
  ];

  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function randToken(len) {
    var out = '';
    try {
      var arr = new Uint8Array(len);
      (window.crypto || window.msCrypto).getRandomValues(arr);
      for (var i = 0; i < len; i++) out += ALPHABET[arr[i] % ALPHABET.length];
      return out;
    } catch (e) {
      for (var j = 0; j < len; j++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      return out;
    }
  }

  function hashCheck(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    var out = '';
    for (var k = 0; k < 4; k++) {
      out += ALPHABET[(h >>> (k * 5)) % ALPHABET.length];
    }
    return out;
  }

  function getVisitorId() {
    try {
      var v = localStorage.getItem(STORAGE_VID);
      if (v && /^[A-Z2-9]{4}$/.test(v)) return v;
      v = randToken(4);
      localStorage.setItem(STORAGE_VID, v);
      return v;
    } catch (e) {
      return randToken(4);
    }
  }

  function getTrialCode(sysIdOrKey) {
    var sys = findSystem(sysIdOrKey);
    if (!sys) return null;
    var vid = getVisitorId();
    var map = {};
    try { map = JSON.parse(localStorage.getItem(STORAGE_CODES) || '{}') || {}; } catch (e) { map = {}; }
    if (map[sys.id] && /^FOX-TRIAL-[A-Z]+-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(map[sys.id])) {
      return map[sys.id];
    }
    var chk = hashCheck(vid + '|' + sys.codeKey + '|FOX2026');
    var code = 'FOX-TRIAL-' + sys.codeKey + '-' + vid + '-' + chk;
    map[sys.id] = code;
    try { localStorage.setItem(STORAGE_CODES, JSON.stringify(map)); } catch (e) {}
    return code;
  }

  function findSystem(idOrKey) {
    var k = String(idOrKey || '').toLowerCase().trim();
    for (var i = 0; i < SYSTEMS.length; i++) {
      if (SYSTEMS[i].id === k || SYSTEMS[i].codeKey.toLowerCase() === k) return SYSTEMS[i];
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('foxTrialModalCss')) return;
    var st = document.createElement('style');
    st.id = 'foxTrialModalCss';
    st.textContent = [
      '#foxTrialOverlay{position:fixed;inset:0;z-index:10050;background:rgba(4,8,18,.82);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px}',
      '#foxTrialOverlay.open{display:flex}',
      '.fox-trial-box{width:100%;max-width:540px;max-height:92vh;overflow-y:auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-top:3px solid #ea580c;border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.6);direction:rtl;font-family:inherit}',
      '.fox-trial-code-box{background:#020617;border:1px dashed #38bdf8;border-radius:12px;padding:14px;margin:14px 0;text-align:center}',
      '.fox-trial-code-val{font-family:Consolas,monospace;font-size:21px;font-weight:900;letter-spacing:1.2px;color:#38bdf8;direction:ltr;display:block;margin:6px 0}',
      '.fox-trial-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}',
      '@media(max-width:480px){.fox-trial-actions{grid-template-columns:1fr}.fox-trial-code-val{font-size:17px}}'
    ].join('');
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    var ov = document.getElementById('foxTrialOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'foxTrialOverlay';
      ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function close() {
    var ov = document.getElementById('foxTrialOverlay');
    if (ov) ov.classList.remove('open');
  }

  function open(sysIdOrKey) {
    var sys = findSystem(sysIdOrKey) || SYSTEMS[0];
    var code = getTrialCode(sys.id);
    var ov = ensureModal();
    var waMsg = encodeURIComponent(
      'السلام عليكم م/ السيد علام، حمّلت النسخة التجريبية من ' + sys.name + ' (' + sys.version + ')\n' +
      'كود التجربة المخصص الخاص بي: ' + code + '\n' +
      '(استفسار وتوثيق تجربة — بدون دفع إلكتروني)'
    );
    ov.innerHTML = [
      '<div class="fox-trial-box" role="dialog" aria-modal="true" aria-label="تحميل النسخة التجريبية وكود الزائر">',
      '  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">',
      '    <div><span style="font-size:11.5px;font-weight:800;color:#34d399;background:rgba(16,185,129,.15);padding:3px 9px;border-radius:999px">النسخة التجريبية الرسمية • ' + sys.version + '</span><h3 style="margin:6px 0 0;font-size:18px">' + sys.name + '</h3></div>',
      '    <button type="button" id="foxTrialCloseBtn" style="background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:700">إغلاق</button>',
      '  </div>',
      '  <p style="font-size:13px;color:#cbd5e1;line-height:1.7;margin:0">تم تخصيص كود متابعة تجريبي فريد لمتصفحك لتوثيق تجربتك عبر واتساب. <strong>ملاحظة:</strong> النسخة التجريبية (.exe) تعمل لمدة <strong>7 أيام مجاناً من أول تشغيل</strong>، وتقدر تدخل كود الزائر المخصص لك داخل شاشة التفعيل بالبرنامج لتوثيق وتفعيل التجربة الـ7 أيام فوراً.</p>',
      '  <div class="fox-trial-code-box">',
      '    <div style="font-size:12px;color:#94a3b8">كود التجربة المخصص لك (' + sys.codeKey + '):</div>',
      '    <code class="fox-trial-code-val" id="foxTrialCodeText">' + code + '</code>',
      '    <button type="button" id="foxTrialCopyCodeBtn" style="margin-top:6px;padding:7px 14px;border-radius:8px;border:1px solid #38bdf8;background:rgba(56,189,248,.14);color:#e0f2fe;font-weight:800;font-size:12.5px;cursor:pointer">نسخ الكود المخصص</button>',
      '  </div>',
      '  <div style="background:#111827;border:1px solid #1e293b;border-radius:10px;padding:10px 12px;font-size:12px;color:#94a3b8">',
      '    <div>الحجم: <strong style="color:#f8fafc">' + sys.size + '</strong> • النظام يعمل أوفلاين على Windows</div>',
      '    <div style="margin-top:4px;word-break:break-all;direction:ltr;font-family:Consolas,monospace;font-size:11px;color:#cbd5e1">SHA-256: ' + sys.sha256 + '</div>',
      '  </div>',
      '  <div class="fox-trial-actions">',
      '    <a href="' + sys.url + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;padding:11px 14px;border-radius:10px;background:#ea580c;color:#fff;font-weight:800;font-size:13.5px;text-decoration:none;text-align:center">تحميل ملف التثبيت (.exe)</a>',
      '    <a href="https://wa.me/' + WA_NUMBER + '?text=' + waMsg + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;padding:11px 14px;border-radius:10px;background:#15803d;color:#fff;font-weight:800;font-size:13px;text-decoration:none;text-align:center">توثيق الكود على واتساب</a>',
      '  </div>',
      '  <div style="margin-top:12px;font-size:11.5px;color:#fbbf24;text-align:center">ملاحظة: البيع الإلكتروني والدفع والكوبونات مقفولة صراحةً — هذه النسخة للتجربة المحلية فقط.</div>',
      '</div>'
    ].join('');
    ov.classList.add('open');

    var closeBtn = document.getElementById('foxTrialCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', close);
    var copyBtn = document.getElementById('foxTrialCopyCodeBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(function () {});
        copyBtn.textContent = 'تم النسخ ✓';
        setTimeout(function () { copyBtn.textContent = 'نسخ الكود المخصص'; }, 1800);
      });
    }
  }

  window.FOX_TRIAL = {
    saleEnabled: false,
    systems: SYSTEMS,
    getVisitorId: getVisitorId,
    getTrialCode: getTrialCode,
    open: open,
    close: close
  };
})();
