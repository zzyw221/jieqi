/* ==========================================================================
   节气中国 —— 站点交互脚本 main.js
   原生 JavaScript，不依赖任何第三方库
   功能：移动导航 · 当前页高亮 · 表单验证 · 节气筛选 · 问卷 · 返回顶部等
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

    /* ---------- 1. 移动端导航展开 / 收起 ---------- */
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            navMenu.classList.toggle('open');
            // 同步无障碍状态与按钮图标
            const isOpen = navMenu.classList.contains('open');
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            navToggle.textContent = isOpen ? '✕' : '☰';
        });
    }

    /* ---------- 2. 当前页导航高亮（依据 location.pathname） ---------- */
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');
    // 节日详情页 festival-*.html 归入「传统节日」栏目高亮
    const isFestivalDetail = /^festival-.*\.html$/.test(currentPage);
    navLinks.forEach(function (link) {
        const rawHref = link.getAttribute('href');
        // 锚点链接（如 #demo / index.html#demo）不参与当前页高亮，避免重复高亮
        if (rawHref.indexOf('#') !== -1) {
            link.classList.remove('active');
            return;
        }
        const href = rawHref || 'index.html';
        // 首页链接在子页面仍指向 index.html，需精确匹配
        const isMatch = (href === currentPage) ||
            (isFestivalDetail && href === 'festivals.html');
        if (isMatch) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    /* ---------- 通用：邮箱格式校验 ---------- */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /* ---------- 通用：显示表单提示 ---------- */
    function showTip(tipEl, message, success) {
        if (!tipEl) return;
        tipEl.textContent = message;
        tipEl.classList.toggle('success', !!success);
    }

    /* ---------- 3. 首页：节气文化订阅 / 留言表单 ---------- */
    const subscribeForm = document.getElementById('subscribeForm');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', function (e) {
            e.preventDefault(); // 阻止默认跳转
            const name = document.getElementById('subName').value.trim();
            const email = document.getElementById('subEmail').value.trim();
            const message = document.getElementById('subMessage').value.trim();
            const tip = document.getElementById('subTip');

            if (!name) {
                showTip(tip, '请填写您的姓名。', false);
                document.getElementById('subName').focus();
                return;
            }
            if (!isValidEmail(email)) {
                showTip(tip, '请填写正确的邮箱地址。', false);
                document.getElementById('subEmail').focus();
                return;
            }
            if (!message) {
                showTip(tip, '留言内容不能为空。', false);
                document.getElementById('subMessage').focus();
                return;
            }
            showTip(tip, '订阅成功！感谢您的参与，' + name + '。', true);
            subscribeForm.reset();
        });
    }

    /* ---------- 4. solar-terms.html：节气卡片筛选 ---------- */
    const filterBar = document.getElementById('seasonFilter');
    if (filterBar) {
        const filterBtns = filterBar.querySelectorAll('.filter-btn');
        const seasonCards = document.querySelectorAll('#seasonCards .season-card');
        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                // 切换按钮激活态
                filterBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                // 按 data-season 过滤卡片
                const season = btn.getAttribute('data-season');
                seasonCards.forEach(function (card) {
                    const match = (season === 'all') || (card.getAttribute('data-season') === season);
                    card.style.display = match ? '' : 'none';
                });
            });
        });
    }

    /* ---------- 5. solar-terms.html：节气打卡表单 ---------- */
    const checkinForm = document.getElementById('checkinForm');
    if (checkinForm) {
        checkinForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const date = document.getElementById('checkinDate').value;
            const feel = document.getElementById('checkinFeel').value.trim();
            const tip = document.getElementById('checkinTip');

            if (!date) {
                showTip(tip, '请选择打卡日期。', false);
                document.getElementById('checkinDate').focus();
                return;
            }
            if (!feel) {
                showTip(tip, '请写下今日感受。', false);
                document.getElementById('checkinFeel').focus();
                return;
            }
            const term = document.getElementById('checkinTerm').value;
            showTip(tip, '打卡成功！' + term + '，记得常回来看看。', true);
            checkinForm.reset();
        });
    }

    /* ---------- 6. festivals.html：节日习俗问卷 ---------- */
    const quizForm = document.getElementById('quizForm');
    if (quizForm) {
        quizForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const tip = document.getElementById('quizTip');

            // 收集单选 radio
            const poet = quizForm.querySelector('input[name="poet"]:checked');
            if (!poet) {
                showTip(tip, '请先回答第 1 题。', false);
                return;
            }
            // 收集多选 checkbox
            const fests = Array.from(quizForm.querySelectorAll('input[name="fests"]:checked'))
                .map(function (cb) { return cb.value; });
            // 收集下拉 select
            const fav = document.getElementById('favFest').value;
            const result = '提交成功！第1题：' + poet.value +
                '；你选择的节日：' + (fests.length ? fests.join('、') : '未选择') +
                '；最喜欢的节日：' + fav + '。';
            showTip(tip, result, true);
        });
    }

    /* ---------- 7. culture.html：留言表单 ---------- */
    const messageForm = document.getElementById('messageForm');
    if (messageForm) {
        messageForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('msgName').value.trim();
            const email = document.getElementById('msgEmail').value.trim();
            const content = document.getElementById('msgContent').value.trim();
            const tip = document.getElementById('msgTip');

            if (!name) {
                showTip(tip, '请填写您的姓名。', false);
                document.getElementById('msgName').focus();
                return;
            }
            if (!isValidEmail(email)) {
                showTip(tip, '请填写正确的邮箱地址。', false);
                document.getElementById('msgEmail').focus();
                return;
            }
            if (!content) {
                showTip(tip, '留言内容不能为空。', false);
                document.getElementById('msgContent').focus();
                return;
            }
            showTip(tip, '留言发表成功！感谢分享，' + name + '。', true);
            messageForm.reset();
        });
    }

    /* ---------- 8. 返回顶部按钮：滚动显示 + 平滑返回 ---------- */
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- 9. 页脚年份自动写入（保留 2025 版权声明，另附当前年份） ---------- */
    const footerBottom = document.querySelector('.footer-bottom p');
    if (footerBottom) {
        const year = new Date().getFullYear();
        if (!footerBottom.textContent.includes(String(year))) {
            footerBottom.textContent += '　|　当前年份 ' + year;
        }
    }

    /* ---------- 10. solar-terms.html：二十四节气轮播图（每 5 秒自动切换） ---------- */
    const carousel = document.getElementById('solarCarousel');
    if (carousel) {
        const track = document.getElementById('carouselTrack');
        const slides = track ? track.querySelectorAll('.carousel-slide') : [];
        const dots = Array.from(carousel.querySelectorAll('.carousel-dot'));
        const total = slides.length;
        let current = 0;
        const INTERVAL = 5000; // 每 5 秒自动切换一次

        function render() {
            if (track) {
                track.style.transform = 'translateX(' + (-current * 100) + '%)';
            }
            // 同步进度指示点（纯展示，不可点击）
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === current);
            });
        }

        function next() {
            current = (current + 1) % total; // 首尾循环
            render();
        }

        if (total > 0) {
            render();
            window.setInterval(next, INTERVAL); // 自动轮播，无需手动操作
        }
    }

    /* ---------- 11. 首页平滑滚动：为站内锚点补充兜底 ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            const id = anchor.getAttribute('href').slice(1);
            const target = id ? document.getElementById(id) : null;
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ============================================================
       互动体验馆（interactive.html · 自主创新模块 12—15）
       ============================================================ */

    /* ---------- 12. 今日节气智能查询 ---------- */
    // 二十四节气数据表：n名称 / m公历月 / d公历日 / hou三候 / custom习俗 / food食俗 / poem诗句
    const TERMS = [
        { n: '小寒', m: 1,  d: 5,  hou: '雁北乡 · 鹊始巢 · 雉始雊', custom: '探梅、写九', food: '腊八粥、菜饭', poem: '小寒连大吕，欢鹊垒新巢。' },
        { n: '大寒', m: 1,  d: 20, hou: '鸡始乳 · 征鸟厉疾 · 水泽腹坚', custom: '除旧、尾牙祭', food: '八宝饭、糯米饭', poem: '大寒雪未消，闭户不能出。' },
        { n: '立春', m: 2,  d: 4,  hou: '东风解冻 · 蛰虫始振 · 鱼陟负冰', custom: '迎春、咬春', food: '春饼、萝卜', poem: '律回岁晚冰霜少，春到人间草木知。' },
        { n: '雨水', m: 2,  d: 19, hou: '獭祭鱼 · 鸿雁来 · 草木萌动', custom: '回娘屋、拉保保', food: '罐罐肉、元宵', poem: '好雨知时节，当春乃发生。' },
        { n: '惊蛰', m: 3,  d: 5,  hou: '桃始华 · 仓庚鸣 · 鹰化为鸠', custom: '祭白虎、打小人', food: '梨、炒虫', poem: '微雨众卉新，一雷惊蛰始。' },
        { n: '春分', m: 3,  d: 20, hou: '玄鸟至 · 雷乃发声 · 始电', custom: '竖蛋、放风筝', food: '春菜、汤圆', poem: '仲春初四日，春色正中分。' },
        { n: '清明', m: 4,  d: 5,  hou: '桐始华 · 田鼠化鴽 · 虹始见', custom: '扫墓、踏青', food: '青团、子推馍', poem: '清明时节雨纷纷，路上行人欲断魂。' },
        { n: '谷雨', m: 4,  d: 20, hou: '萍始生 · 鸣鸠拂其羽 · 戴胜降于桑', custom: '祭海、赏牡丹', food: '谷雨茶、香椿', poem: '谷雨春光晓，山川黛色青。' },
        { n: '立夏', m: 5,  d: 5,  hou: '蝼蝈鸣 · 蚯蚓出 · 王瓜生', custom: '称人、斗蛋', food: '立夏饭、樱桃', poem: '绿树阴浓夏日长，楼台倒影入池塘。' },
        { n: '小满', m: 5,  d: 21, hou: '苦菜秀 · 靡草死 · 麦秋至', custom: '祭车神、蚕神诞', food: '苦菜、麦穗', poem: '夜莺啼绿柳，皓月醒长空。' },
        { n: '芒种', m: 6,  d: 5,  hou: '螳螂生 · 鵙始鸣 · 反舌无声', custom: '送花神、安苗', food: '青梅、粽子', poem: '时雨及芒种，四野皆插秧。' },
        { n: '夏至', m: 6,  d: 21, hou: '鹿角解 · 蜩始鸣 · 半夏生', custom: '祭地、消暑', food: '夏至面、凉粉', poem: '昼晷已云极，宵漏自此长。' },
        { n: '小暑', m: 7,  d: 7,  hou: '温风至 · 蟋蟀居宇 · 鹰始鸷', custom: '晒书、食新', food: '新米、黄鳝', poem: '倏忽温风至，因循小暑来。' },
        { n: '大暑', m: 7,  d: 22, hou: '腐草为萤 · 土润溽暑 · 大雨时行', custom: '送大暑船', food: '仙草冻、荔枝', poem: '赤日几时过，清风无处寻。' },
        { n: '立秋', m: 8,  d: 7,  hou: '凉风至 · 白露降 · 寒蝉鸣', custom: '贴秋膘、啃秋', food: '西瓜、肉食', poem: '云天收夏色，木叶动秋声。' },
        { n: '处暑', m: 8,  d: 23, hou: '鹰乃祭鸟 · 天地始肃 · 禾乃登', custom: '开渔节、放河灯', food: '鸭子、菱角', poem: '离离暑云散，袅袅凉风起。' },
        { n: '白露', m: 9,  d: 7,  hou: '鸿雁来 · 玄鸟归 · 群鸟养羞', custom: '收清露、祭禹王', food: '白露茶、龙眼', poem: '蒹葭苍苍，白露为霜。' },
        { n: '秋分', m: 9,  d: 23, hou: '雷始收声 · 蛰虫坯户 · 水始涸', custom: '庆丰收、祭月', food: '秋菜、桂花糕', poem: '金气秋分，风清露冷秋期半。' },
        { n: '寒露', m: 10, d: 8,  hou: '鸿雁来宾 · 雀入大水为蛤 · 菊有黄华', custom: '登高、赏菊', food: '菊花酒、螃蟹', poem: '袅袅凉风动，凄凄寒露零。' },
        { n: '霜降', m: 10, d: 23, hou: '豺乃祭兽 · 草木黄落 · 蛰虫咸俯', custom: '赏红叶、打霜', food: '柿子、牛肉', poem: '霜降水返壑，风落木归山。' },
        { n: '立冬', m: 11, d: 7,  hou: '水始冰 · 地始冻 · 雉入大水为蜃', custom: '补冬、贺冬', food: '饺子、羊肉汤', poem: '细雨生寒未有霜，庭前木叶半青黄。' },
        { n: '小雪', m: 11, d: 22, hou: '虹藏不见 · 天气上升 · 闭塞成冬', custom: '腌菜、晒鱼干', food: '糍粑、萝卜', poem: '花雪随风不厌看，更多还肯失林峦。' },
        { n: '大雪', m: 12, d: 7,  hou: '鹖鴠不鸣 · 虎始交 · 荔挺出', custom: '观封河、腌肉', food: '羊肉、红薯粥', poem: '六出飞花入户时，坐看青竹变琼枝。' },
        { n: '冬至', m: 12, d: 21, hou: '蚯蚓结 · 麋角解 · 水泉动', custom: '祭祖、数九', food: '饺子、汤圆', poem: '天时人事日相催，冬至阳生春又来。' }
    ];

    const todayCard = document.getElementById('todayCard');
    if (todayCard) {
        function renderToday() {
            const now = new Date();
            const todayKey = (now.getMonth() + 1) * 100 + now.getDate();

            // 找到起始日不晚于今天最后一个节气；1月初（小寒前）归入上一年冬至
            let idx = -1;
            for (let i = 0; i < TERMS.length; i++) {
                if (TERMS[i].m * 100 + TERMS[i].d <= todayKey) idx = i;
            }
            if (idx === -1) idx = TERMS.length - 1;
            const cur = TERMS[idx];
            const nextIdx = (idx + 1) % TERMS.length;
            const next = TERMS[nextIdx];

            // 计算距离下一节气的天数（跨年自动 +1 年）
            const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            let year = now.getFullYear();
            if (next.m * 100 + next.d <= todayKey) year += 1;
            const nextDate = new Date(year, next.m - 1, next.d);
            const days = Math.max(0, Math.round((nextDate - today0) / 86400000));

            document.getElementById('todayName').textContent = cur.n;
            document.getElementById('todayDate').textContent = '公历 ' + cur.m + ' 月 ' + cur.d + ' 日前后 · 每年浮动约 1 天';
            document.getElementById('todayHou').textContent = cur.hou;
            document.getElementById('todayCustom').textContent = cur.custom;
            document.getElementById('todayFood').textContent = cur.food;
            document.getElementById('todayPoem').textContent = '“' + cur.poem + '”';
            document.getElementById('todayNextName').textContent = next.n;
            document.getElementById('todayDays').textContent = days;
        }

        renderToday();
        const refreshBtn = document.getElementById('todayRefresh');
        if (refreshBtn) refreshBtn.addEventListener('click', renderToday);
    }

    /* ---------- 13. 节气知识闯关（随机抽 5 题 · 计分 · 解析 · 最高分） ---------- */
    const quizBox = document.getElementById('quizBox');
    if (quizBox) {
        const QUESTIONS = [
            { q: '二十四节气中，标志着春季开始的是哪一个？', o: ['立夏', '立春', '春分', '雨水'], a: 1, t: '立春为二十四节气之首，标志着万物闭藏的冬季过去，春天来临。' },
            { q: '下列哪一个既是节气，又是传统节日？', o: ['端午', '中秋', '清明', '春节'], a: 2, t: '清明既是节气又是节日，兼具扫墓祭祖与踏青游乐的双重内涵。' },
            { q: '民间“冬至吃饺子”的习俗，相传是为纪念哪位医圣？', o: ['李时珍', '华佗', '张仲景', '孙思邈'], a: 2, t: '相传张仲景在冬至用“娇耳”（饺子）为百姓驱寒，故有冬至吃饺子之俗。' },
            { q: '“芒种”节气主要提示哪项农事活动？', o: ['收割小麦、播种水稻', '采摘春茶', '修剪果树', '积蓄冬肥'], a: 0, t: '芒种是收割小麦、播种水稻最繁忙的时节，“忙种”由此谐音而来。' },
            { q: '下列哪个节气这一天北半球白昼最长？', o: ['夏至', '立夏', '大暑', '冬至'], a: 0, t: '夏至太阳直射北回归线，是北半球一年中白昼最长的一天。' },
            { q: '二十四节气被列入联合国教科文组织人类非遗名录的年份是？', o: ['2008 年', '2010 年', '2016 年', '2020 年'], a: 2, t: '2016 年，二十四节气被正式列入人类非物质文化遗产代表作名录。' },
            { q: '清明时节最具代表性的传统美食是？', o: ['月饼', '粽子', '青团', '汤圆'], a: 2, t: '青团用艾草汁与糯米粉制成，是清明时节最应景的时令点心。' },
            { q: '我国将每年秋分设为什么节日？', o: ['农民丰收节', '植树节', '教师节', '重阳节'], a: 0, t: '2018 年起，我国将每年秋分设为“中国农民丰收节”。' },
            { q: '俗称“数九寒天”是从哪个节气开始“数九”的？', o: ['立冬', '小寒', '冬至', '大寒'], a: 2, t: '民间从冬至起“数九”，每九天为一“九”，共九九八十一天。' },
            { q: '下列哪一个不是夏季的节气？', o: ['小满', '芒种', '处暑', '谷雨'], a: 3, t: '谷雨是春季最后一个节气；小满、芒种为夏季，处暑虽在立秋后仍属夏末暑热。' },
            { q: '春分这天民间流行的趣味游戏是？', o: ['竖蛋', '赛龙舟', '登高', '猜灯谜'], a: 0, t: '春分有“竖蛋”的趣味习俗，取昼夜均分、阴阳平衡之意。' },
            { q: '重阳节大约在哪个节气前后？', o: ['白露', '寒露', '霜降', '秋分'], a: 1, t: '重阳为农历九月初九，正值寒露前后，秋高气爽、菊花盛开。' }
        ];

        const BEST_KEY = 'jq_quiz_best';
        const elWelcome = document.getElementById('quizWelcome');
        const elRun = document.getElementById('quizRun');
        const elResult = document.getElementById('quizResult');
        const elQuestion = document.getElementById('quizQuestion');
        const elOptions = document.getElementById('quizOptions');
        const elFeedback = document.getElementById('quizFeedback');
        const elStep = document.getElementById('quizStep');
        const elBar = document.getElementById('quizBar');
        const elNext = document.getElementById('quizNext');
        let picked = [], cur = 0, score = 0, answered = false;

        function getBest() {
            try { return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; }
            catch (e) { return 0; }
        }
        function showBest() {
            const b = document.getElementById('quizBest');
            if (b) b.textContent = getBest();
        }
        function shuffle(arr) {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const t = a[i]; a[i] = a[j]; a[j] = t;
            }
            return a;
        }
        function renderQuestion() {
            const item = picked[cur];
            answered = false;
            elStep.textContent = '第 ' + (cur + 1) + ' / ' + picked.length + ' 题';
            elBar.style.width = ((cur + 1) / picked.length * 100) + '%';
            elQuestion.textContent = item.q;
            elFeedback.textContent = '';
            elNext.hidden = true;
            elOptions.innerHTML = '';
            item.o.forEach(function (opt, i) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'quiz-option';
                btn.textContent = String.fromCharCode(65 + i) + '. ' + opt;
                btn.addEventListener('click', function () { answer(i); });
                elOptions.appendChild(btn);
            });
        }
        function answer(i) {
            if (answered) return;
            answered = true;
            const item = picked[cur];
            const correct = i === item.a;
            if (correct) score += 20;
            const btns = elOptions.querySelectorAll('.quiz-option');
            btns.forEach(function (b, idx) {
                b.disabled = true;
                if (idx === item.a) b.classList.add('correct');
                else if (idx === i) b.classList.add('wrong');
            });
            elFeedback.innerHTML = correct
                ? '<b>回答正确！</b> ' + item.t
                : '<b>答错了。</b> ' + item.t;
            elNext.hidden = false;
            if (cur === picked.length - 1) elNext.textContent = '查看成绩 →';
        }
        function showResult() {
            elRun.hidden = true;
            elResult.hidden = false;
            document.getElementById('quizScore').textContent = score + ' 分';
            let comment = '';
            if (score >= 100) comment = '满分！你已经是节气达人啦 🎉';
            else if (score >= 80) comment = '很棒！你对节气了解得很扎实。';
            else if (score >= 60) comment = '不错，再复习一遍就更好了。';
            else comment = '继续加油，多逛逛本站再来看看！';
            document.getElementById('quizComment').textContent = comment;
            document.getElementById('quizScoreTitle').textContent = score === 100 ? '满分通关！' : '闯关完成';
            const best = getBest();
            if (score > best) {
                try { localStorage.setItem(BEST_KEY, String(score)); } catch (e) {}
                document.getElementById('quizComment').textContent += '（刷新了历史最高分！）';
            }
            showBest();
        }
        function startQuiz() {
            picked = shuffle(QUESTIONS).slice(0, 5);
            cur = 0; score = 0;
            elWelcome.hidden = true;
            elResult.hidden = true;
            elRun.hidden = false;
            elNext.textContent = '下一题 →';
            renderQuestion();
        }

        showBest();
        document.getElementById('quizStart').addEventListener('click', startQuiz);
        document.getElementById('quizAgain').addEventListener('click', startQuiz);
        elNext.addEventListener('click', function () {
            if (cur < picked.length - 1) { cur++; renderQuestion(); }
            else showResult();
        });
    }

    /* ---------- 14. 节气食俗翻牌配对 ---------- */
    const matchGrid = document.getElementById('matchGrid');
    if (matchGrid) {
        const PAIRS = [
            { id: 0, term: '立春', food: '春饼', termImg: 'images/spring.JPG', foodImg: 'images/match-springroll.jpg' },
            { id: 1, term: '清明', food: '青团', termImg: 'images/spring.JPG', foodImg: 'images/match-qingtuan.jpg' },
            { id: 2, term: '夏至', food: '夏至面', termImg: 'images/summer.JPG', foodImg: 'images/match-noodles.png' },
            { id: 3, term: '秋分', food: '桂花糕', termImg: 'images/autumn.JPG', foodImg: 'images/match-osmanthus.jpg' },
            { id: 4, term: '冬至', food: '饺子', termImg: 'images/winter.JPG', foodImg: 'images/match-dumpling.jpg' },
            { id: 5, term: '芒种', food: '青梅', termImg: 'images/summer.JPG', foodImg: 'images/match-plum.jpg' }
        ];
        const BEST_KEY = 'jq_match_best';
        let cards = [], first = null, second = null, lock = false;
        let moves = 0, seconds = 0, timer = null, matchedCount = 0, started = false;

        const elMoves = document.getElementById('matchMoves');
        const elTime = document.getElementById('matchTime');
        const elBest = document.getElementById('matchBest');
        const elTip = document.getElementById('matchTip');

        function getBest() {
            try {
                const v = parseInt(localStorage.getItem(BEST_KEY) || '', 10);
                return isNaN(v) ? null : v;
            } catch (e) { return null; }
        }
        function showBest() {
            const b = getBest();
            elBest.textContent = b === null ? '--' : (b + ' 步');
        }
        function shuffle(arr) {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const t = a[i]; a[i] = a[j]; a[j] = t;
            }
            return a;
        }
        function startTimer() {
            if (started) return;
            started = true;
            timer = window.setInterval(function () {
                seconds++;
                elTime.textContent = seconds;
            }, 1000);
        }
        function stopTimer() {
            if (timer) { window.clearInterval(timer); timer = null; }
        }
        function buildDeck() {
            const deck = [];
            PAIRS.forEach(function (p) {
                deck.push({ id: p.id, text: p.term, type: 'term', img: p.termImg, term: p.term, food: p.food });
                deck.push({ id: p.id, text: p.food, type: 'food', img: p.foodImg, term: p.term, food: p.food });
            });
            return shuffle(deck);
        }
        function renderDeck() {
            cards = buildDeck();
            matchGrid.innerHTML = '';
            cards.forEach(function (card, i) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'match-card';
                btn.setAttribute('aria-label', '第 ' + (i + 1) + ' 张卡片');
                const badge = card.type === 'term' ? '节气' : '食俗';
                btn.innerHTML = '<span class="match-card-inner">' +
                    '<span class="match-face match-front">节</span>' +
                    '<span class="match-face match-back match-photo-back">' +
                        '<span class="match-photo" style="background-image:url(' + card.img + ')"></span>' +
                        '<span class="match-photo-label">' + card.text + '<em>' + badge + '</em></span>' +
                    '</span>' +
                    '</span>';
                btn.addEventListener('click', function () { flip(btn, card); });
                matchGrid.appendChild(btn);
            });
        }
        function flip(btn, card) {
            if (lock || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;
            startTimer();
            btn.classList.add('flipped');
            if (!first) { first = { btn: btn, card: card }; return; }
            second = { btn: btn, card: card };
            moves++;
            elMoves.textContent = moves;
            lock = true;
            if (first.card.id === second.card.id) {
                first.btn.classList.add('matched');
                second.btn.classList.add('matched');
                matchedCount++;
                elTip.textContent = '配对成功！' + first.card.term + ' → ' + first.card.food;
                resetPick();
                if (matchedCount === PAIRS.length) finish();
            } else {
                elTip.textContent = '不是一对，再想想……';
                window.setTimeout(function () {
                    first.btn.classList.remove('flipped');
                    second.btn.classList.remove('flipped');
                    resetPick();
                }, 800);
            }
        }
        function resetPick() { first = null; second = null; lock = false; }
        function finish() {
            stopTimer();
            const best = getBest();
            if (best === null || moves < best) {
                try { localStorage.setItem(BEST_KEY, String(moves)); } catch (e) {}
                elTip.textContent = '全部配对完成！用了 ' + moves + ' 步，刷新了最佳记录！';
            } else {
                elTip.textContent = '全部配对完成！用了 ' + moves + ' 步，再接再厉！';
            }
            showBest();
        }
        function resetGame() {
            stopTimer();
            moves = 0; seconds = 0; matchedCount = 0; started = false;
            elMoves.textContent = '0';
            elTime.textContent = '0';
            elTip.textContent = '点击任意两张卡片开始配对。';
            resetPick();
            renderDeck();
        }

        showBest();
        renderDeck();
        document.getElementById('matchReset').addEventListener('click', resetGame);
    }

    /* ---------- 15. 抽取专属节气签 ---------- */
    const fortuneDraw = document.getElementById('fortuneDraw');
    if (fortuneDraw) {
        const FORTUNES = [
            { n: '立春', w: '愿你如立春，万物更新，一切都是崭新的开始。' },
            { n: '雨水', w: '愿你如春雨，润物无声，温柔滋养身边的一切。' },
            { n: '惊蛰', w: '愿你如惊蛰，蓄势待发，一经时机便一鸣惊人。' },
            { n: '春分', w: '愿你如春分，昼夜均分，生活平衡而圆满。' },
            { n: '清明', w: '愿你如清明，心怀感恩，思路清澈而明朗。' },
            { n: '谷雨', w: '愿你如谷雨，雨生百谷，收获满满的希望。' },
            { n: '立夏', w: '愿你如立夏，热情生长，拥抱灿烂的时光。' },
            { n: '小满', w: '愿你如小满，小得盈满，知足且不断进取。' },
            { n: '芒种', w: '愿你如芒种，忙有所获，播种皆有回响。' },
            { n: '夏至', w: '愿你如夏至，光芒万丈，拥有最长的精彩。' },
            { n: '小暑', w: '愿你如小暑，心静自凉，从容面对炎凉。' },
            { n: '大暑', w: '愿你如大暑，热情似火，把日子过得滚烫。' },
            { n: '立秋', w: '愿你如立秋，沉淀收获，从容走向成熟。' },
            { n: '处暑', w: '愿你如处暑，暑气渐消，迎来清爽新阶段。' },
            { n: '白露', w: '愿你如白露，清明澄澈，守住内心的纯粹。' },
            { n: '秋分', w: '愿你如秋分，不偏不倚，守住内心的平和。' },
            { n: '寒露', w: '愿你如寒露，清冽高洁，保持通透的本心。' },
            { n: '霜降', w: '愿你如霜降，历经风霜，更显坚韧风骨。' },
            { n: '立冬', w: '愿你如立冬，厚积薄发，在沉静中积蓄力量。' },
            { n: '小雪', w: '愿你如小雪，轻盈自在，给世界一份纯净。' },
            { n: '大雪', w: '愿你如大雪，银装素裹，把烦恼尽数掩埋。' },
            { n: '冬至', w: '愿你如冬至，阴极阳生，最长夜里也有暖光。' },
            { n: '小寒', w: '愿你如小寒，历经磨砺，仍能报春而不争。' },
            { n: '大寒', w: '愿你如大寒，踏过严寒，静待春暖花开。' }
        ];
        const tube = document.getElementById('fortuneTube');
        const card = document.getElementById('fortuneCard');

        fortuneDraw.addEventListener('click', function () {
            card.hidden = true;
            tube.classList.remove('drawing');
            void tube.offsetWidth; // 触发重排以重放动画
            tube.classList.add('drawing');
            window.setTimeout(function () {
                const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
                document.getElementById('fortuneTerm').textContent = f.n;
                document.getElementById('fortuneWord').textContent = f.w;
                card.hidden = false;
            }, 550);
        });
    }
});
