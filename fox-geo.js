/**
 * FOX Systems — Global GeoIP, Anti-VPN Shield, Mandatory Country Gate & Dynamic Localization Engine (v1.0)
 * - Auto-detects visitor country/city via IP + blocks VPN/Proxy/Timezone-spoofing
 * - Mandatory Country Confirmation Gate (Login optional)
 * - Dynamic Pricing, Currency, Dialect (Egyptian / Gulf / Arab / English LTR), Compliance Badges & Payment Methods
 * - Admin Preview Mode: append ?preview=SA | AE | KW | IQ | JO | LY | EG | US to any URL
 */
(function () {
    const PROFILES = {
        EG: {
            code: 'EG', flag: '🇪🇬', nameAr: 'مصر', nameEn: 'Egypt',
            currency: 'ج.م', currencyCode: 'EGP', rate: 1, roundTo: 50,
            dialect: 'eg', lang: 'ar', dir: 'rtl',
            compliance: '⚡ النسخة المصرية — يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) + ترخيص ترخيص دائم للجهاز الواحد وفق الشروط بدون اشتراكات شهرية',
            cardTag: '🇪🇬 متوافق مع السوق المصري (طرق الدفع مؤجلة لحين اعتماد البوابة)',
            payments: [
                'طرق الدفع الإلكترونية مؤجلة لحين اعتماد البوابة (01558565832)',
                'طرق الدفع مؤجلة لحين اعتماد البوابة',
                'تحويل بنكي مباشر',
                'Airtm (دفع إلكتروني)',
            ],
            monthlyComp: 750,
        },
        SA: {
            code: 'SA', flag: '🇸🇦', nameAr: 'المملكة العربية السعودية', nameEn: 'Saudi Arabia',
            currency: 'ر.س', currencyCode: 'SAR', rate: 0.42, roundTo: 50,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة السعودية الرسمية — تدعم ضريبة 15% + QR فاتورة زاتكا (ZATCA) + مدى',
            cardTag: '🇸🇦 النسخة السعودية (ZATCA QR + ضريبة 15%)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 299,
        },
        AE: {
            code: 'AE', flag: '🇦🇪', nameAr: 'الإمارات العربية المتحدة', nameEn: 'UAE',
            currency: 'د.إ', currencyCode: 'AED', rate: 0.40, roundTo: 50,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة الإماراتية — متوافقة مع ضريبة القيمة المضافة VAT 5% والعمل يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in)',
            cardTag: '🇦🇪 النسخة الإماراتية (VAT 5% + سحابة لايف)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 290,
        },
        KW: {
            code: 'KW', flag: '🇰🇼', nameAr: 'الكويت', nameEn: 'Kuwait',
            currency: 'د.ك', currencyCode: 'KWD', rate: 0.036, roundTo: 5,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة الكويتية — تدعم KNET وضريبة 0% + ترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط',
            cardTag: '🇰🇼 النسخة الكويتية (KNET + ضريبة 0%)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 25,
        },
        QA: {
            code: 'QA', flag: '🇶🇦', nameAr: 'قطر', nameEn: 'Qatar',
            currency: 'ر.ق', currencyCode: 'QAR', rate: 0.40, roundTo: 50,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة القطرية — ترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط بدون اشتراكات شهرية',
            cardTag: '🇶🇦 النسخة القطرية (أوفلاين + متابعة الجوال)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 290,
        },
        OM: {
            code: 'OM', flag: '🇴🇲', nameAr: 'سلطنة عُمان', nameEn: 'Oman',
            currency: 'ر.ع', currencyCode: 'OMR', rate: 0.042, roundTo: 5,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة العُمانية — ضريبة VAT 5% اختيارية + ترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط',
            cardTag: '🇴🇲 النسخة العُمانية (VAT 5% + أوفلاين)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 30,
        },
        BH: {
            code: 'BH', flag: '🇧🇭', nameAr: 'البحرين', nameEn: 'Bahrain',
            currency: 'د.ب', currencyCode: 'BHD', rate: 0.040, roundTo: 5,
            dialect: 'gulf', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة البحرينية — ترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط + متابعة الجوال لايف',
            cardTag: '🇧🇭 النسخة البحرينية (VAT 10% + أوفلاين)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 30,
        },
        IQ: {
            code: 'IQ', flag: '🇮🇶', nameAr: 'العراق', nameEn: 'Iraq',
            currency: '$', currencyCode: 'USD', rate: 0.075, roundTo: 10,
            dialect: 'arab', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة العراقية — يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) حتى عند انقطاع الإنترنت والكهرباء + ترخيص دائم',
            cardTag: '🇮🇶 النسخة العراقية (يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) • دينار/دولار)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 60,
        },
        JO: {
            code: 'JO', flag: '🇯🇴', nameAr: 'الأردن', nameEn: 'Jordan',
            currency: '$', currencyCode: 'USD', rate: 0.080, roundTo: 10,
            dialect: 'arab', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة الأردنية — تدعم الدينار الأردني و CliQ + ترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط',
            cardTag: '🇯🇴 النسخة الأردنية (JOD • CliQ • أوفلاين)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 65,
        },
        LY: {
            code: 'LY', flag: '🇱🇾', nameAr: 'ليبيا', nameEn: 'Libya',
            currency: '$', currencyCode: 'USD', rate: 0.072, roundTo: 10,
            dialect: 'arab', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة الليبية — يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) بدون إنترنت وبترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط',
            cardTag: '🇱🇾 النسخة الليبية (يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) • دينار ليبي)',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 55,
        },
        ARAB: {
            code: 'ARAB', flag: '🌍', nameAr: 'الدول العربية', nameEn: 'Arab World',
            currency: '$', currencyCode: 'USD', rate: 0.068, roundTo: 10,
            dialect: 'arab', lang: 'ar', dir: 'rtl',
            compliance: '✅ النسخة العربية الدولية — يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) + اختيار عملة بلدك + ترخيص دائم',
            cardTag: '🌍 النسخة العربية الدولية (يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in))',
            payments: [
                'Airtm (دفع دولي)',
                'تحويل بنكي دولي (SWIFT / IBAN)',
            ],
            monthlyComp: 55,
        },
        GLOBAL: {
            code: 'GLOBAL', flag: '🌐', nameAr: 'العالم (النسخة الدولية)', nameEn: 'International',
            currency: '$', currencyCode: 'USD', rate: 0.095, roundTo: 10,
            dialect: 'en', lang: 'en', dir: 'ltr',
            compliance: '✅ Global Edition — يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) Desktop + Live Mobile Control (Lifetime License)',
            cardTag: '🌐 Global Edition (Multi-Currency + VAT Ready)',
            payments: [
                'Airtm (Instant Global Payment)',
                'International Bank Transfer (SWIFT / IBAN)',
            ],
            monthlyComp: 79,
        },
    };

    const ARAB_CODES = new Set(['EG','SA','AE','KW','QA','OM','BH','IQ','JO','LY','YE','SD','DZ','MA','TN','PS','LB','SY','MR','SO','DJ','KM']);
    const VPN_ISP_RE = /nordvpn|expressvpn|surfshark|mullvad|proton|cyberghost|windscribe|private internet|pia|digitalocean|المتاجر الكبرى|aws|google cloud|hetzner|ovh|linode|vultr|cloudflare warp|m247|datacamp|leaseweb|choopa|scaleway|contabo|tor exit/i;

    const EN_SYSTEMS = {
        'fox-pos':    { title: 'FOX POS — ERP Edition', subtitle: 'Complete Retail, Inventory & Accounting System', desc: 'For supermarkets, retail stores, clothing shops, and wholesale businesses.' },
        'fox-cafe':   { title: 'FOX Cafe & Restaurant', subtitle: 'Tables, Kitchen KDS, Delivery & Recipe Costing', desc: 'For cafes, restaurants, takeaway, and delivery operations.' },
        'fox-cyber':  { title: 'FOX Cyber & PlayStation', subtitle: 'PS5/PS4 Rooms, PC Gaming Lounge & Buffet POS', desc: 'Live minute timers, single/multi switching, VIP wallets & tournaments.' },
        'fox-mobile': { title: 'FOX Mobile & Repair', subtitle: 'IMEI Inventory, Repair Tickets & Technician Commissions', desc: 'Unified phone sales, repair center tracking, and WhatsApp alerts.' },
        'fox-dental': { title: 'FOX Dental Clinic', subtitle: '32-Tooth FDI Chart, Installments, Lab & Prescriptions', desc: 'Complete offline dental clinic ERP with X-ray archive & appointments.' },
        'fox-gym':    { title: 'FOX Gym & Fitness', subtitle: 'QR Access Gate, Subscriptions, InBody & PT Commissions', desc: 'Full gym management with freeze tracking, lockers & supplement bar.' },
    };

    const GULF_SYSTEMS = {
        'fox-pos':    { subtitle: 'نظام نقاط البيع والمخزون والمحاسبة الشامل (ضريبي)', desc: 'للأسواق المركزية، التموينات، محلات التجزئة والجملة — يدعم الضريبة والباركود.' },
        'fox-cafe':   { subtitle: 'نظام إدارة المقاهي والمطاعم والمطبخ السحابي', desc: 'للمقاهي والمطاعم والطلبات الخارجية والتوصيل مع خصم الخامات آلياً.' },
        'fox-cyber':  { subtitle: 'نظام إدارة صالات الألعاب والبلايستيشن واللاونج', desc: 'لصالات PS5 و PC وغرف VIP والبلياردو مع بوفيه مدمج ومحافظ عملاء.' },
        'fox-mobile': { subtitle: 'نظام محلات الجوالات ومراكز الصيانة بالـ IMEI', desc: 'بيع الأجهزة والإكسسوارات وتذاكر الصيانة مع تنبيهات واتساب سريعة للعميل.' },
        'fox-dental': { subtitle: 'نظام إدارة عيادات ومراكز طب الأسنان المتكامل', desc: 'خريطة 32 سن تفاعلية، خطط العلاج والأقساط، المختبرات، وأرشيف الأشعة.' },
        'fox-gym':    { subtitle: 'نظام إدارة الأندية الرياضية واللياقة البدنية', desc: 'بوابة دخول QR، إدارة الاشتراكات والتجميد، المدربين والعمولات، وبار المكملات.' },
    };

    const state = {
        ready: false,
        vpnBlocked: false,
        vpnReason: '',
        countryCode: 'EG',
        countryName: 'مصر',
        city: '',
        ip: '',
        profile: PROFILES.EG,
        customRates: {},
        listeners: [],
    };

    function getProfileFor(code) {
        const c = String(code || 'EG').toUpperCase();
        if (PROFILES[c]) return PROFILES[c];
        if (ARAB_CODES.has(c)) return { ...PROFILES.ARAB, code: c };
        return { ...PROFILES.GLOBAL, code: c || 'GLOBAL' };
    }

    function convertPrice(egpAmount) {
        const base = Number(egpAmount || 0);
        if (!base) return 0;
        const p = state.profile;
        const mult = Number(state.customRates[p.code] || p.rate || 1);
        const raw = base * mult;
        const step = p.roundTo || 10;
        return Math.max(step, Math.round(raw / step) * step);
    }

    function formatPrice(egpAmount, alreadyConverted = false) {
        const val = alreadyConverted ? Math.round(Number(egpAmount || 0)) : convertPrice(egpAmount);
        const numStr = val.toLocaleString('en-US');
        return state.profile.currency === '$' ? `$${numStr}` : `${numStr} ${state.profile.currency}`;
    }

    function applyDocumentLang() {
        const isEn = state.profile.lang === 'en';
        document.documentElement.lang = isEn ? 'en' : 'ar';
        document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    }

    function renderVpnShield(reason) {
        if (document.getElementById('fox-vpn-shield')) return;
        const el = document.createElement('div');
        el.id = 'fox-vpn-shield';
        el.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:radial-gradient(circle at top,#1c0a18,#040814 65%);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#f1f5f9;';
        el.innerHTML = `
            <div style="max-width:480px;width:100%;background:#0c1426;border:2px solid #ff3b5c;border-radius:22px;padding:28px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,0.8),0 0 36px rgba(255,59,92,0.25);">
                <div style="font-size:52px;margin-bottom:8px;">🛡️</div>
                <h2 style="color:#ff5c7c;font-size:22px;margin-bottom:8px;">تم اكتشاف اتصال VPN أو Proxy</h2>
                <p style="font-size:13.5px;color:#cbd5e1;line-height:1.75;margin-bottom:14px;">
                    لضمان عرض <strong>النسخة الرسمية والأسعار الصحيحة لبلدك</strong> وحماية المتجر، لا يُسمح بالدخول عبر VPN أو Proxy أو اتصالات غير مباشرة.
                </p>
                <div style="background:rgba(255,59,92,0.12);border:1px solid rgba(255,59,92,0.35);border-radius:12px;padding:10px;font-size:12px;color:#fda4af;margin-bottom:16px;">
                    يرجى إيقاف تطبيق الـ VPN والاتصال بشبكة <strong>الواي فاي (Wi-Fi)</strong> أو <strong>بيانات الهاتف (Mobile Data)</strong> العادية ثم الضغط على إعادة الفحص.
                </div>
                <button onclick="location.reload()" style="width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#00e5ff,#0284c7);color:#02131f;font-weight:900;font-size:15px;cursor:pointer;font-family:inherit;">🔄 أوقفت الـ VPN — إعادة الفحص الآن</button>
            </div>`;
        document.body.appendChild(el);
    }

    function renderCountryGate() {
        if (sessionStorage.getItem('fox_geo_confirmed') === state.profile.code) return;
        if (document.getElementById('fox-country-gate')) return;
        const p = state.profile;
        const isEn = p.lang === 'en';
        const countryTitle = isEn ? (state.countryName || p.nameEn) : (state.countryName || p.nameAr);
        const el = document.createElement('div');
        el.id = 'fox-country-gate';
        el.style.cssText = `position:fixed;inset:0;z-index:999990;background:radial-gradient(circle at 50% 15%,rgba(0,229,255,0.18),rgba(4,9,20,0.96) 60%),rgba(4,9,20,0.98);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,system-ui,sans-serif;direction:${p.dir};color:#f1f5f9;`;
        el.innerHTML = `
            <div style="max-width:430px;width:100%;background:linear-gradient(180deg,#0e1a33 0%,#081022 100%);border:1.5px solid rgba(0,229,255,0.45);border-radius:26px;padding:28px 24px 24px;text-align:center;box-shadow:0 28px 80px rgba(0,0,0,0.78),0 0 42px rgba(0,229,255,0.16);position:relative;overflow:hidden;">
                <div style="position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:220px;height:120px;background:radial-gradient(circle,rgba(0,229,255,0.28),transparent 70%);pointer-events:none;"></div>

                <img src="./assets/fox-logo.jpg" alt="FOX Systems" style="width:72px;height:72px;border-radius:50%;border:2.5px solid #00e5ff;box-shadow:0 0 26px rgba(0,229,255,0.42);margin:0 auto 12px;display:block;object-fit:cover;" onerror="this.style.display='none'">

                <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;background:rgba(0,230,118,0.12);border:1px solid rgba(0,230,118,0.42);color:#6ee7b7;font-size:13px;font-weight:900;margin-bottom:14px;">
                    <span style="font-size:18px;line-height:1;">${p.flag}</span>
                    <span>${countryTitle}</span>
                    <span style="opacity:0.45;">•</span>
                    <span style="font-family:Consolas,monospace;color:#00e5ff;">${p.currencyCode}</span>
                </div>

                <h2 style="font-size:22px;font-weight:900;color:#fff;margin:0 0 8px;line-height:1.35;">
                    ${isEn ? 'Welcome to FOX Systems' : 'أهلاً بك في FOX Systems'}
                </h2>
                <p style="font-size:13.5px;color:#94a3b8;margin:0 0 16px;line-height:1.65;">
                    ${isEn
                        ? `Your store is customized for <strong>${countryTitle}</strong> with local <strong>${p.currencyCode}</strong> pricing.`
                        : `تم ضبط المتجر والأسعار تلقائياً لـ <strong>${countryTitle}</strong> بعملة <strong>(${p.currency})</strong>.`}
                </p>

                <div style="background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.26);border-radius:14px;padding:11px 14px;font-size:12.5px;color:#bae6fd;font-weight:800;margin-bottom:20px;line-height:1.55;">
                    ${p.compliance}
                </div>

                <button id="fox-geo-enter-btn" style="width:100%;padding:14px 18px;border-radius:14px;border:none;background:linear-gradient(135deg,#00e5ff 0%,#0284c7 100%);color:#02131f;font-weight:900;font-size:15.5px;cursor:pointer;font-family:inherit;margin-bottom:10px;box-shadow:0 8px 24px rgba(0,229,255,0.28);">
                    ${isEn ? '🚀 Enter Official Store' : '🚀 دخول للمتجر الرسمي الآن'}
                </button>

                <button id="fox-geo-google-btn" style="width:100%;padding:12px 16px;border-radius:14px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#f8fafc;font-weight:800;font-size:13.5px;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:9px;">
                    <svg width="17" height="17" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/></svg>
                    <span>${isEn ? 'Continue with Google (Optional)' : 'تسجيل الدخول بحساب Google (اختياري)'}</span>
                </button>
            </div>`;
        document.body.appendChild(el);

        document.getElementById('fox-geo-enter-btn').onclick = () => {
            sessionStorage.setItem('fox_geo_confirmed', p.code);
            el.remove();
            renderGeoRibbon();
        };
        document.getElementById('fox-geo-google-btn').onclick = () => {
            sessionStorage.setItem('fox_geo_confirmed', p.code);
            el.remove();
            renderGeoRibbon();
            if (typeof window.loginGoogle === 'function') window.loginGoogle();
            else if (typeof window.openAuth === 'function') window.openAuth();
        };
    }

    function renderGeoRibbon() {
        const old = document.getElementById('fox-geo-ribbon');
        if (old) old.remove();
        return;
        const p = state.profile;
        let bar = document.getElementById('fox-geo-ribbon');
        if (!bar) {
            bar = document.createElement('div');
            bar.id = 'fox-geo-ribbon';
            bar.style.cssText = 'background:linear-gradient(90deg,rgba(14,165,233,0.18),rgba(0,245,155,0.14));border-bottom:1px solid rgba(0,229,255,0.35);padding:6px 14px;font-size:12.5px;font-weight:800;color:#e0f2fe;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center;';
            const hdr = document.querySelector('.store-header');
            if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
        }
        bar.innerHTML = `<span>${p.flag} <strong>${p.lang === 'en' ? (state.countryName || p.nameEn) : (state.countryName || p.nameAr)}</strong> (${p.currencyCode})</span><span style="opacity:0.5;">|</span><span>${p.compliance}</span>`;
    }

    function notifyAll() {
        applyDocumentLang();
        if (sessionStorage.getItem('fox_geo_confirmed') === state.profile.code) renderGeoRibbon();
        state.listeners.forEach(fn => { try { fn(window.FOX_GEO); } catch {} });
    }

    async function detectVisitorGeo() {
        const sp = new URLSearchParams(location.search);
        const preview = (sp.get('preview') || sp.get('country') || '').trim().toUpperCase();
        const isPreview = Boolean(preview);

        // Load cached geo if fresh (15 min) & not previewing
        if (!isPreview) {
            try {
                const cached = JSON.parse(sessionStorage.getItem('fox_geo_cache') || 'null');
                if (cached && (Date.now() - cached.ts) < 900000 && !cached.vpnBlocked) {
                    Object.assign(state, cached, { profile: getProfileFor(cached.countryCode), ready: true });
                    notifyAll();
                    renderCountryGate();
                    return;
                }
            } catch {}
        }

        if (isPreview) {
            const p = getProfileFor(preview);
            state.countryCode = p.code;
            state.countryName = p.lang === 'en' ? p.nameEn : p.nameAr;
            state.city = 'Preview';
            state.profile = p;
            state.ready = true;
            sessionStorage.setItem('fox_geo_confirmed', p.code);
            notifyAll();
            return;
        }

        // Live IP + Anti-VPN Check (ipwho.is with 4s timeout)
        const ctrl = new AbortController();
        const tm = setTimeout(() => ctrl.abort(), 4500);
        try {
            const r = await fetch('https://ipwho.is/', { signal: ctrl.signal });
            clearTimeout(tm);
            const d = await r.json();
            if (d && d.success !== false && d.country_code) {
                const cc = String(d.country_code).toUpperCase();
                const ispStr = `${d.connection?.isp || ''} ${d.connection?.org || ''} ${d.connection?.domain || ''}`;
                const browserTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
                const ipTz = d.timezone?.id || '';
                const isExplicitVpn = Boolean(d.security?.vpn || d.security?.proxy || d.security?.tor);
                const isDatacenter = VPN_ISP_RE.test(ispStr);
                const isEgyptSpoof = (cc === 'EG' && browserTz && !/Cairo|Egypt/i.test(browserTz) && (isDatacenter || !/Africa\//i.test(browserTz)));

                if (isExplicitVpn || isDatacenter || isEgyptSpoof) {
                    state.vpnBlocked = true;
                    state.vpnReason = isExplicitVpn ? 'VPN/Proxy' : isDatacenter ? 'Datacenter IP' : 'Timezone Mismatch';
                    state.ready = true;
                    renderVpnShield(state.vpnReason);
                    return;
                }

                const prof = getProfileFor(cc);
                state.countryCode = cc;
                state.countryName = prof.lang === 'en' ? (d.country || prof.nameEn) : (PROFILES[cc]?.nameAr || d.country || prof.nameAr);
                state.city = d.city || '';
                state.ip = d.ip || '';
                state.profile = prof;
                state.ready = true;
                try {
                    sessionStorage.setItem('fox_geo_cache', JSON.stringify({
                        countryCode: state.countryCode, countryName: state.countryName, city: state.city, ip: state.ip, vpnBlocked: false, ts: Date.now()
                    }));
                } catch {}
                notifyAll();
                renderCountryGate();
                return;
            }
        } catch {} finally { clearTimeout(tm); }

        // Fallback if GeoIP API is unreachable -> default Egypt cleanly without breaking site
        state.profile = PROFILES.EG;
        state.countryCode = 'EG';
        state.countryName = 'مصر';
        state.ready = true;
        notifyAll();
        renderCountryGate();
    }

    window.FOX_GEO = {
        PROFILES,
        get state() { return state; },
        get profile() { return state.profile; },
        get isEn() { return state.profile.lang === 'en'; },
        get dialect() { return state.profile.dialect; },
        convertPrice,
        formatPrice,
        setCustomRates(ratesObj) {
            if (ratesObj && typeof ratesObj === 'object') {
                state.customRates = ratesObj;
                notifyAll();
            }
        },
        localizeSystem(sys) {
            const d = state.profile.dialect;
            if (d === 'en' && EN_SYSTEMS[sys.id]) return { ...sys, ...EN_SYSTEMS[sys.id] };
            if (d === 'gulf' && GULF_SYSTEMS[sys.id]) return { ...sys, ...GULF_SYSTEMS[sys.id] };
            return sys;
        },
        getHeroCopy() {
            const p = state.profile;
            if (p.lang === 'en') {
                return {
                    badge: p.compliance,
                    h1: '<span>FOX Systems</span> Official Store<br>Enterprise Offline POS & ERP Systems — Lifetime License',
                    p: 'Supermarkets, Cafes & Restaurants, Gaming Lounges, Mobile Repair Shops, Dental Clinics & Gyms — choose <strong>Basic</strong>, <strong>Pro</strong>, or <strong>VIP</strong> with a full 24-hour free trial!',
                    cta1: '⚡ Explore Systems & Pricing',
                    cta2: '🧮 Interactive Price Calculator',
                    cta3: '🎮 Live Demo Sandbox',
                };
            }
            if (p.dialect === 'gulf') {
                return {
                    badge: p.compliance,
                    h1: `متجر <span>FOX Systems</span> الرسمي — ${p.flag} ${p.nameAr}<br>أنظمة نقاط بيع وإدارة أعمال بترخيص دائم ترخيص دائم للجهاز الواحد وفق الشروط`,
                    p: 'للتموينات والأسواق، المقاهي والمطاعم، صالات الألعاب، محلات الجوالات، عيادات الأسنان، والأندية الرياضية — اختر بين <strong>Basic</strong> أو <strong>Pro</strong> أو <strong>VIP</strong> وجرّب ضمن الباقة وضع المراجعة قبل الدفع!',
                    cta1: '⚡ تصفح الأنظمة والأسعار الآن',
                    cta2: '🧮 حاسبة الأسعار السريعة',
                    cta3: '🎮 جرّب الكاشير لايف الآن',
                };
            }
            if (p.dialect === 'arab') {
                return {
                    badge: p.compliance,
                    h1: `متجر <span>FOX Systems</span> الرسمي — ${p.flag} ${state.countryName || p.nameAr}<br>أنظمة كاشير وإدارة أعمال يعمل أوفلاين محلياً (+ مزامنة سحابية اختيارية Opt-in) بترخيص دائم`,
                    p: 'للمحلات والسوبر ماركت، المطاعم والكافيهات، البلايستيشن، الموبايلات، عيادات الأسنان، والجيم — بدون اشتراكات شهرية وبأسعار مخصصة لبلدك مع عرض تعريفي (وضع المراجعة)!',
                    cta1: '⚡ تصفح الأنظمة والأسعار الآن',
                    cta2: '🧮 حاسبة الأسعار السريعة',
                    cta3: '🎮 جرّب الكاشير لايف الآن',
                };
            }
            return null; // Default Egyptian copy already in HTML
        },
        onReady(fn) {
            state.listeners.push(fn);
            if (state.ready) { try { fn(window.FOX_GEO); } catch {} }
        },
        getVisitorMeta() {
            return {
                countryCode: state.countryCode,
                countryName: state.countryName,
                city: state.city,
                currency: state.profile.currencyCode,
            };
        },
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', detectVisitorGeo);
    else detectVisitorGeo();
})();
