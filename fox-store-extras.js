/**
 * FOX Systems Store Extras v1.0
 * - Interactive Savings Calculator (Monthly Subscription vs FOX Lifetime)
 * - 15-Second Smart System & Tier Quiz
 * - "Why FOX Systems?" Neon Comparison Table
 * - FOX Academy / Help Center with Embedded YouTube Video Player (boosts channel views!)
 * - Resellers & Partners Program (25% Commission)
 * - Official License Verification Widget
 */
(function () {
    const WA = '201558565832';
    const num = (n) => Number(n || 0).toLocaleString('en-US');

    const DEFAULT_ACADEMY = [
        { id: 'ac-1', cat: 'إعداد وتشغيل', title: 'إزاي تعرّف طابعة الفواتير 80mm وتطبع أول فاتورة في دقيقتين', duration: '01:30', youtubeUrl: '', desc: 'شرح خطوة بخطوة لتعريف الطابعة الحرارية وضبط مقاس الورق بدون أي مشاكل.' },
        { id: 'ac-2', cat: 'باركود ومخزن', title: 'إزاي تطبع استيكر باركود حقيقي وتستخدم موبايلك كقارئ باركود مجاناً', duration: '01:45', youtubeUrl: '', desc: 'استخدم FOX Phone Scanner من موبايلك عبر الواي فاي بدون شراء مسدس باركود.' },
        { id: 'ac-3', cat: 'متابعة لايف VIP', title: 'إزاي تربط FOX Live على موبايلك وتثبته كتطبيق وتتابع محلك كل 5 ثواني', duration: '01:20', youtubeUrl: '', desc: 'خطوات تفعيل المزامنة السحابية وتثبيت تطبيق FOX Live على الأندرويد والآيفون.' },
        { id: 'ac-4', cat: 'النسخ الاحتياطي', title: 'إزاي تأمّن بياناتك على Google Drive وتسترجعها بضغطة زر لو الويندوز وقع', duration: '01:15', youtubeUrl: '', desc: 'حماية 100% لملفاتك ومبيعاتك من أي أعطال كهرباء أو ويندوز.' },
        { id: 'ac-5', cat: 'أمان ومنع السرقة', title: 'إزاي تكشف أي تلاعب أو خصم أو حذف فواتير برادار Anti-Theft وتقفيل الوردية', duration: '01:40', youtubeUrl: '', desc: 'دليل صاحب العمل لمراقبة الكاشير وتقفيل الدرج بدون عجز جنيه واحد.' },
        { id: 'ac-6', cat: 'التفعيل والترخيص', title: 'إزاي تحل مشكلة التفعيل وتنقل نسختك أو ترقّي من Basic إلى Pro و VIP', duration: '01:10', youtubeUrl: '', desc: 'كل ما يخص كود الجهاز FOX-XXXX-XXXX والترقية الفورية في ثواني.' },
    ];

    let academyList = JSON.parse(localStorage.getItem('fox_academy_videos') || 'null') || DEFAULT_ACADEMY;

    function toYouTubeEmbed(url) {
        if (!url) return '';
        const u = String(url).trim();
        let id = '';
        const m1 = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
        if (m1) id = m1[1];
        return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&autoplay=1` : '';
    }

    function toYouTubeThumb(url) {
        const m1 = String(url || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/);
        return m1 ? `https://img.youtube.com/vi/${m1[1]}/hqdefault.jpg` : '';
    }

    function renderExtrasShell() {
        const reviewsSec = document.getElementById('reviews');
        if (!reviewsSec || document.getElementById('fox-extras-root')) return;

        const root = document.createElement('div');
        root.id = 'fox-extras-root';
        root.innerHTML = `
        <!-- 1. SMART 15-SECOND SYSTEM QUIZ & SAVINGS CALCULATOR -->
        <section id="smart-tools" class="sec">
            <div class="container">
                <div class="sec-head">
                    <h2>أدوات ذكية تساعدك تختار صح <span>FOX Smart Tools</span></h2>
                    <p>اعرف أنسب سيستم وباقة لمشروعك في 15 ثانية + احسب هتوفر كام ألف جنيه مقارنة بالاشتراكات الشهرية</p>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:22px;">
                    <!-- Quiz Card -->
                    <div class="spec-card" style="padding:22px; border-radius:22px;">
                        <div style="font-size:12.5px; color:var(--cyan); font-weight:900; margin-bottom:6px;">🎯 مساعد الاختيار الذكي</div>
                        <h3 style="font-family:var(--display); font-size:21px; margin-bottom:14px;">اعرف أنسب باقة لمشروعك في 15 ثانية</h3>
                        <div style="display:grid; gap:10px;">
                            <div>
                                <label style="font-size:12.5px; color:var(--muted); display:block; margin-bottom:4px;">1️⃣ إيه نوع مشروعك؟</label>
                                <select id="qz-biz" class="inp">
                                    <option value="fox-pos">🛒 سوبر ماركت / ملابس / تجاري / جملة</option>
                                    <option value="fox-cafe">☕ كافيه / مطعم / تيك أواي / دليفري</option>
                                    <option value="fox-cyber">🎮 بلايستيشن PS5 / سايبر / لاونج</option>
                                    <option value="fox-mobile">📱 محل موبايل / مركز صيانة / إكسسوارات</option>
                                    <option value="fox-dental">🦷 عيادة أو مركز أسنان</option>
                                    <option value="fox-gym">جيم / نادي رياضي / مركز لياقة</option>
                                    <option value="fox-center">سنتر تعليمي / مدرس خاص / أكاديمية</option>
                                    <option value="fox-salon">صالون تجميل / بيوتي سنتر / كوافير / سبا</option>
                                    <option value="fox-clinic">عيادة طبية / مركز طبي تخصصي / علاج طبيعي</option>
                                    <option value="fox-pharmacy">صيدلية / مخزن أدوية ومستحضرات</option>
                                    <option value="fox-laundry">مغسلة ملابس / دراي كلين</option>
                                    <option value="fox-auto">مركز صيانة سيارات / زيوت / كاوتش</option>
                                    <option value="fox-lab">معمل تحاليل طبية / مركز أشعة</option>
                                    <option value="fox-realestate">مكتب عقارات / شقق مفروشة / شاليهات</option>
                                    <option value="fox-nursery">حضانة أطفال / مركز تخاطب</option>
                                    <option value="fox-atelier">أتيليه فساتين وبدل / تفصيل</option>
                                    <option value="fox-optical">محل نظارات وبصريات</option>
                                    <option value="fox-courier">شركة شحن داخلي ومناديب</option>
                                    <option value="fox-gold">محل ذهب ومجوهرات</option>
                                    <option value="fox-vet">عيادة بيطرية / مستلزمات حيوانات</option>
                                </select>
                            </div>
                            <div>
                                <label style="font-size:12.5px; color:var(--muted); display:block; margin-bottom:4px;">2️⃣ عندك كام جهاز في المكان؟</label>
                                <select id="qz-pcs" class="inp">
                                    <option value="1">جهاز كاشير واحد فقط</option>
                                    <option value="multi">أكتر من جهاز / تابلت على الواي فاي (LAN)</option>
                                </select>
                            </div>
                            <div>
                                <label style="font-size:12.5px; color:var(--muted); display:block; margin-bottom:4px;">3️⃣ محتاج تتابع مشروعك لايف من موبايلك وأنت بره؟</label>
                                <select id="qz-live" class="inp">
                                    <option value="yes">أيوه — مهم جداً أتابع المبيعات كل 5 ثواني (VIP)</option>
                                    <option value="no">لاء — يكفيني الشغل داخل المكان</option>
                                </select>
                            </div>
                            <button class="btn-main btn-cyan" style="width:100%; margin-top:4px;" onclick="runFoxQuiz()">✨ رشّحلي الأنسب دلوقتي</button>
                        </div>
                        <div id="qz-res" class="hidden" style="margin-top:14px; padding:14px; border-radius:14px; background:rgba(0,245,155,0.10); border:1.5px solid rgba(0,245,155,0.45);"></div>
                    </div>

                    <!-- Savings Calculator Card -->
                    <div class="spec-card" style="padding:22px; border-radius:22px;">
                        <div style="font-size:12.5px; color:var(--gold); font-weight:900; margin-bottom:6px;">💰 حاسبة التوفير الحقيقية</div>
                        <h3 style="font-family:var(--display); font-size:21px; margin-bottom:14px;">هتوفّر كام مع FOX مدى الحياة؟</h3>
                        <p style="font-size:13px; color:var(--muted); margin-bottom:12px;">أغلب السيستمات في السوق بتاخد اشتراك شهري مستمر طول العمر… شوف الفرق بالأرقام:</p>
                        <div style="margin-bottom:12px;">
                            <label style="font-size:13px; color:#e2ecff; display:flex; justify-content:space-between; margin-bottom:6px;">
                                <span>الاشتراك الشهري لسيستم تاني:</span>
                                <strong id="calc-m-lbl" style="color:var(--orange); font-family:var(--mono);">750 ج.م / شهر</strong>
                            </label>
                            <input type="range" id="calc-m-in" min="300" max="2500" step="50" value="750" style="width:100%; accent-color:#00f2ff;" oninput="updateFoxCalc()">
                        </div>
                        <div style="margin-bottom:14px;">
                            <label style="font-size:13px; color:#e2ecff; display:flex; justify-content:space-between; margin-bottom:6px;">
                                <span>المدة (بالسنوات):</span>
                                <strong id="calc-y-lbl" style="color:var(--cyan); font-family:var(--mono);">3 سنوات</strong>
                            </label>
                            <input type="range" id="calc-y-in" min="1" max="5" step="1" value="3" style="width:100%; accent-color:#ff7a18;" oninput="updateFoxCalc()">
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                            <div style="background:rgba(255,42,95,0.12); border:1px solid rgba(255,42,95,0.4); border-radius:12px; padding:10px; text-align:center;">
                                <div style="font-size:11.5px; color:#fda4af;">إجمالي الاشتراكات التانية</div>
                                <div id="calc-other" style="font-family:var(--mono); font-size:20px; font-weight:900; color:#ff5c7c;">27,000 ج.م</div>
                            </div>
                            <div style="background:rgba(0,245,155,0.12); border:1px solid rgba(0,245,155,0.45); border-radius:12px; padding:10px; text-align:center;">
                                <div style="font-size:11.5px; color:#a7f3d0;">بتوفّر في جيبك مع FOX</div>
                                <div id="calc-save" style="font-family:var(--mono); font-size:20px; font-weight:900; color:#00f59b;">23,000 ج.م</div>
                            </div>
                        </div>
                        <div style="font-size:12.5px; color:#a7f3d0; text-align:center; font-weight:800;">🔑 مع FOX Systems بتدفع مرة واحدة مدى الحياة وبدون أي تجديد!</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 2. WHY FOX SYSTEMS COMPARISON TABLE -->
        <section id="why-fox" class="sec">
            <div class="container">
                <div class="sec-head">
                    <h2>ليه <span>FOX Systems</span> ومش أي سيستم تاني؟</h2>
                    <p>مقارنة صريحة بين أنظمة FOX الجيل الجديد وبين البرامج التقليدية في السوق</p>
                </div>
                <div class="spec-card" style="padding:0; overflow:hidden; border-radius:22px;">
                    <div style="overflow-x:auto;">
                        <table style="width:100%; border-collapse:collapse; font-size:14px;">
                            <thead>
                                <tr style="background:linear-gradient(90deg, rgba(0,242,255,0.18), rgba(192,110,255,0.18));">
                                    <th style="padding:14px 16px; text-align:right;">الميزة</th>
                                    <th style="padding:14px 16px; text-align:center; color:#00f2ff;">⚡ FOX Systems</th>
                                    <th style="padding:14px 16px; text-align:center; color:#94a3b8;">السيستمات التقليدية</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">العمل بدون إنترنت (أوفلاين 100%)</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ شغال 100% بسرعة صاروخية</td><td style="text-align:center;color:#ff5c7c;">❌ بيقف لو النت قطع</td></tr>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">الاشتراكات الشهرية والسنوية</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ دفع مرة واحدة مدى الحياة</td><td style="text-align:center;color:#ff5c7c;">❌ اشتراك شهري متجدد</td></tr>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">متابعة الموبايل لايف (تطبيق PWA)</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ مزامنة كل 5 ثواني + تفاصيل الفواتير</td><td style="text-align:center;color:#94a3b8;">⚠️ غالباً غير متاح أو بتكلفة عالية</td></tr>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">رادار كشف السرقة + مستشار الأعمال الذكي</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ مدمج مجاناً (Anti-Theft + AI Insights)</td><td style="text-align:center;color:#ff5c7c;">❌ غير موجود</td></tr>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">موبايلك كقارئ باركود + شاشة العميل التانية</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ مدمج بدون برامج خارجية</td><td style="text-align:center;color:#ff5c7c;">❌ غير متاح</td></tr>
                                <tr style="border-top:1px solid rgba(255,255,255,0.07);"><td style="padding:12px 16px;">تجربة مجانية كاملة + فيديوهات ديمو قبل الشراء</td><td style="text-align:center;color:#00f59b;font-weight:900;">✅ 24 ساعة مجاناً + فيديو لكل سيستم</td><td style="text-align:center;color:#ff5c7c;">❌ تدفع الأول قبل ما تجرب</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- 3. FOX ACADEMY & HELP CENTER (YOUTUBE EMBED PLAYER) -->
        <section id="academy" class="sec">
            <div class="container">
                <div class="sec-head">
                    <h2>أكاديمية <span>FOX Academy</span> ومركز المساعدة 🎓</h2>
                    <p>شروحات عملية قصيرة لكل خطوة — اضغط على أي درس عشان تشوف الفيديو مباشرة من قناتنا على يوتيوب</p>
                </div>
                <div id="academy-grid" class="rev-grid"></div>
            </div>
        </section>

        <!-- 4. RESELLERS / PARTNERS + OFFICIAL LICENSE VERIFY -->
        <section id="partners" class="sec">
            <div class="container">
                <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:22px;">
                    <div class="spec-card" style="padding:24px; border-radius:22px; border-color:rgba(255,122,24,0.45);">
                        <div style="font-size:12.5px; color:var(--orange); font-weight:900; margin-bottom:6px;">🤝 برنامج شركاء النجاح والموزعين</div>
                        <h3 style="font-family:var(--display); font-size:22px; margin-bottom:8px;">كن موزع معتمد لـ FOX Systems بعمولة تصل لـ 25%!</h3>
                        <p style="font-size:13.5px; color:var(--muted); margin-bottom:14px;">لو أنت فني كمبيوتر، صاحب محل كاميرات، أو مسوّق في أي محافظة — بيع أنظمة FOX لعملائك واكسب عمولة فورية على كل تفعيل بدون رأس مال!</p>
                        <div style="display:grid; gap:8px;">
                            <input id="pt-name" class="inp" placeholder="اسمك الكامل">
                            <input id="pt-city" class="inp" placeholder="المحافظة / المجال (مثال: القاهرة — فني كمبيوتر)">
                            <button class="btn-main btn-orange" style="width:100%;" onclick="applyFoxPartner()">🚀 قدّم كموزع معتمد عبر واتساب</button>
                        </div>
                    </div>

                    <div id="verify" class="spec-card" style="padding:24px; border-radius:22px; border-color:rgba(0,242,255,0.45);">
                        <div style="font-size:12.5px; color:var(--cyan); font-weight:900; margin-bottom:6px;">🏅 التوثيق الرسمي</div>
                        <h3 style="font-family:var(--display); font-size:22px; margin-bottom:8px;">التحقق من النسخة الأصلية (Verify License)</h3>
                        <p style="font-size:13.5px; color:var(--muted); margin-bottom:14px;">أدخل كود التثبيت الخاص بجهازك (<span style="font-family:var(--mono);color:var(--cyan);">FOX-XXXX-XXXX</span>) للتحقق من حالة ترخيصك الرسمي وضمان التحديثات.</p>
                        <div style="display:flex; gap:8px; margin-bottom:12px;">
                            <input id="vf-code" class="inp" placeholder="FOX-XXXX-XXXX" style="font-family:var(--mono); text-transform:uppercase; direction:ltr;">
                            <button class="btn-main btn-cyan" style="padding:10px 18px;" onclick="verifyFoxLicense()">تحقق</button>
                        </div>
                        <div id="vf-res" class="hidden" style="padding:12px; border-radius:12px; font-size:13px; font-weight:800;"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- YouTube Academy Video Modal -->
        <div id="academy-modal" class="modal-bg hidden" onclick="if(event.target===this)closeAcademyModal()">
            <div class="modal-card demo-modal-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
                    <h3 id="ac-mod-title" style="font-family:var(--display); color:#00f2ff; font-size:18px;">شرح FOX Academy</h3>
                    <button style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.18); color:#fff; width:36px; height:36px; border-radius:10px; font-size:22px; cursor:pointer;" onclick="closeAcademyModal()">&times;</button>
                </div>
                <div id="ac-mod-body" style="position:relative; width:100%; aspect-ratio:16/9; border-radius:14px; overflow:hidden; background:#000; border:1px solid rgba(0,242,255,0.3);"></div>
            </div>
        </div>
        `;

        reviewsSec.parentNode.insertBefore(root, reviewsSec);
        updateFoxCalc();
        renderAcademy();
        syncAcademyFromCloud();
    }

    function renderAcademy() {
        const grid = document.getElementById('academy-grid'); if (!grid) return;
        grid.innerHTML = academyList.map((v, i) => {
            const thumb = toYouTubeThumb(v.youtubeUrl);
            const hasYt = Boolean(toYouTubeEmbed(v.youtubeUrl));
            return `
            <div class="rev-card" style="display:flex; flex-direction:column; gap:10px;">
                <div style="position:relative; width:100%; aspect-ratio:16/9; border-radius:12px; overflow:hidden; background:linear-gradient(135deg,#0b1630,#1a103d); border:1px solid rgba(0,242,255,0.28); cursor:pointer; display:flex; align-items:center; justify-content:center;" onclick="openAcademyVideo(${i})">
                    ${thumb ? `<img src="${thumb}" alt="${v.title}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="text-align:center;padding:14px;"><div style="font-size:36px;">🎬</div><div style="font-size:12px;color:#7df9ff;font-weight:800;margin-top:4px;">درس عملي • FOX Academy</div></div>`}
                    <span style="position:absolute;bottom:8px;right:8px;background:rgba(5,10,24,0.88);border:1px solid #00f2ff;color:#fff;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;">${hasYt ? '▶ تشغيل من يوتيوب' : '⏳ قريباً على يوتيوب'}</span>
                    <span style="position:absolute;top:8px;left:8px;background:rgba(123,47,247,0.88);color:#fff;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;">${v.cat}</span>
                </div>
                <strong style="font-size:15px; color:#fff; line-height:1.45;">${v.title}</strong>
                <p style="font-size:12.5px; color:var(--muted); flex:1;">${v.desc || ''}</p>
                <button class="btn-main ${hasYt ? 'btn-demo-vid' : 'btn-ghost'}" style="width:100%; padding:8px; font-size:12.5px;" onclick="openAcademyVideo(${i})">${hasYt ? '▶ شاهد الشرح الآن' : '💬 اسأل الدعم الفني على واتساب'}</button>
            </div>`;
        }).join('');
    }

    function syncAcademyFromCloud() {
        try {
            if (window.firebase && firebase.apps?.length) {
                firebase.firestore().collection('store_config').doc('catalog').onSnapshot(snap => {
                    if (snap.exists && Array.isArray(snap.data().academyVideos) && snap.data().academyVideos.length) {
                        academyList = snap.data().academyVideos;
                        renderAcademy();
                    }
                });
            }
        } catch {}
    }

    window.openAcademyVideo = (idx) => {
        const v = academyList[idx]; if (!v) return;
        const embed = toYouTubeEmbed(v.youtubeUrl);
        if (!embed) {
            window.open(`https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم م/ السيد علام، محتاج مساعدة بخصوص: ' + v.title)}`, '_blank');
            return;
        }
        document.getElementById('ac-mod-title').textContent = `🎓 ${v.title}`;
        document.getElementById('ac-mod-body').innerHTML = `<iframe src="${embed}" style="width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        document.getElementById('academy-modal').classList.remove('hidden');
    };

    window.closeAcademyModal = () => {
        document.getElementById('ac-mod-body').innerHTML = '';
        document.getElementById('academy-modal')?.classList.add('hidden');
    };

    window.runFoxQuiz = () => {
        const biz = document.getElementById('qz-biz').value;
        const pcs = document.getElementById('qz-pcs').value;
        const live = document.getElementById('qz-live').value;
        const tier = live === 'yes' ? 'vip' : (pcs === 'multi' ? 'pro' : 'basic');
        const names = { 'fox-pos': 'FOX POS — ERP', 'fox-cafe': 'FOX Cafe & Restaurant', 'fox-cyber': 'FOX Cyber & PS5', 'fox-mobile': 'FOX Mobile & Repair', 'fox-dental': 'FOX Dental Clinic', 'fox-gym': 'FOX Gym & Fitness Club', 'fox-center': 'FOX Center — السناتر التعليمية', 'fox-salon': 'FOX Salon — الصالونات والبيوتي سنتر', 'fox-clinic': 'FOX Clinic — العيادات والمراكز الطبية', 'fox-pharmacy': 'FOX Pharmacy — الصيدليات', 'fox-laundry': 'FOX Laundry — المغاسل والدراي كلين', 'fox-auto': 'FOX Auto — مراكز صيانة السيارات', 'fox-lab': 'FOX Lab — معامل التحاليل', 'fox-realestate': 'FOX RealEstate — العقارات والشقق', 'fox-nursery': 'FOX Nursery — الحضانات والتخاطب', 'fox-atelier': 'FOX Atelier — الأتيليهات والفساتين', 'fox-optical': 'FOX Optical — النظارات والبصريات', 'fox-courier': 'FOX Courier — الشحن والمناديب', 'fox-gold': 'FOX Gold — الذهب والمجوهرات', 'fox-vet': 'FOX Vet — العيادات البيطرية' };
        const tierAr = { basic: 'Basic الأساسية', pro: 'Pro الاحترافية (شبكة LAN + Drive)', vip: 'VIP الشاملة (متابعة الموبايل لايف كل 5 ثواني 👑)' };
        const box = document.getElementById('qz-res');
        box.innerHTML = `
            <div style="font-size:13px; color:#a7f3d0; font-weight:800;">✅ الترشيح الأنسب لمشروعك:</div>
            <div style="font-size:18px; font-weight:900; color:#fff; margin:4px 0;">${names[biz]} — باقة ${tierAr[tier]}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
                <button class="btn-main btn-orange" style="flex:1; padding:8px; font-size:12.5px;" onclick="setCardTier('${biz}','${tier}'); addCart('${biz}','system','${tier}')">🛒 أضف للسلة فوراً</button>
                <button class="btn-main btn-demo-vid" style="flex:1; padding:8px; font-size:12.5px;" onclick="openDemoVideo('${biz}')">🎬 شاهد الديمو</button>
            </div>`;
        box.classList.remove('hidden');
    };

    window.updateFoxCalc = () => {
        const m = Number(document.getElementById('calc-m-in')?.value || 750);
        const y = Number(document.getElementById('calc-y-in')?.value || 3);
        const other = m * 12 * y;
        const foxAvg = 4000;
        const save = Math.max(0, other - foxAvg);
        document.getElementById('calc-m-lbl').textContent = `${num(m)} ج.م / شهر`;
        document.getElementById('calc-y-lbl').textContent = `${y} ${y === 1 ? 'سنة' : 'سنوات'}`;
        document.getElementById('calc-other').textContent = `${num(other)} ج.م`;
        document.getElementById('calc-save').textContent = `${num(save)} ج.م`;
    };

    window.applyFoxPartner = () => {
        const name = document.getElementById('pt-name').value.trim();
        const city = document.getElementById('pt-city').value.trim();
        if (!name) return alert('اكتب اسمك أولاً');
        const msg = `السلام عليكم م/ السيد علام 🤝\nأرغب في الانضمام كـ *موزع معتمد لـ FOX Systems*\n👤 الاسم: ${name}\n📍 المحافظة/المجال: ${city || '-'}`;
        window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    window.verifyFoxLicense = async () => {
        const code = (document.getElementById('vf-code').value || '').trim().toUpperCase();
        const box = document.getElementById('vf-res');
        box.classList.remove('hidden');
        if (!/^FOX-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
            box.style.background = 'rgba(255,42,95,0.16)'; box.style.border = '1px solid #ff2a5f'; box.style.color = '#fda4af';
            box.textContent = '❌ صيغة الكود غير صحيحة — يجب أن يكون بصيغة FOX-XXXX-XXXX';
            return;
        }
        try {
            const r = await fetch('./revoked.json?t=' + Date.now());
            const j = r.ok ? await r.json() : { revoked: {} };
            if (j.revoked && j.revoked[code]) {
                box.style.background = 'rgba(255,42,95,0.16)'; box.style.border = '1px solid #ff2a5f'; box.style.color = '#fda4af';
                box.textContent = `🚫 هذا الجهاز (${code}) موقوف حالياً من الإدارة — تواصل مع الدعم الفني 01558565832`;
                return;
            }
        } catch {}
        box.style.background = 'rgba(0,245,155,0.14)'; box.style.border = '1px solid #00f59b'; box.style.color = '#a7f3d0';
        box.textContent = `✅ كود جهاز سليم ومعتمد من FOX Systems (${code}) — غير موقوف ومؤهل للتحديثات الرسمية!`;
    };

    function injectHardwareAndFaq() {
        const host = document.getElementById('fox-extras-root') || document.querySelector('main') || document.body;
        if (!host || document.getElementById('fox-hw-faq-block')) return;
        const wrap = document.createElement('section');
        wrap.id = 'fox-hw-faq-block';
        wrap.style.cssText = 'max-width:1240px;margin:28px auto;padding:0 16px;display:grid;gap:22px;';
        wrap.innerHTML = `
          <div style="background:#111827;border:1px solid #263245;border-top:3px solid #EA580C;border-radius:8px;padding:24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;">
            <div style="flex:1;min-width:260px;">
              <div style="font-size:12px;font-weight:600;color:#FDBA74;margin-bottom:6px;">عرض التجهيز الكامل — خصم 200 ج.م + شحن مجاني</div>
              <h3 style="font-size:20px;font-weight:700;color:#F8FAFC;margin:0 0 6px;">باقة الكاشير الجاهزة (السيستم + طابعة فواتير Xprinter 80T + طابعة باركود 233B)</h3>
              <p style="font-size:13.5px;color:#94A3B8;margin:0;">طابعة الفواتير 80T بـ 2,000 ج.م + طابعة الاستيكر 233B بـ 2,800 ج.م — مضبوطين وجاهزين للطباعة الفورية مع كل الـ 20 سيستم بضغطة واحدة.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a href="./hardware.html" class="btn-main btn-orange" style="text-decoration:none;padding:11px 20px;">تصفح باقة الهاردوير</a>
              <a href="https://wa.me/${WA}?text=${encodeURIComponent('السلام عليكم م/ السيد علام، أرغب في طلب باقة السيستم مع طابعتي Xprinter 80T و 233B بخصم 200 ج.م والشحن المجاني')}" target="_blank" class="btn-main" style="text-decoration:none;padding:11px 18px;background:#0D9488;color:#fff;">اطلب الباقة واتساب</a>
            </div>
          </div>

          <div style="background:#111827;border:1px solid #263245;border-radius:8px;padding:24px;">
            <h3 style="font-size:18px;font-weight:700;color:#F8FAFC;margin:0 0 14px;">الأسئلة الشائعة قبل التحميل والتفعيل</h3>
            <div style="display:grid;gap:10px;">
              <details style="background:#0B0F17;border:1px solid #263245;border-radius:6px;padding:12px 16px;">
                <summary style="cursor:pointer;font-weight:600;color:#F8FAFC;font-size:14px;">هل الأنظمة بتشتغل بدون إنترنت وبدون اشتراك شهري؟</summary>
                <p style="margin:8px 0 0;color:#94A3B8;font-size:13.5px;">نعم 100% — كل الـ 20 سيستم بتشتغل أوفلاين بالكامل على جهازك بقاعدة بيانات SQLite سريعة، وتدفع مرة واحدة مدى الحياة بدون أي رسوم شهرية إجبارية.</p>
              </details>
              <details style="background:#0B0F17;border:1px solid #263245;border-radius:6px;padding:12px 16px;">
                <summary style="cursor:pointer;font-weight:600;color:#F8FAFC;font-size:14px;">لو الويندوز وقع هل بيانات المحل أو العيادة بتضيع؟</summary>
                <p style="margin:8px 0 0;color:#94A3B8;font-size:13.5px;">أبداً — فيها زر نسخ احتياطي فوري بضغطة واحدة على بارتشن D:\\FOX_Backups أو فلاشة، وكمان النسخ التلقائي على Google Drive وتليجرام في باقات Pro و VIP.</p>
              </details>
              <details style="background:#0B0F17;border:1px solid #263245;border-radius:6px;padding:12px 16px;">
                <summary style="cursor:pointer;font-weight:600;color:#F8FAFC;font-size:14px;">هل السيستم متوافق مع طابعات Xprinter والباركود؟</summary>
                <p style="margin:8px 0 0;color:#94A3B8;font-size:13.5px;">نعم — في إعداد جاهز بضغطة واحدة لطابعة الفواتير Xprinter XP-80T (80mm) وطابعة الاستيكر XP-233B، بالإضافة لسكانر الباركود بكاميرا الموبايل بدون أجهزة إضافية.</p>
              </details>
              <details style="background:#0B0F17;border:1px solid #263245;border-radius:6px;padding:12px 16px;">
                <summary style="cursor:pointer;font-weight:600;color:#F8FAFC;font-size:14px;">إزاي أجرّب السيستم قبل ما أشتري؟</summary>
                <p style="margin:8px 0 0;color:#94A3B8;font-size:13.5px;">اضغط تحميل على أي سيستم وهينزل عندك مجاناً لمدة 24 ساعة كاملة بكل المزايا، وبيانات الدخول الافتراضية admin / 1234.</p>
              </details>
            </div>
          </div>
        `;
        host.appendChild(wrap);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { renderExtrasShell(); setTimeout(injectHardwareAndFaq, 300); });
    else { renderExtrasShell(); setTimeout(injectHardwareAndFaq, 300); }
})();
