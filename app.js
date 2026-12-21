/**
 * FOX Systems Store v4 — Amazon/Wuilt Tech + Neon Electric Circuit + English Digits + Dynamic Per-Tier Features + Bulletproof Auth
 */
(function () {
    let catalog = JSON.parse(JSON.stringify(window.FOX_CATALOG || {}));
    try {
        const ov = JSON.parse(localStorage.getItem('fox_cms_override') || 'null');
        if (ov) {
            if (Array.isArray(ov.coupons)) catalog.coupons = ov.coupons;
            if (Array.isArray(ov.marketers)) catalog.marketers = ov.marketers;
        }
    } catch {}
    let cardTiers = {};
    let activeCat = 'all';
    let cart = JSON.parse(localStorage.getItem('fox_store_cart') || '[]');
    let coupon = null;
    let currentUser = null;
    let fbAuth = null, fbDb = null;

    function getActiveRefCode() {
        try {
            const sp = new URLSearchParams(location.search);
            const raw = (sp.get('ref') || sp.get('code') || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
            if (raw && raw.length >= 2 && raw.length <= 24) {
                localStorage.setItem('fox_ref_code', raw);
                localStorage.setItem('fox_ref_ts', String(Date.now()));
                return raw;
            }
            if (typeof window.FOX_GET_REF === 'function') return window.FOX_GET_REF();
            return (localStorage.getItem('fox_ref_code') || '').trim().toUpperCase();
        } catch { return ''; }
    }

    function resolveDiscountCode(rawCode) {
        const c = String(rawCode || '').trim().toUpperCase();
        if (!c) return null;
        const m = (catalog.marketers || []).find(x => x.active !== false && String(x.code || '').trim().toUpperCase() === c);
        if (m) {
            return {
                code: String(m.code).trim().toUpperCase(),
                type: 'percent',
                value: Number(m.discountPct ?? 10),
                isMarketer: true,
                marketerName: m.name || 'مسوّق FOX',
                marketerPhone: m.phone || '',
                commissionPct: Number(m.commissionPct ?? 25),
            };
        }
        const cp = (catalog.coupons || []).find(x => x.active !== false && String(x.code || '').trim().toUpperCase() === c);
        if (cp) return { ...cp, code: String(cp.code).trim().toUpperCase(), isMarketer: false };
        return null;
    }

    function autoApplyRefCode() {
        if (coupon) return;
        const ref = getActiveRefCode();
        if (!ref) return;
        const matched = resolveDiscountCode(ref);
        if (matched) {
            coupon = matched;
            const inp = document.getElementById('cp-in');
            if (inp && !inp.value) inp.value = matched.code;
        }
    }

    const num = (n) => Number(n || 0).toLocaleString('en-US');
    const geoConv = (egp) => window.FOX_GEO ? window.FOX_GEO.convertPrice(egp) : Number(egp || 0);
    const geoFmt  = (amt, already = true) => window.FOX_GEO ? window.FOX_GEO.formatPrice(amt, already) : `${num(amt)} ج.م`;
    const geoCurr = () => window.FOX_GEO ? window.FOX_GEO.profile.currency : 'ج.م';

    function applyGeoUI() {
        const g = window.FOX_GEO;
        if (!g) return;
        const hc = g.getHeroCopy();
        if (hc) {
            const b = document.querySelector('.hero-badge'); if (b) b.textContent = hc.badge;
            const h = document.querySelector('.hero h1'); if (h) h.innerHTML = hc.h1;
            const p = document.querySelector('.hero p'); if (p) p.innerHTML = hc.p;
            const ctas = document.querySelectorAll('.hero-ctas a');
            if (ctas[0]) ctas[0].textContent = hc.cta1;
            if (ctas[1]) { ctas[1].textContent = hc.cta2; ctas[1].href = './calculator.html'; }
            if (ctas[2]) { ctas[2].textContent = hc.cta3; ctas[2].href = './sandbox.html'; }
        }
        const paySel = document.getElementById('co-pay');
        if (paySel && Array.isArray(g.profile.payments)) {
            paySel.innerHTML = g.profile.payments.map(m => `<option value="${m}">${m}</option>`).join('');
        }
    }

    const DEFAULT_SYS_MEDIA = {
        'fox-pos':    { imageUrl: './assets/cards/fox-pos.jpg',    demoVideo: './assets/demos/fox-pos.mp4' },
        'fox-cafe':   { imageUrl: './assets/cards/fox-cafe.jpg',   demoVideo: './assets/demos/fox-cafe.mp4' },
        'fox-cyber':  { imageUrl: './assets/cards/fox-cyber.jpg',  demoVideo: './assets/demos/fox-cyber.mp4' },
        'fox-mobile': { imageUrl: './assets/cards/fox-mobile.jpg', demoVideo: './assets/demos/fox-mobile.mp4' },
        'fox-dental': { imageUrl: './assets/cards/fox-dental.jpg', demoVideo: './assets/demos/fox-dental.mp4' },
        'fox-gym':    { imageUrl: './assets/cards/fox-gym.jpg',    demoVideo: './assets/demos/fox-gym.mp4' },
        'fox-center': { imageUrl: './assets/cards/fox-center.jpg', demoVideo: './assets/demos/fox-center.mp4' },
        'fox-salon':  { imageUrl: './assets/cards/fox-salon.jpg',  demoVideo: './assets/demos/fox-salon.mp4' },
        'fox-clinic': { imageUrl: './assets/cards/fox-clinic.jpg', demoVideo: './assets/demos/fox-clinic.mp4' },
        'fox-pharmacy': { imageUrl: './assets/cards/fox-pharmacy.jpg', demoVideo: './assets/demos/fox-pharmacy.mp4' },
        'fox-laundry': { imageUrl: './assets/cards/fox-laundry.jpg', demoVideo: './assets/demos/fox-laundry.mp4' },
        'fox-auto': { imageUrl: './assets/cards/fox-auto.jpg', demoVideo: './assets/demos/fox-auto.mp4' },
        'fox-lab': { imageUrl: './assets/cards/fox-lab.jpg', demoVideo: './assets/demos/fox-lab.mp4' },
        'fox-realestate': { imageUrl: './assets/cards/fox-realestate.jpg', demoVideo: './assets/demos/fox-realestate.mp4' },
        'fox-nursery': { imageUrl: './assets/cards/fox-nursery.jpg', demoVideo: './assets/demos/fox-nursery.mp4' },
        'fox-atelier': { imageUrl: './assets/cards/fox-atelier.jpg', demoVideo: './assets/demos/fox-atelier.mp4' },
        'fox-optical': { imageUrl: './assets/cards/fox-optical.jpg', demoVideo: './assets/demos/fox-optical.mp4' },
        'fox-courier': { imageUrl: './assets/cards/fox-courier.jpg', demoVideo: '' },
        'fox-gold': { imageUrl: './assets/cards/fox-gold.jpg', demoVideo: '' },
        'fox-vet': { imageUrl: './assets/cards/fox-vet.jpg', demoVideo: '' },
    };

    const SYSTEM_TIER_COPY = {
        'fox-pos': {
            basic: ['كاشير باركود فائق السرعة + فاتورة 80mm و A4', 'مخزن كامل + جرد بالكميات والقيمة + استيراد Excel', 'مشتريات وموردين + آجل عملاء + مرتجعات', 'أوفلاين 100% على جهاز واحد + سجل رقابة محمي'],
            pro: ['⚡ ربط كاشيرين + جهاز المخزن على الواي فاي الداخلي (LAN)', '☁️ نسخ احتياطي تلقائي لمخزنك وفواتيرك على Google Drive و D:', '📲 إشعار تليجرام فوري لو كاشير حذف فاتورة أو عدّل سعر', '⏰ جدولة فتح وتبديل ورديات الكاشير تلقائياً بالمواعيد'],
            vip: ['⚡ كل مزايا باقة PRO (شبكة LAN + Drive + تليجرام + ورديات تلقائية)', '👑 متابعة مبيعات السوبر ماركت لحظة بلحظة من موبايلك كل 5 ثواني', '🧾 افتح أي فاتورة بيع أو مشتريات من موبايلك وشوف الأصناف والخصم والربح', '🏦 متابعة الخزنة والورديات وتقارير الشهر من أي مكان + تأسيس وتصميم فاتورة خاص'],
        },
        'fox-pharmacy': {
            basic: ["بيع فوري بالباركود بالعلبة أو بالشريط مع خصم تلقائي من المخزن","تنبيهات مبكرة قبل انتهاء صلاحية الأدوية + البحث بالمادة الفعالة والبدائل","إدارة فواتير شركات التوزيع والخصومات وحسابات الآجل والتأمين","خزنة وورديات تلقائية + طباعة Xprinter 80T/233B + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-laundry': {
            basic: ["تذكرة استلام بالباركود لكل طلب وكل قطعة بدون لخبطة","تتبع مراحل التشغيل (استلام ← غسيل ← كي ← جاهز للتسليم)","إشعار واتساب جاهز للعميل أول ما طلبه يجهز + متابعة العربون والباقي","إدارة السواقين وطلبات التوصيل + خزنة وورديات + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-auto': {
            basic: ["ملف كامل لكل سيارة برقم اللوحة والشاسيه وعداد الكيلومترات","تنبيه واتساب تلقائي بموعد تغيير الزيت والصيانة الدورية القادمة","أوامر شغل واضحة للفنيين مع حساب نسبهم وعمولاتهم تلقائياً","مخزن قطع غيار وزيوت بالباركود + فواتير وخزنة وورديات + FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-lab': {
            basic: ["تسجيل المريض والعينة بباركود فوري مع دليل شامل للتحاليل","مقارنة تلقائية للنتائج بالمعدلات الطبيعية (طبيعي / مرتفع / منخفض)","طباعة تقرير المعمل A4 بترويستك أو إرساله واتساب للمريض","إدارة تعاقدات الشركات والنقابات وحسابات الأطباء والخزنة والورديات"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-realestate': {
            basic: ["إدارة الشقق والشاليهات والوحدات مع منع تضارب الحجوزات اليومية والشهرية","متابعة عقود الإيجار وتنبيهات الأقساط والإيجارات المستحقة تلقائياً","حساب عمولات السماسرة والمبيعات ومصاريف الصيانة لكل وحدة","تقارير صافي ربح كل عقار + خزنة وورديات + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-nursery': {
            basic: ["ملفات الأطفال وحالات الحساسية وبيانات ولي الأمر والطوارئ","تسجيل الحضور والانصراف اليومي الآمن + اشتراكات الباص والوجبات","إرسال التقرير اليومي لولي الأمر على واتساب بضغطة واحدة","متابعة الأقساط الشهرية ومرتبات المدرسات والخزنة والورديات"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-atelier': {
            basic: ["جدول حجز ذكي لكل فستان أو بدلة بالتاريخ يمنع التداخل تماماً","تسجيل المقاسات ومواعيد البروفة والتسليم والاسترجاع بدقة","حساب العربون والتأمين المسترد والمبلغ المتبقي مع تذكير واتساب","جرد كتالوج الأتيليه + خزنة وورديات + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-optical': {
            basic: ["حفظ مقاسات النظر (SPH / CYL / AXIS / PD) لكل عميل للأبد","متابعة أوامر تجهيز العدسات مع الورشة وإشعار واتساب بالجاهزية","كاشير سريع بالباركود للشمبرات والعدسات اللاصقة وجرد المخزن","حسابات الورش والموردين + خزنة وورديات + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-courier': {
            basic: ["بوليصة شحن بالباركود وتتبع حالة الشحنة من الاستلام للتسليم","إدارة تحصيل الدفع عند الاستلام (COD) والمرتجعات بدقة","تسوية حسابات التجار والمناديب وأسعار المناطق أوتوماتيك","خزنة وورديات + طباعة بوالص Xprinter + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-gold': {
            basic: ["تحديث سعر الجرام الحي لأعيرة 24 و 21 و 18 بضغطة واحدة","حساب الوزن بالجرام والملي والمصنعية والضريبة تلقائياً في الفاتورة","شراء واستبدال الكسر بالرقم القومي + جرد الخزنة بالوزن والفلوس","حسابات الورش بالجرام والنقدية + خزنة وورديات + FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-vet': {
            basic: ["ملفات الحيوانات الأليفة وسجل التطعيمات الدورية مع تذكير واتساب","إدارة الكشف الطبي والفندقة والاستضافة بأسعار اليوم","كاشير ومخزن الدراي فود والإكسسوارات والأدوية البيطرية بالباركود","خزنة وورديات تلقائية + طباعة Xprinter + متابعة FOX Live"],
            pro: ['ربط أكثر من جهاز على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي على Google Drive و D:\\FOX_Backups', 'تنبيهات تليجرام فورية + إعداد طابعات Xprinter 80T / 233B', 'ورديات تلقائية مستمرة + قفل شاشة سريع PIN'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام)', 'متابعة وتحكم لايف من موبايلك عبر FOX Live v3', 'تقرير إغلاق اليوم تلقائياً على واتساب + سجل المحذوفات للمالك', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة'],
        },
        'fox-cafe': {
            basic: ['خريطة ترابيزات وصالة + نقل ودمج وتقسيم الحساب', 'شاشة مطبخ وبار حية (KDS) + بون مطبخ وبون عميل', 'مخزن خامات وريسبي (خصم بالجرام أوتوماتيك) + دليفري وطيارين', 'أوفلاين 100% على جهاز واحد + سجل رقابة محمي'],
            pro: ['⚡ ربط تابلت الكابتن في الصالة + شاشة المطبخ KDS على الواي فاي (LAN)', '☁️ نسخ احتياطي تلقائي لمنيو وخامات الكافيه على Google Drive و D:', '📲 تنبيه تليجرام فوري عند إلغاء أي أوردرات أو هالك خامات', '⏰ تبديل ورديات الصباح والمساء تلقائياً بالمواعيد'],
            vip: ['⚡ كل مزايا باقة PRO بالكامل (تابلت الصالة + KDS + Drive + تليجرام)', '👑 متابعة مبيعات الصالة والدليفري والمطبخ لايف من موبايلك كل 5 ثواني', '🧾 افتح أي أوردر من موبايلك وشوف المشروبات والأصناف والخصومات', '🏦 متابعة عهدة الطيارين والخزنة وأرباح الشهر لحظياً من أي مكان'],
        },
        'fox-cyber': {
            basic: ['عداد وقت وسعر حي بالدقيقة + تحويل سنجل ⇄ مالتي في نص الجلسة', 'صفّارة آخر 5 ثواني + إنذار أحمر مستمر عند انتهاء الوقت', 'بوفيه ومشروبات مدمج على الغرفة + محافظ VIP وبطولات', 'أوفلاين 100% على جهاز واحد + سجل رقابة محمي'],
            pro: ['⚡ ربط جهاز الكاشير بجهاز البوفيه على الشبكة الداخلية (LAN)', '☁️ حفظ تلقائي لحسابات محافظ الـ VIP والجلسات على Google Drive و D:', '📲 تنبيه تليجرام فوري لو موظف ألغى جلسة أو عدّل وقت غرفة', '⏰ فتح وتقفيل ورديات السايبر تلقائياً بالمواعيد'],
            vip: ['⚡ كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام + ورديات تلقائية)', '👑 متابعة إيرادات الغرف والبوفيه لايف من موبايلك كل 5 ثواني', '🧾 تفاصيل كل جلسة وبوفيه وخصم واسم الكاشير مباشرة على موبايلك', '🏦 مراقبة الخزنة والورديات وسجل الرقابة حتى لو مش في المكان'],
        },
        'fox-mobile': {
            basic: ['مركز صيانة كامل: تذاكر إصلاح + ضمان + إشعار واتساب للعميل', 'كاشير موحّد يبيع أجهزة IMEI وإكسسوارات في فاتورة واحدة', 'مخزن المستعمل بالـ IMEI والرقم القومي للبائع + عمولات الفنيين', 'أوفلاين 100% على جهاز واحد + جرد بالقيمة وسجل رقابة محمي'],
            pro: ['⚡ ربط جهاز فني الصيانة بجهاز الاستقبال والكاشير على LAN', '☁️ نسخ احتياطي تلقائي لأرقام IMEI وتذاكر الصيانة على Google Drive', '📲 إشعار تليجرام فوري عند حذف فاتورة أو تعديل تكلفة صيانة', '⏰ جدولة ورديات المحل تلقائياً بالمواعيد'],
            vip: ['⚡ كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام + ورديات تلقائية)', '👑 متابعة مبيعات الأجهزة وتذاكر الصيانة لايف من موبايلك كل 5 ثواني', '🧾 افتح أي فاتورة موبايل أو صيانة من موبايلك وشوف تفاصيلها والربح', '🏦 متابعة الخزنة والمشتريات وعمولات الفنيين لحظياً من أي مكان'],
        },
        'fox-dental': {
            basic: ['خريطة أسنان تفاعلية 32 سنة FDI بالألوان + تنبيهات طبية حمراء', 'خطط علاج وأقساط + معمل تركيبات (زيركون / Shade) + روشتة A5/A4', 'أرشيف أشعة بانوراما وصور قبل/بعد أوفلاين + مواعيد وتذكير واتساب', 'أوفلاين 100% على جهاز واحد + عمولات أطباء وجرد خامات'],
            pro: ['⚡ ربط جهاز السكرتارية بالخارج بجهاز الدكتور داخل غرفة الكشف (LAN)', '☁️ نسخ احتياطي تلقائي لملفات المرضى والأشعة على Google Drive و D:', '📲 تنبيه تليجرام فوري عند تعديل دفعة مريض أو حذف روشتة', '⏰ فتح وتقفيل ورديات العيادة تلقائياً حسب مواعيد الشيفتات'],
            vip: ['⚡ كل مزايا باقة PRO بالكامل (ربط السكرتارية بالدكتور + Drive + تليجرام)', '👑 متابعة تحصيلات العيادة وأقساط المرضى لايف من موبايلك كل 5 ثواني', '🧾 تفاصيل كل دفعة مريض ومصروف وأمر معمل على موبايلك فوراً', '🎨 تصميم خاص لروشتة العيادة + متابعة الخزنة والتقارير الشهرية من أي مكان'],
        },
        'fox-gym': {
            basic: ['بوابة دخول فورية بالباركود والـ QR + كارت عضوية QR قابل للطباعة', 'باقات شهرية/سنوية/حصص + تجميد الاشتراكات (Freeze) بتمديد تلقائي', 'قياسات InBody + إدارة الكباتن والـ PT والعمولات + لوحة اللوكرز والمفاتيح', 'بار مكملات ومشروبات POS + خزنة وورديات + تنبيهات تجديد واتساب'],
            pro: ['ربط بوابة الاستقبال ببار المكملات ومكتب الإدارة على شبكة LAN', 'نسخ احتياطي تلقائي لقاعدة الأعضاء والاشتراكات على Google Drive و D:', 'تنبيه تليجرام فوري عند حذف حركة أو تعديل اشتراك أو خصم مرتفع', 'ورديات تلقائية مستمرة وإقفال سريع للدرج'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام + ورديات تلقائية)', 'تحكم ومتابعة شاملة من موبايلك عبر FOX Live v3 (مبيعات، خزنة، ورديات)', 'تقارير أرباح الاشتراكات وبار المكملات وعمولات الكباتن لحظياً', 'سجل المحذوفات والتصفير الشامل للمالك + صلاحيات فريق العمل'],
        },
        'fox-center': {
            basic: ['بوابة حضور بالباركود وكارنيه QR مع منع تكرار المسح (Anti-Passback)', 'دعم الحصة والاشتراك الشهري والكورسات + تسجيل الواجب ودرجة الكويز', 'كشف غياب تلقائي وإرسال تقارير الحضور والدرجات لولي الأمر عبر واتساب', 'منع تعارض القاعات + مخزن المذكرات + تسوية حسابات المدرسين بالنسب أو الإيجار'],
            pro: ['ربط أجهزة السكرتارية والقاعات مع مكتب الإدارة على شبكة LAN', 'نسخ احتياطي تلقائي لقاعدة الطلاب والدرجات والحسابات على Google Drive', 'تنبيه تليجرام فوري عند حذف طالب أو تعديل دفعة أو خصم غير مصرح به', 'ورديات تلقائية مستمرة + دعم وضع المدرس المستقل أو السنتر متعدد المدرسين'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام + ورديات تلقائية)', 'متابعة عدد الحاضرين وإيرادات السنتر لحظة بلحظة من موبايلك عبر FOX Live v3', 'سجل المحذوفات والتصفير الشامل للمالك + تقارير التسويات الشهرية للمدرسين', 'سكانر الموبايل الرسمي HTTPS لقراءة كارنيهات الطلاب بدون أجهزة إضافية'],
        },
        'fox-salon': {
            basic: ['جدول مواعيد يومي مع منع تعارض مواعيد الموظفين وتذكير واتساب للعميلة', 'كاشير خدمات الصالون ومنتجات التجزئة + عمولات تلقائية لكل موظف', 'باقات الجلسات (ليزر / بروتين / بشرة) مع متابعة الرصيد المتبقي', 'مخزن خامات ومنتجات + خزنة وورديات + تسوية عمولات ومرتبات الفريق'],
            pro: ['ربط مكتب الاستقبال بكاشير الصالون وأقسام العناية على شبكة LAN', 'نسخ احتياطي تلقائي لملفات العميلات والباقات على Google Drive و D:', 'تنبيه تليجرام فوري عند حذف فاتورة أو تعديل خصم أو رصيد باقة', 'ورديات تلقائية مستمرة وتقفيل سريع للخزنة في نهاية اليوم'],
            vip: ['كل مزايا باقة PRO بالكامل (LAN + Drive + تليجرام + ورديات تلقائية)', 'متابعة إيرادات الصالون والمواعيد والعمولات لايف من موبايلك عبر FOX Live v3', 'سجل المحذوفات والتصفير الشامل للمالك + تقارير صافي الربح الشهري', 'دعم فني أولوية قصوى وتخصيص تصميم الفاتورة الحرارية 80mm'],
        },
        'fox-clinic': {
            basic: ['طابور انتظار حي (كشف / استشارة / متابعة) + ملف طبي EMR بالتنبيهات الحمراء', 'روشتة طبية ذكية قابلة للطباعة A5/A4 + العلامات الحيوية والتحاليل والأشعة', 'تعاقدات الشركات والنقابات + باقات جلسات (علاج طبيعي / ليزر / تغذية)', 'نسب ومستحقات الأطباء + خزنة وورديات + سجل مرضى غير محدود أوفلاين 100%'],
            pro: ['ربط مكتب الاستقبال بغرف الكشف للأطباء على شبكة LAN الداخلية', 'نسخ احتياطي تلقائي لملفات المرضى والروشتات على Google Drive و D:', 'تنبيه تليجرام فوري عند تعديل كشف أو حذف دفعة أو مصروف غير مصرح به', 'جدولة ورديات العيادة تلقائياً حسب الشيفتات الصباحية والمسائية'],
            vip: ['كل مزايا باقة PRO بالكامل (ربط الاستقبال بالأطباء + Drive + تليجرام)', 'متابعة طابور الكشوفات وإيرادات العيادة لايف من موبايلك عبر FOX Live v3', 'تخصيص ترويسة روشتة العيادة + سجل المحذوفات والتصفير الشامل للمالك', 'تقارير تسوية الأطباء والتعاقدات الشهرية بضغطة زر'],
        },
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
                    const gm = window.FOX_GEO ? window.FOX_GEO.getVisitorMeta() : { countryCode: 'EG', countryName: 'مصر', city: '', currency: 'EGP' };
                    currentUser = { uid: u.uid, name: u.displayName || u.email.split('@')[0], email: u.email, provider: u.providerData?.[0]?.providerId || 'email', ...gm };
                    try { await fbDb.collection('users').doc(u.uid).set({ ...currentUser, lastSeen: new Date().toISOString() }, { merge: true }); } catch {}
                } else currentUser = null;
                updateAuthUI();
            });
            fbDb.collection('store_config').doc('catalog').onSnapshot((snap) => {
                if (snap.exists) {
                    const d = snap.data();
                    if (d.announcement !== undefined) catalog.announcement = d.announcement;
                    if (Array.isArray(d.liveSystems) && d.liveSystems.length) {
                        const existingIds = new Set(d.liveSystems.map(s => s.id));
                        const missing = (window.FOX_CATALOG?.liveSystems || []).filter(s => !existingIds.has(s.id));
                        catalog.liveSystems = [...d.liveSystems, ...missing];
                    }
                    if (Array.isArray(d.coupons)) catalog.coupons = d.coupons;
                    if (Array.isArray(d.marketers)) catalog.marketers = d.marketers;
                    if (d.countryRates && window.FOX_GEO) window.FOX_GEO.setCustomRates(d.countryRates);
                    if (Array.isArray(d.hardwareItems)) catalog.hardwareItems = d.hardwareItems;
                    if (d.hardwareEnabled !== undefined) catalog.hardwareEnabled = d.hardwareEnabled;
                    autoApplyRefCode();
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

    function normAr(s) {
        return String(s || '').toLowerCase()
            .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
            .replace(/[\u064B-\u065F]/g, '').trim();
    }

    window.renderStore = () => {
        const q = normAr(document.getElementById('store-search')?.value || '');
        const promoEl = document.getElementById('promo-ribbon');
        if (promoEl) promoEl.textContent = catalog.announcement || '';
        const stCntEl = document.getElementById('st-cnt');
        if (stCntEl) stCntEl.textContent = `${(catalog.liveSystems || []).length}+`;

        const sysList = (catalog.liveSystems || []).filter(s => {
            const catOk = activeCat === 'all' || s.category === activeCat;
            const hay = normAr(`${s.id} ${s.title} ${s.subtitle} ${s.desc} ${(s.features || []).join(' ')}`);
            const qStem = q.length >= 4 && (q.endsWith('ه') || q.endsWith('ت')) ? q.slice(0, -1) : q;
            const qOk = !q || hay.includes(q) || (qStem.length >= 3 && hay.includes(qStem));
            return catOk && qOk;
        });

        document.getElementById('systems-grid').innerHTML = sysList.map(rawSys => {
            const s = window.FOX_GEO ? window.FOX_GEO.localizeSystem(rawSys) : rawSys;
            const isEn = window.FOX_GEO?.isEn;
            const t = cardTiers[s.id] || 'pro';
            const price = geoConv(Number(s.prices?.[t] || 3000));
            const oldP = geoConv(Number(s.oldPrices?.[t] || 0));
            const discPct = oldP > price ? Math.round(((oldP - price) / oldP) * 100) : 0;
            const customList = SYSTEM_TIER_COPY[s.id]?.[t] || s.features || [];
            const liCls = t === 'vip' ? 'tier-vip-li' : t === 'pro' ? 'tier-extra-li' : '';
            const featHtml = customList.map((f, idx) => `<li class="${idx > 0 ? liCls : ''}">${f}</li>`).join('');
            const defMedia = DEFAULT_SYS_MEDIA[s.id] || {};
            const coverSrc = s.imageUrl || defMedia.imageUrl || '';
            const demoSrc = s.demoVideo || defMedia.demoVideo || '';
            const acc = s.accent || '#00f2ff';
            const saveAmt = oldP > price ? (oldP - price) : 0;
            const cardTag = window.FOX_GEO?.profile?.cardTag || '';
            const imgHtml = coverSrc ? `
                <div class="card-cover-wrap" ${demoSrc ? `onclick="openDemoVideo('${s.id}')"` : ''}>
                    ${discPct > 0 ? `<span class="disc-tag">🔥 ${isEn ? `Save -${discPct}%` : `خصم -${discPct}%`}</span>` : ''}
                    <img src="${coverSrc}" alt="${s.title}" loading="lazy" class="card-cover-img">
                    <div class="card-cover-gloss"></div>
                    <span class="card-ver-pill">⚡ ${s.badge}</span>
                    ${demoSrc ? `<span class="card-play-pill"><span class="play-dot">▶</span> ${isEn ? 'Watch 60s Demo' : 'شاهد الديمو (60 ثانية)'}</span>` : ''}
                </div>` : `${discPct > 0 ? `<span class="disc-tag">🔥 -${discPct}%</span>` : ''}<div class="prod-cat">⚡ ${s.badge}</div>`;
            return `
            <article class="prod-card" style="--c-acc:${acc};">
                ${imgHtml}
                <div class="card-head-block">
                    <h3>${s.title}</h3>
                    <div class="prod-sub">${s.subtitle}</div>
                    ${cardTag ? `<div style="margin-top:6px;display:inline-block;font-size:11px;font-weight:800;padding:2px 9px;border-radius:99px;background:rgba(0,229,255,0.12);border:1px solid rgba(0,229,255,0.3);color:#7dd3fc;">${cardTag}</div>` : ''}
                </div>
                <div class="card-tiers">
                    <button class="ct-btn ${t==='basic'?'active':''}" data-t="basic" onclick="setCardTier('${s.id}','basic')">🥉 Basic</button>
                    <button class="ct-btn ${t==='pro'?'active':''}" data-t="pro" onclick="setCardTier('${s.id}','pro')">⚡ Pro</button>
                    <button class="ct-btn ${t==='vip'?'active':''}" data-t="vip" onclick="setCardTier('${s.id}','vip')">👑 VIP</button>
                </div>
                <div class="price-box">
                    <div class="price-main-row">
                        <span class="p-now">${geoFmt(price, true)}</span>
                        ${oldP > price ? `<span class="p-old">${isEn ? 'Was ' : 'بدل '}${geoFmt(oldP, true)}</span>` : ''}
                    </div>
                    ${saveAmt > 0 ? `<span class="p-save">${isEn ? `You save ${geoFmt(saveAmt, true)} ✨` : `وفّرت ${geoFmt(saveAmt, true)} ✨`}</span>` : ''}
                </div>
                <ul class="feat-list">${featHtml}</ul>
                <div class="card-btns">
                    <button class="btn-main btn-orange" style="padding:10px 12px;font-size:13.5px;" onclick="addCart('${s.id}','system','${t}')">${isEn ? '🛒 Add to Cart' : '🛒 أضف للسلة'}</button>
                    <button class="btn-main btn-cyan" style="padding:10px 12px;font-size:13.5px;" onclick="downloadTrial('${s.id}','${s.title}','${s.downloadPage}')">${isEn ? '⬇️ 24h Free Trial' : '⬇️ تجربة 24h'}</button>
                </div>
                ${demoSrc ? `<button class="btn-main btn-demo-vid" style="width:100%;margin-top:9px;padding:9px 12px;font-size:13.5px;" onclick="openDemoVideo('${s.id}')">${isEn ? '🎬 Watch Live System Demo' : '🎬 مشاهدة فيديو الديمو من قلب السيستم'}</button>` : ''}
                <button class="btn-main btn-ghost" style="width:100%;margin-top:8px;padding:8px;font-size:12.5px;" onclick="openDetail('${s.id}')">${isEn ? '🔍 Compare All 3 Tiers' : '🔍 مقارنة الباقات الثلاثة بالتفصيل'}</button>
            </article>`;
        }).join('') || '<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:30px;">لا توجد نتائج مطابقة للبحث</div>';

        const tm = catalog.tiersMeta || {};
        document.getElementById('tiers-grid').innerHTML = ['basic', 'pro', 'vip'].map(k => {
            const x = tm[k]; if (!x) return '';
            return `<div class="rev-card" style="border-color:${x.color};"><h3 style="color:${x.color};font-family:var(--display);margin-bottom:6px;">${x.name}</h3><p style="font-size:13px;color:#cbd5e1;margin-bottom:10px;">${x.tagline}</p><ul class="feat-list">${(x.perks||[]).map(p=>`<li>${p}</li>`).join('')}</ul></div>`;
        }).join('');

        const hwSec = document.getElementById('hardware');
        if (hwSec) {
            if (catalog.hardwareEnabled === false) hwSec.classList.add('hidden');
            else {
                hwSec.classList.remove('hidden');
                const hwList = (catalog.hardwareItems || []).filter(h => h.available !== false && (!q || `${h.name} ${h.category} ${h.specs}`.toLowerCase().includes(q)));
                document.getElementById('hardware-grid').innerHTML = hwList.map(h => `
                    <article class="prod-card">
                        ${h.imageUrl ? `<img src="${h.imageUrl}" alt="${h.name}" style="width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:10px;border:1px solid rgba(255,107,43,0.3);">` : ''}
                        <div class="prod-cat">🖨️ ${h.category}</div>
                        <h3>${h.name}</h3>
                        <div class="prod-sub">${h.specs || ''}</div>
                        <div class="price-box"><span class="p-now">${num(h.price)} ج.م</span>${h.oldPrice>h.price?`<span class="p-old">بدل ${num(h.oldPrice)} ج.م</span>`:''}</div>
                        <button class="btn-main btn-orange" style="width:100%;margin-top:auto;" onclick="addCart('${h.id}','hardware','hw')">🛒 أضف للسلة</button>
                    </article>
                `).join('');
            }
        }

        const specsEl = document.getElementById('specs-grid');
        if (specsEl) specsEl.innerHTML = (catalog.systemSpecs || []).map(sp => `<div class="spec-card" style="text-align:center;"><div style="font-size:30px;">${sp.icon}</div><div style="font-size:12.5px;color:var(--muted);">${sp.title}</div><strong style="color:var(--cyan);font-size:16px;display:block;margin:4px 0;font-family:var(--mono);">${sp.val}</strong><div style="font-size:12px;color:#cbd5e1;">${sp.note}</div></div>`).join('');
        const revEl = document.getElementById('reviews-grid');
        if (revEl) revEl.innerHTML = (catalog.reviews || []).map(r => `<div class="rev-card"><div style="color:var(--gold);margin-bottom:6px;">${'★'.repeat(r.rating||5)}</div><p style="font-size:13.5px;color:#e2e8f0;margin-bottom:10px;">"${r.text}"</p><strong>${r.name}</strong><div style="font-size:12px;color:var(--muted);">${r.role} • ${r.system}</div></div>`).join('');
        document.getElementById('cart-cnt').textContent = cart.length;
        if (new URLSearchParams(location.search).get('openCart') === '1' && !window._autoCartOpened) {
            window._autoCartOpened = true;
            setTimeout(() => window.openCart && window.openCart(), 250);
        }
    };

    window.setCardTier = (id, t) => { cardTiers[id] = t; renderStore(); };

    window.openDemoVideo = (id) => {
        const s = (catalog.liveSystems || []).find(x => x.id === id); if (!s) return;
        const defMedia = DEFAULT_SYS_MEDIA[s.id] || {};
        const rawSrc = s.demoVideo || defMedia.demoVideo;
        const poster = s.imageUrl || defMedia.imageUrl || '';
        if (!rawSrc) return;
        const src = rawSrc + (rawSrc.includes('?') ? '&' : '?') + 'v=20261202v4';
        const t = cardTiers[s.id] || 'pro';
        document.getElementById('demo-vid-title').textContent = `${s.title} — الديمو الرسمي`;
        document.getElementById('demo-vid-actions').innerHTML = `
            <button class="btn-main btn-orange" style="flex:1; min-width:160px;" onclick="closeDemoVideo(); addCart('${s.id}','system','${t}')">🛒 اطلب ${s.title} الآن</button>
            <button class="btn-main btn-cyan" style="flex:1; min-width:160px;" onclick="closeDemoVideo(); downloadTrial('${s.id}','${s.title}','${s.downloadPage}')">⬇️ تحميل تجربة 24 ساعة</button>
            <a href="${src}" target="_blank" class="btn-main btn-ghost" style="min-width:130px;">↗️ فتح الفيديو مباشر</a>
        `;
        // Unhide modal FIRST so mobile/desktop browsers never stall decoding!
        document.getElementById('demo-video-modal').classList.remove('hidden');
        const vid = document.getElementById('demo-vid-player');
        vid.pause();
        vid.poster = poster;
        vid.setAttribute('playsinline', '');
        vid.setAttribute('webkit-playsinline', '');
        vid.src = src;
        vid.load();
        const tryPlay = () => {
            const p = vid.play();
            if (p && typeof p.catch === 'function') {
                p.catch(() => {
                    // Fallback: muted autoplay if browser blocks unmuted autoplay
                    vid.muted = true;
                    vid.play().catch(() => {});
                });
            }
        };
        setTimeout(tryPlay, 120);
    };

    window.closeDemoVideo = () => {
        const vid = document.getElementById('demo-vid-player');
        if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); }
        document.getElementById('demo-video-modal')?.classList.add('hidden');
    };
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
                        <ul class="feat-list" style="font-size:11.5px;">${(SYSTEM_TIER_COPY[s.id]?.[t] || s.features || []).map(x=>`<li>${x}</li>`).join('')}</ul>
                        <button class="btn-main btn-orange" style="width:100%;padding:7px;font-size:12px;margin-top:auto;" onclick="closeModal('detail-modal');addCart('${s.id}','system','${t}')">اطلب ${t.toUpperCase()}</button>
                    </div>`;
                }).join('')}
            </div>`;
        document.getElementById('detail-modal').classList.remove('hidden');
    };

    window.addCart = (id, kind, tier) => {
        if (kind === 'system') {
            const s = (catalog.liveSystems || []).find(x => x.id === id); if (!s) return;
            cart.push({ id, type: 'system', tier: String(tier || 'pro').toLowerCase(), title: `${s.title} (${tier.toUpperCase()})`, price: geoConv(Number(s.prices?.[tier] || 0)), currency: geoCurr() });
        } else {
            const h = (catalog.hardwareItems || []).find(x => x.id === id); if (!h) return;
            cart.push({ id, type: 'hardware', title: h.name, price: geoConv(Number(h.price || 0)), currency: geoCurr() });
        }
        localStorage.setItem('fox_store_cart', JSON.stringify(cart));
        document.getElementById('cart-cnt').textContent = cart.length;
        openCart();
    };
    window.openCart = () => { autoApplyRefCode(); renderCart(); document.getElementById('cart-drawer').classList.remove('hidden'); if (currentUser && !document.getElementById('co-name').value) document.getElementById('co-name').value = currentUser.name; };
    window.closeCart = () => document.getElementById('cart-drawer').classList.add('hidden');
    window.openAuth = () => { updateAuthUI(); document.getElementById('auth-modal').classList.remove('hidden'); };
    window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

    function renderCart() {
        const l = document.getElementById('cart-list'), sum = document.getElementById('cart-sum');
        const cpInp = document.getElementById('cp-in');
        if (cpInp && coupon && !cpInp.value) cpInp.value = coupon.code;
        if (!cart.length) { l.innerHTML = '<div style="text-align:center;color:#64748b;padding:30px;">السلة فارغة حالياً</div>'; sum.innerHTML = 'الإجمالي: <strong>0 ج.م</strong>'; return; }
        l.innerHTML = cart.map((x, i) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0e1a30;padding:10px;border-radius:10px;margin-bottom:8px;"><div><strong>${x.title}</strong><div style="color:var(--green);font-size:13px;font-family:var(--mono);">${geoFmt(x.price, true)}</div></div><button style="background:var(--red);color:#fff;border:none;border-radius:7px;padding:4px 9px;cursor:pointer;" onclick="cart.splice(${i},1);localStorage.setItem('fox_store_cart',JSON.stringify(cart));document.getElementById('cart-cnt').textContent=cart.length;renderCart()">حذف</button></div>`).join('');
        const sub = cart.reduce((a, b) => a + b.price, 0);
        const disc = calcCartDiscount(cart, coupon);
        const discLabel = coupon?.isMarketer
            ? `🤝 كود المسوّق (${coupon.code} — خصم ${coupon.value}%)`
            : `🎁 خصم (${coupon?.code || ''})`;
        sum.innerHTML = `<div>المجموع: <strong class="font-mono">${geoFmt(sub, true)}</strong></div>${disc>0?`<div style="color:var(--gold);">${discLabel}: <strong>-${geoFmt(disc, true)}</strong></div>`:''}<div style="font-size:17px;color:var(--green);margin-top:4px;">الإجمالي: <strong style="font-family:var(--mono);">${geoFmt(Math.max(0,sub-disc), true)}</strong></div>`;
    }
    function calcCartDiscount(items, cp) {
        if (!cp) return 0;
        const code = String(cp.code || '').toUpperCase();
        // FOX20 applies ONLY to software licenses (not hardware printers!)
        const sysSub = items.filter(i => i.type === 'system').reduce((a, b) => a + Number(b.price || 0), 0);
        const totalSub = items.reduce((a, b) => a + Number(b.price || 0), 0);
        if (code === 'VIP500') {
            const hasVip = items.some(i => i.type === 'system' && String(i.tier || '').toLowerCase() === 'vip');
            return hasVip ? Math.min(sysSub, Number(cp.value || 500)) : 0;
        }
        const base = (code === 'FOX20' || cp.licensesOnly) ? sysSub : totalSub;
        if (base <= 0) return 0;
        return cp.type === 'percent' ? Math.round(base * Number(cp.value || 0) / 100) : Math.min(base, Number(cp.value || 0));
    }

    window.applyCoupon = () => {
        const c = (document.getElementById('cp-in').value || '').trim().toUpperCase();
        const found = resolveDiscountCode(c);
        if (found && String(found.code || '').toUpperCase() === 'VIP500') {
            const hasVip = cart.some(i => i.type === 'system' && String(i.tier || '').toLowerCase() === 'vip');
            if (!hasVip) {
                coupon = null;
                alert('❌ هذا الكوبون مخصص لباقات VIP فقط — اختر باقة VIP لتفعيله.');
                return renderCart();
            }
        }
        coupon = found;
        if (coupon?.isMarketer) {
            try { localStorage.setItem('fox_ref_code', coupon.code); localStorage.setItem('fox_ref_ts', String(Date.now())); } catch {}
            alert(`✅ تم تطبيق كود المسوّق ${coupon.code} بنجاح — خصم ${coupon.value}%!`);
        } else {
            alert(coupon ? `✅ تم تطبيق الكوبون بنجاح!` : '❌ كود الخصم غير صالح أو غير متاح للسلة الحالية');
        }
        renderCart();
    };
    window.checkoutOrder = async () => {
        if (!cart.length) return alert('السلة فارغة!');
        const name = document.getElementById('co-name').value.trim(), phone = document.getElementById('co-phone').value.trim();
        if (!name || !phone) return alert('أدخل الاسم ورقم الواتساب');
        autoApplyRefCode();
        const sub = cart.reduce((a, b) => a + b.price, 0);
        const disc = calcCartDiscount(cart, coupon);
        const total = Math.max(0, sub - disc);
        const marketerCommission = coupon?.isMarketer ? Math.round(total * (coupon.commissionPct || 25) / 100) : 0;
        const orderNo = 'FOX-' + Math.floor(100000 + Math.random() * 900000);
        const gm = window.FOX_GEO ? window.FOX_GEO.getVisitorMeta() : { countryCode: 'EG', countryName: 'مصر', city: '', currency: 'EGP' };
        const payMethod = document.getElementById('co-pay').value;
        const obj = {
            orderNo,
            customerName: name,
            customerPhone: phone,
            customerEmail: currentUser?.email || 'زائر',
            countryCode: gm.countryCode,
            countryName: gm.countryName,
            city: gm.city,
            currency: gm.currency,
            items: cart,
            subtotal: sub,
            discount: disc,
            coupon: coupon?.code || '',
            marketerCode: coupon?.isMarketer ? coupon.code : '',
            marketerName: coupon?.isMarketer ? coupon.marketerName : '',
            marketerPhone: coupon?.isMarketer ? coupon.marketerPhone : '',
            marketerCommissionPct: coupon?.isMarketer ? (coupon.commissionPct || 25) : 0,
            marketerCommission,
            total,
            paymentMethod: payMethod,
            status: 'جديد',
            createdAt: new Date().toISOString()
        };
        try {
            const loc = JSON.parse(localStorage.getItem('fox_local_orders') || '[]');
            loc.unshift(obj);
            localStorage.setItem('fox_local_orders', JSON.stringify(loc.slice(0, 100)));
        } catch {}
        if (fbDb) { try { await fbDb.collection('orders').doc(orderNo).set(obj); } catch {} }
        const refLine = coupon?.isMarketer
            ? `\n• كود المسوّق: ${coupon.code} (${coupon.marketerName} — عمولة ${coupon.commissionPct || 25}%: ${geoFmt(marketerCommission, true)})`
            : (coupon ? `\n• كوبون الخصم: ${coupon.code} (-${geoFmt(disc, true)})` : '');
        const msg = `السلام عليكم م/ السيد علام\nطلب جديد من متجر FOX Systems:\n• رقم الطلب: ${orderNo}\n• الدولة: ${window.FOX_GEO?.profile?.flag || '🇪🇬'} ${gm.countryName} (${gm.currency})\n• الاسم: ${name}\n• طريقة الدفع: ${payMethod}\n• المنتجات:\n${cart.map(i=>`- ${i.title} (${geoFmt(i.price, true)})`).join('\n')}${refLine}\n• الإجمالي النهائي: ${geoFmt(total, true)}`;
        cart = []; coupon = null; localStorage.setItem('fox_store_cart', '[]'); closeCart(); renderStore();
        window.open(`https://wa.me/201558565832?text=${encodeURIComponent(msg)}`, '_blank');
    };
    window.downloadTrial = async (id, title, url) => {
        const gm = window.FOX_GEO ? window.FOX_GEO.getVisitorMeta() : { countryCode: 'EG', countryName: 'مصر', city: '', currency: 'EGP' };
        if (fbDb) { try { await fbDb.collection('downloads').add({ systemId: id, systemTitle: title, email: currentUser?.email || 'زائر', ...gm, at: new Date().toISOString() }); } catch {} }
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

    // Electric Circuit Neon Background Animation (Mobile-optimized 24fps/16 nodes -> silky 60fps scroll!)
    const cvs = document.getElementById('circuit-bg');
    if (cvs) {
        const ctx = cvs.getContext('2d');
        const isMob = window.innerWidth <= 780;
        const resize = () => { cvs.width = window.innerWidth; cvs.height = window.innerHeight; };
        resize(); window.addEventListener('resize', resize);
        const count = isMob ? 16 : 36;
        const maxDist = isMob ? 105 : 135;
        const nodes = Array.from({ length: count }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4 }));
        let lastFrame = 0;
        const frameMs = isMob ? 45 : 16;
        (function tick(ts) {
            requestAnimationFrame(tick);
            if (document.hidden || (ts - lastFrame) < frameMs) return;
            lastFrame = ts;
            ctx.clearRect(0, 0, cvs.width, cvs.height);
            ctx.fillStyle = 'rgba(0,229,255,0.5)';
            for (const n of nodes) {
                n.x += n.vx; n.y += n.vy;
                if (n.x < 0 || n.x > cvs.width) n.vx *= -1;
                if (n.y < 0 || n.y > cvs.height) n.vy *= -1;
                ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill();
            }
            for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
                if (Math.abs(dx) > maxDist || Math.abs(dy) > maxDist) continue;
                const d = Math.hypot(dx, dy);
                if (d < maxDist) { ctx.strokeStyle = `rgba(0,229,255,${0.14 * (1 - d / maxDist)})`; ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke(); }
            }
        })(0);
    }

    autoApplyRefCode();
    initFirebase();
    if (window.FOX_GEO) window.FOX_GEO.onReady(() => { applyGeoUI(); renderStore(); });
    renderStore();
})();
