// A+ bonus buddy: a hidden pixel-art mascot, summoned with a double press of B.
// It reacts to the subject on the current page, then still asks for a bonus when clicked.
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNarrow = () => window.matchMedia('(max-width: 680px)').matches;

  const PAL = { H:'#15110f', h:'#2c2420', S:'#c68a5e', s:'#a8704a', N:'#a8704a', E:'#1a1a1a', B:'#15110f',
                M:'#b5655a', m:'#7a3a36', G:'#8c6a55', W:'#f4f4f4', w:'#d2d2d2', T:'#5cc8ff', P:'#2b2f3d', K:'#222' };

  function sprite(mood, frame) {
    const r = [
      "....HHHHHHHH....",
      "..HHhHHHHhHHHH..",
      ".HHHHHHHHHHHHHH.",
      ".HHHhHHHHHHhHHH.",
      ".HHSSSSSSSSSSHH.",
      "..HSSSSSSSSSSH..",
      "..SBBBSSSSBBBS..",
      ".SSSEESSSSEESSS.",
      ".SSSSSSNNSSSSSS.",
      ".SSSSSsNNsSSSSS.",
      "..SSSSSSSSSSSS..",
      "..GSSSSSSSSSSG..",
      "..GGSSMMMMSSGG..",
      "..GGGSSSSSSGGG..",
      "...GGGGGGGGGG...",
      "...WWSSSSSSWW...",
      "..WWWWWWWWWWWW..",
      ".SSWWWWWWWWWWSS.",
      ".SSWWWWWWWWWWSS.",
      ".SSWWwWWWWwWWSS.",
      "..SWWWWWWWWWWS..",
      "....PPPPPPPP....",
      frame ? ".....PPPPPP....." : "....PPP..PPP....",
      frame ? ".....KKKKKK....." : "....KKK..KKK...."
    ];
    const put = (y, x, t) => { r[y] = r[y].slice(0, x) + t + r[y].slice(x + t.length); };
    if (mood === 'happy') {
      r[12] = "..GGSMMMMMMSGG..";
      r[13] = "..GGGSmmmmSGGG..";
      for (let y = 7; y <= 9; y++) { put(y, 0, 'SS'); put(y, 14, 'SS'); }
      put(10, 0, 'WW'); put(10, 14, 'WW'); put(11, 0, 'WW'); put(11, 14, 'WW');
      for (let y = 17; y <= 20; y++) { put(y, 0, '..'); put(y, 14, '..'); }
    }
    if (mood === 'sad') {
      r[6]  = "..SSBBBSSBBBSS..";
      r[12] = "..GGSSSMMSSSGG..";
      r[13] = "..GGGSMSSMSGGG..";
      put(10, 3, 'T'); put(11, 3, 'T'); put(10, 12, 'T'); put(11, 12, 'T');
    }
    return r;
  }

  const PROJECT_SUBJECT = /web\s*tech|introduction\s*to\s*web/i;

  const FAVORITE_LINES = [
    '«{name}»؟ دي روعـــة بجد! 😍🔥',
    '«{name}» دي مادة المشروع، طبعاً بحبها 🏆',
    'أنا بحب «{name}» أوي، أحلى مادة في الكلية 💛',
    '«{name}»؟ تحفة والله، أنا فخور بالمشروع ده 😎'
  ];

  const GOOD_LINES = [
    '«{name}»؟ أنا بحب المادة دي كمان ❤️',
    '«{name}» مادة حلوة والله، ذاكرها بتركيز 💪',
    'إيه الحلاوة دي؟ «{name}» جامدة 😄',
    '«{name}»؟ مادة محترمة، متخافش منها 😌'
  ];

  const BAD_LINES = [
    '«{name}»؟ إيه المادة الزفت دي؟ اجررري 🏃‍♂️💨',
    '«{name}»؟ لأ لأ، المادة دي تتحذف من الجدول 😂',
    '«{name}»؟ مين اللي حط المادة دي؟! ده تعذيب 😭',
    '«{name}»؟ المادة دي بتاعة عذاااب، انجى بنفسك 🚨'
  ];

  const GENERIC_LINES = [
    'إنت فين؟ افتح مادة الأول عشان أقولك رأيي 😅',
    'وريني مادة من موادك وأنا أحكم عليها 😎',
    'أنا مستني أشوف مادة المشروع، افتحها 😉'
  ];

  function start() {
    const wrap = document.createElement('div');
    wrap.id = 'zb';
    wrap.innerHTML = '<div id="zb-bubble" role="status" aria-live="polite"></div>' +
      '<div id="zb-body" role="button" tabindex="0" aria-label="Bonus buddy. Click or press Enter to talk.">' +
      '<canvas id="zb-cv" width="16" height="24" aria-hidden="true"></canvas></div>';

    const confettiCanvas = document.createElement('canvas');
    confettiCanvas.id = 'zb-confetti';
    confettiCanvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(confettiCanvas);
    document.body.appendChild(wrap);

    const cv = document.getElementById('zb-cv');
    const ctx = cv.getContext('2d');
    const body = document.getElementById('zb-body');
    const bubble = document.getElementById('zb-bubble');

    function draw(mood, frame) {
      ctx.clearRect(0, 0, 16, 24);
      sprite(mood, frame).forEach(function (row, y) {
        Array.from(row).forEach(function (c, x) {
          if (c !== '.') { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
        });
      });
    }

    function pick(list) {
      if (list.length === 1) return list[0];
      let i = Math.floor(Math.random() * list.length);
      if (list[i] === lastLine) i = (i + 1) % list.length;
      lastLine = list[i];
      return list[i];
    }

    function getSubjectName() {
      const el = document.querySelector('main[data-subject]');
      let name = el ? (el.getAttribute('data-subject') || '').trim() : '';
      if (!name) {
        const names = Array.prototype.map.call(document.querySelectorAll('[data-subject-name]'), function (n) {
          return (n.getAttribute('data-subject-name') || '').trim();
        }).filter(Boolean);
        if (names.length) name = names[Math.floor(Math.random() * names.length)];
      }
      return name;
    }

    function commentFor(name) {
      if (!name) return pick(GENERIC_LINES);
      if (PROJECT_SUBJECT.test(name)) return pick(FAVORITE_LINES).replace('{name}', name);
      return pick(Math.random() < 0.5 ? GOOD_LINES : BAD_LINES).replace('{name}', name);
    }

    function positionBubble() {
      if (bubble.style.display === 'none' || !bubble.offsetWidth) return;
      const width = bubble.offsetWidth;
      const center = x + 32;
      const left = Math.max(12, Math.min(center - width / 2, window.innerWidth - width - 12));
      bubble.style.left = (left - x) + 'px';
      bubble.style.transform = 'none';
      bubble.style.setProperty('--zb-arrow', (center - left) + 'px');
    }

    function say(html) {
      bubble.innerHTML = html;
      bubble.style.display = html ? 'block' : 'none';
      if (html) positionBubble();
    }

    function setMood(m) {
      mood = m;
      body.className = m === 'happy' ? 'zb-jump' : m === 'sad' ? 'zb-sad' : '';
      draw(mood, frame);
    }

    let canWander = !reduceMotion && !isNarrow();
    const startX = () => (isNarrow() ? 12 : 100);
    let x = startX(), tx = x, dir = 1, state = 'wander', mood = 'normal';
    let frame = 0, ft = 0, wait = 0, last = 0, noCount = 0;
    let visible = false;
    let lastLine = '';
    let clearTimer = null;
    const speed = 1.4;
    const rand = () => 20 + Math.random() * Math.max(1, window.innerWidth - 100);

    function loop(t) {
      const dt = Math.min(t - last, 50);
      last = t;
      if (!visible || !canWander) { requestAnimationFrame(loop); return; }
      if (state === 'wander' || state === 'goto') {
        if (state === 'wander' && wait > 0) {
          wait -= dt;
          if (frame) { frame = 0; draw(mood, 0); }
        } else {
          const d = tx - x;
          if (Math.abs(d) < 3) {
            if (state === 'goto') { state = 'ask'; ask(); }
            else { wait = 1200 + Math.random() * 2500; tx = rand(); }
          } else {
            dir = Math.sign(d);
            x += dir * speed * dt / 16;
            ft += dt;
            if (ft > 180) { ft = 0; frame ^= 1; draw(mood, frame); }
            wrap.style.left = x + 'px';
            cv.style.transform = 'scaleX(' + dir + ')';
          }
        }
      }
      requestAnimationFrame(loop);
    }

    const retry = ["فكري تاني يا دكتورة 🥺", "طيب بالله عليكي فكري تاني...", "أنا تعبت أوي في المشروع 😢", "فرصة أخيرة... وبعدها فكري تاني برضو 😅"];

    function ask() {
      if (!visible) return;
      const first = noCount === 0;
      const msg = first ? "يا دكتورة، ممكن تديني بونص؟ 🙏" : retry[Math.min(noCount - 1, retry.length - 1)];
      say(msg + '<div id="zb-btns"><button id="zb-yes" type="button">موافقة ✅</button><button id="zb-no" type="button">لا ❌</button></div>');
      const yes = document.getElementById('zb-yes');
      const no = document.getElementById('zb-no');
      yes.style.transform = 'scale(' + Math.min(1.6, 1 + noCount * 0.18) + ')';
      no.style.transform = 'scale(' + Math.max(0.55, 1 - noCount * 0.12) + ')';
      yes.onclick = approve;
      no.onclick = reject;
    }

    function reject() {
      noCount++;
      setMood('sad');
      say("😢 ...");
      setTimeout(function () { if (visible) ask(); }, 1100);
    }

    function approve() {
      setMood('happy');
      say("ييييي! شكراً يا دكتورة 🎉🎉");
      confetti();
      setTimeout(function () {
        if (!visible) return;
        setMood('normal');
        say("");
        noCount = 0;
        state = 'wander';
        tx = rand();
        wait = 1200;
      }, 6000);
    }

    function scheduleClear(ms) {
      clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        if (visible && state === 'wander') say("");
      }, ms);
    }

    function comment() {
      if (!visible) return;
      state = 'wander';
      tx = x;
      wait = 3500;
      say(commentFor(getSubjectName()));
      scheduleClear(9000);
    }

    function summon() {
      clearTimeout(clearTimer);
      canWander = !reduceMotion && !isNarrow();
      if (!visible) {
        visible = true;
        wrap.classList.add('zb-visible');
        x = startX();
        tx = x;
        wrap.style.left = x + 'px';
        state = 'wander';
        noCount = 0;
        setMood('normal');
        say('ناديتني؟ جيت أهو 👋');
        setTimeout(function () { if (visible) comment(); }, 1100);
      } else {
        comment();
      }
    }

    function hide() {
      if (!visible) return;
      visible = false;
      wrap.classList.remove('zb-visible');
      clearTimeout(clearTimer);
      say('');
      state = 'wander';
      noCount = 0;
      setMood('normal');
    }

    function talk() {
      if (!visible || state !== 'wander') return;
      if (!canWander) { state = 'ask'; ask(); return; }
      state = 'goto';
      tx = Math.max(80, Math.min(window.innerWidth / 2 - 32, window.innerWidth - 144));
      say("استنوني رايح للدكتورة... 🚶");
    }

    body.addEventListener('click', talk);
    body.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); talk(); }
    });

    let lastB = 0;
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { hide(); return; }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (e.key.toLowerCase() !== 'b') return;
      const now = Date.now();
      if (now - lastB <= 500) {
        lastB = 0;
        summon();
      } else {
        lastB = now;
      }
    });

    const cc = confettiCanvas;
    const cx = cc.getContext('2d');
    function confetti() {
      if (reduceMotion || !cx) return;
      cc.width = window.innerWidth;
      cc.height = window.innerHeight;
      const cols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#fff'];
      const ps = Array.from({ length: 160 }, function () {
        return {
          x: Math.random() * cc.width, y: -20 - Math.random() * cc.height * 0.6,
          vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 7,
          r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
          c: cols[Math.random() * cols.length | 0], star: Math.random() < 0.2
        };
      });
      const end = performance.now() + 5000;
      (function step(t) {
        cx.clearRect(0, 0, cc.width, cc.height);
        ps.forEach(function (p) {
          p.x += p.vx; p.y += p.vy; p.r += p.vr;
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.r);
          cx.fillStyle = p.c;
          if (p.star) { cx.font = p.s * 2 + 'px serif'; cx.fillText('⭐', 0, 0); }
          else cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
          cx.restore();
        });
        if (t < end) requestAnimationFrame(step);
        else cx.clearRect(0, 0, cc.width, cc.height);
      })(performance.now());
    }

    window.addEventListener('resize', function () {
      canWander = !reduceMotion && !isNarrow();
      if (!canWander) {
        if (state === 'goto') { state = 'wander'; say(""); }
      }
      if (isNarrow()) {
        x = 12;
        tx = 12;
        wrap.style.left = '12px';
      }
      if (x > window.innerWidth - 80) {
        x = Math.max(12, window.innerWidth - 80);
        wrap.style.left = x + 'px';
      }
      positionBubble();
    });

    draw('normal', 0);
    wrap.style.left = x + 'px';
    requestAnimationFrame(function (t) { last = t; loop(t); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
