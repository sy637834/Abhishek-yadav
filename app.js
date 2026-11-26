/* =========================================================
   For Kaleshi — proposal interactions, particles & music
   ========================================================= */
(() => {
  const TOTAL = 20;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  let current = 1;
  let busy = false;
  let started = false;

  /* ---------------- Text preparation ---------------- */

  // Wrap emoji groups so each glyph can move on its own
  $$('.emoji').forEach((el) => {
    const glyphs = segment(el.textContent.trim());
    el.innerHTML = glyphs.map((g) => `<span>${g}</span>`).join('');
  });

  // Letter-by-letter script headings
  $$('.script').forEach((el) => {
    const glyphs = segment(el.textContent.trim());
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = glyphs
      .map((g, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${g}</span>`)
      .join('');
  });

  // Line-by-line shayari
  $$('.quote').forEach((el) => {
    if (!el.innerHTML.includes('<br')) return;
    const lines = el.innerHTML.split(/<br\s*\/?>/i).map((l) => l.trim()).filter(Boolean);
    el.innerHTML = lines.map((l, i) => `<span class="line" style="--i:${i}">${l}</span>`).join('');
  });

  function segment(str) {
    if (window.Intl && Intl.Segmenter) {
      return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(str)].map((s) => s.segment);
    }
    return Array.from(str);
  }

  // Stagger delays for each scene
  $$('.scene').forEach((scene) => {
    let t = 0.15;
    [...$('.content', scene).children].forEach((child) => {
      if (child.classList.contains('reveal-box')) return;
      child.style.setProperty('--d', t.toFixed(2) + 's');
      if (!child.classList.contains('script')) child.classList.add('rv');
      if (child.classList.contains('card')) {
        let j = t + 0.35;
        [...child.children].forEach((c) => {
          c.classList.add('rv');
          c.style.setProperty('--d', j.toFixed(2) + 's');
          j += 0.14;
        });
        t = j;
      } else if (child.classList.contains('script')) {
        t += Math.min(0.9, child.textContent.length * 0.045);
      } else {
        t += 0.14;
      }
    });
  });

  // Ghost chapter numerals + card corner ornaments
  $$('.scene').forEach((scene, i) => scene.setAttribute('data-n', String(i + 1).padStart(2, '0')));
  $$('.card').forEach((card) => {
    const o = document.createElement('i');
    o.className = 'orn';
    o.setAttribute('aria-hidden', 'true');
    card.appendChild(o);
  });

  /* ---------------- Navigation ---------------- */

  function show(n) {
    const page = $('#s' + n);
    page.classList.remove('active', 'leaving');
    void page.offsetWidth;
    page.classList.add('active');
    page.scrollTop = 0;

    const counter = $('#counter');
    counter.textContent = String(n).padStart(2, '0') + ' / ' + TOTAL;
    counter.classList.remove('tick');
    void counter.offsetWidth;
    counter.classList.add('tick');
    $('#progress').style.width = (n / TOTAL) * 100 + '%';

    if (n === 20) { fireworks(); setTimeout(() => balloons(16), 900); }
    if (n === 16) { sparkleBurst(innerWidth / 2, innerHeight / 2, 70); emojiBurst(innerWidth / 2, innerHeight / 2, ['💍', '💖', '✨', '🌹'], 20); }
    if (n === 2) { setTimeout(() => sideCannons(), 600); setTimeout(() => balloons(12), 300); }
  }

  function go(n) {
    if (n < 1 || n > TOTAL || n === current || busy || !started) return;
    busy = true;
    const old = $('#s' + current);
    old.classList.add('leaving');
    const wipe = $('#wipe');
    wipe.classList.remove('go');
    void wipe.offsetWidth;
    wipe.classList.add('go');
    chime(n > current ? 1 : 0);
    sparkleBurst(innerWidth / 2, innerHeight / 2, 26);
    shockwave(innerWidth / 2, innerHeight / 2, Math.max(innerWidth, innerHeight) * .7, '#ffe1a6');

    setTimeout(() => {
      old.classList.remove('active', 'leaving');
      current = n;
      show(n);
      busy = false;
    }, reduced ? 50 : 560);
  }

  function replay() {
    // reset interactive scenes
    $('#giftText').classList.remove('show');
    $('#letterText').classList.remove('show');
    $$('.gift-wrap').forEach((w) => w.classList.remove('lit'));
    const g = $('.gift:not(.envelope)');
    if (g) { g.textContent = '🎁'; g.classList.remove('opened'); }
    const e = $('.gift.envelope');
    if (e) { e.textContent = '💌'; e.classList.remove('opened'); }
    const cakeWrap = $('.cake-wrap');
    if (cakeWrap) cakeWrap.classList.remove('out');
    const wish = $('#wish');
    if (wish) {
      wish.textContent = 'Your special wish is waiting! 💗';
      wish.classList.remove('swap');
    }
    meterRan = false;
    const meterFill = $('#meterFill');
    if (meterFill) meterFill.style.width = '0%';
    const meterVal = $('#meterVal');
    if (meterVal) meterVal.textContent = '0%';
    const meterRes = $('#meterResult');
    if (meterRes) meterRes.classList.remove('show');
    const meterBtn = $('#meterBtn');
    if (meterBtn) meterBtn.disabled = false;
    const noBtn = $('#runawayNo');
    if (noBtn) { noBtn.style.display = ''; noBtn.style.transform = 'none'; }
    const yesBtn = $('.proposal-yes-btn');
    if (yesBtn) { yesBtn.textContent = 'YES! A Million Times YES! 💍❤️'; yesBtn.style.pointerEvents = ''; }
    const fb = $('#proposalFeedback');
    if (fb) fb.textContent = '';
    const heartEl = $('#beatingHeart');
    if (heartEl) heartEl.classList.remove('fast');
    const bpmText = $('#bpmText');
    if (bpmText) bpmText.textContent = 'Tap To Sync Pulse';
    const msg = $('#heartSyncMsg');
    if (msg) {
      msg.textContent = '"Whenever you are near, my heart races like this..."';
      msg.style.color = '';
    }
    heartTaps = 0;
    noDodges = 0;
    $$('.reason-pill').forEach((p) => p.classList.remove('active'));
    stopFireworks();
    go(1);
  }

  addEventListener('keydown', (e) => {
    if (!started) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(current + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(current - 1);
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  let tx = 0, ty = 0;
  addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------------- Intro ---------------- */

  $('#startBtn').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 90);
    startMusic();
    $('#intro').classList.add('out');
    document.body.classList.add('started');
    setTimeout(() => {
      started = true;
      show(1);
      $('#navHint').classList.add('show');
      setTimeout(() => $('#navHint').classList.remove('show'), 6000);
    }, 650);
    setTimeout(() => $('#intro').remove(), 1800);
  });

  /* ---------------- Interactive moments ---------------- */

  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  function openGift() {
    const g = $('.gift:not(.envelope)') || $('#s12 .gift');
    g.textContent = '💝';
    g.classList.remove('opened');
    void g.offsetWidth;
    g.classList.add('opened');
    g.closest('.gift-wrap').classList.add('lit');
    const box = $('#giftText');
    if (!box.classList.contains('show')) {
      box.classList.add('show');
      setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
    }
    const [x, y] = centerOf(g);
    burst(x, y, 140);
    emojiBurst(x, y, ['💖', '✨', '💍', '💝', '🌸'], 22);
    confetti();
    pop();
  }

  function openLetter() {
    const e = $('.gift.envelope') || $('#s9 .gift') || $('#s16 .gift');
    e.textContent = '💖';
    e.classList.remove('opened');
    void e.offsetWidth;
    e.classList.add('opened');
    e.closest('.gift-wrap').classList.add('lit');
    const box = $('#letterText');
    if (!box.classList.contains('show')) {
      box.classList.add('show');
      setTimeout(() => box.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
    }
    const [x, y] = centerOf(e);
    emojiBurst(x, y, ['🌸', '🌷', '💗', '🌹', '✨', '💍'], 30);
    sparkleBurst(x, y, 60);
    pop();
  }

  function blow() {
    const wrap = $('.cake-wrap');
    if (wrap.classList.contains('out')) {
      const [x, y] = centerOf($('#cake'));
      burst(x, y, 80);
      return;
    }
    wrap.classList.add('out');
    whoosh();
    const wish = $('#wish');
    setTimeout(() => {
      wish.textContent = 'Kaleshi said YES! May our love shine forever! 💍❤️';
      wish.classList.add('swap');
      const [x, y] = centerOf($('#cake'));
      burst(x, y, 160);
      emojiBurst(x, y, ['✨', '💍', '💖', '⭐', '🌹'], 24);
      confetti();
      pop();
    }, 450);
  }

  /* ---------------- Proposal Interactive Features ---------------- */

  let meterRan = false;
  function runLoveMeter() {
    if (meterRan) return;
    meterRan = true;
    const fill = $('#meterFill');
    const val = $('#meterVal');
    const res = $('#meterResult');
    const btn = $('#meterBtn');
    if (btn) btn.disabled = true;

    if (ac && musicOn) {
      ['C5', 'E5', 'G5', 'B5', 'C6', 'E6', 'G6'].forEach((n, i) => {
        setTimeout(() => bell(null, hz(n), ac.currentTime, 1.2, 0.7), i * 110);
      });
    }

    let progress = 0;
    const target = 1000;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 45) + 30;
      if (progress >= target) {
        progress = target;
        clearInterval(interval);
        val.textContent = '1000% 🔥';
        fill.style.width = '100%';
        res.classList.add('show');
        const [x, y] = centerOf(val);
        burst(x, y, 90);
        emojiBurst(x, y, ['💖', '🔥', '✨', '💍', '🌸'], 18);
        pop();
      } else {
        val.textContent = progress + '%';
        fill.style.width = Math.min(100, (progress / target) * 100) + '%';
      }
    }, 45);
  }

  function popReason(el) {
    el.classList.toggle('active');
    const [x, y] = centerOf(el);
    sparkleBurst(x, y, 20);
    emojiBurst(x, y, ['✨', '💖', '🌸', '🌹'], 6, 16, 24, 6);
    tinkle();
  }

  let heartTaps = 0;
  function touchHeart() {
    heartTaps++;
    const heartEl = $('#beatingHeart');
    const bpmText = $('#bpmText');
    const msg = $('#heartSyncMsg');
    heartEl.classList.add('fast');

    if (ac && musicOn) {
      const t = ac.currentTime;
      kick(null, t, 1.4);
      setTimeout(() => kick(null, ac.currentTime, 0.9), 160);
    }
    const [x, y] = centerOf(heartEl);
    shockwave(x, y, 100, '#ff4d9a');
    sparkleBurst(x, y, 20);

    const bpms = [120, 136, 143, 160, '143 (I Love You)'];
    const curBpm = bpms[Math.min(heartTaps - 1, bpms.length - 1)];
    bpmText.textContent = `Pulse: ${curBpm} BPM 💓`;
    if (heartTaps >= 2) {
      msg.textContent = '"See? Every single beat whispers your name, Kaleshi. Now, take my hand..."';
      msg.style.color = '#ffe1a6';
    }
  }

  let noDodges = 0;
  const noQuotes = [
    'Arey aise kaise No? 😂',
    'Option disabled for Kaleshi! 😜',
    'Error 404: No not found! 💖',
    'Nakhre kam karo! Say YES! 🤭',
    'Pakdi gayi! Only YES works! 💍',
    'You are stuck with me forever! ❤️'
  ];

  function dodgeNo() {
    noDodges++;
    const btn = $('#runawayNo');
    const fb = $('#proposalFeedback');
    if (!btn) return;

    // random displacement within card
    const rx = (Math.random() - 0.5) * 160;
    const ry = (Math.random() - 0.5) * 80;
    btn.style.transform = `translate(${rx}px, ${ry}px)`;

    fb.textContent = pick(noQuotes);
    fb.classList.remove('pop');
    void fb.offsetWidth;
    fb.classList.add('pop');

    if (ac && musicOn) {
      bell(null, hz('G6'), ac.currentTime, 0.5, 0.4);
    }
    const [x, y] = centerOf(btn);
    emojiBurst(x, y, ['🙈', '💨', '😜', '✨'], 5, 14, 20, 4);
  }

  function sayYes() {
    const fb = $('#proposalFeedback');
    const noBtn = $('#runawayNo');
    const yesBtn = $('.proposal-yes-btn');
    if (noBtn) noBtn.style.display = 'none';
    if (yesBtn) {
      yesBtn.textContent = 'SHE SAID YES! 💍💖';
      yesBtn.style.pointerEvents = 'none';
    }
    fb.textContent = 'Best decision ever, Kaleshi! Forever & Always! ❤️🎉';
    fb.style.color = '#ffe1a6';

    const [x, y] = centerOf(yesBtn || document.body);
    burst(x, y, 160);
    emojiBurst(x, y, ['💍', '💖', '🌹', '✨', '💐', '🎉'], 40);
    confetti();
    fireworks();
    setTimeout(() => balloons(20), 800);

    if (ac && musicOn) {
      // wedding fanfare bells
      ['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => {
        setTimeout(() => bell(null, hz(n), ac.currentTime, 2.5, 1.0), i * 130);
      });
    }
  }

  /* ---------------- Card tilt + ripple ---------------- */

  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (finePointer && !reduced) {
    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((px - 0.5) * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const s = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 700);
  });

  // tap anywhere for a little magic
  document.addEventListener('pointerdown', (e) => {
    if (!started || e.target.closest('.btn,button,[role=button]')) return;
    sparkleBurst(e.clientX, e.clientY, 16);
    emojiBurst(e.clientX, e.clientY, ['💗', '✨', '💖'], 3, 14, 22, 5);
    shockwave(e.clientX, e.clientY, 60, '#ff9cc6');
    tinkle();
  });

  /* ---------------- Cursor glow + trail ---------------- */

  const cursor = $('#cursor');
  const ringEl = $('#ring');
  let rx = -999, ry = -999, seen = false;
  addEventListener('pointerover', (e) => {
    ringEl.classList.toggle('hover', !!e.target.closest('.btn,button,[role=button],.card'));
  });
  addEventListener('pointerdown', () => ringEl.classList.add('down'));
  addEventListener('pointerup', () => ringEl.classList.remove('down'));
  let mx = innerWidth / 2, my = innerHeight / 2, lastTrail = 0;
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; rx = mx; ry = my; }
    cursor.style.transform = `translate3d(${mx}px,${my}px,0)`;
    const now = performance.now();
    if (!reduced && now - lastTrail > 28) {
      lastTrail = now;
      fxParts.push({
        type: 'spark', x: mx, y: my, vx: rand(-.6, .6), vy: rand(-.4, .8), g: .02, drag: .96,
        life: 1, decay: rand(.02, .035), size: rand(1.2, 2.6), color: pick(['#ffd6ea', '#ffe1a6', '#ff9cc6', '#ffffff']),
      });
    }
  }, { passive: true });

  /* ---------------- Floating hearts (DOM) ---------------- */

  const heartsBox = $('#hearts');
  function heart() {
    if (document.hidden || reduced) return;
    const h = document.createElement('div');
    h.className = 'heart';
    const dur = rand(7, 13);
    h.innerHTML = `<span style="animation-duration:${rand(1.6, 3).toFixed(2)}s">${pick(['❤️', '💕', '💗', '🌸', '✨', '💖', '💍', '🌹', '💌'])}</span>`;
    h.style.left = rand(0, 100) + 'vw';
    h.style.fontSize = rand(12, 30) + 'px';
    h.style.animationDuration = dur + 's';
    h.style.opacity = rand(.5, 1);
    heartsBox.appendChild(h);
    setTimeout(() => h.remove(), dur * 1000);
  }
  setInterval(heart, 650);

  /* ---------------- Canvas setup ---------------- */

  const bg = $('#bgfx'), bctx = bg.getContext('2d');
  const fx = $('#fx'), fctx = fx.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    for (const c of [bg, fx]) {
      c.width = W * DPR; c.height = H * DPR;
      c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    makeStars();
  }

  // pre-rendered glow sprite
  function sprite(color, size = 64) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(.25, color + 'aa');
    g.addColorStop(1, color + '00');
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    return c;
  }
  const glowCache = {};
  const glow = (c) => glowCache[c] || (glowCache[c] = sprite(c));

  /* ---------------- Background: stars, bokeh, shooting stars ---------------- */

  let stars = [], bokeh = [], shooters = [], petals = [];
  const petalCache = {};
  function petalSprite(c) {
    if (petalCache[c]) return petalCache[c];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 40;
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(20, 2, 20, 38);
    g.addColorStop(0, '#fff4f8');
    g.addColorStop(.35, c);
    g.addColorStop(1, c + '88');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(20, 2);
    x.bezierCurveTo(36, 9, 33, 30, 20, 38);
    x.bezierCurveTo(7, 30, 4, 9, 20, 2);
    x.fill();
    x.strokeStyle = '#ffffff44'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(20, 6); x.quadraticCurveTo(22, 20, 20, 34); x.stroke();
    return (petalCache[c] = cv);
  }
  function newPetal(init) {
    return {
      x: rand(0, W), y: init ? rand(-H, H) : rand(-80, -20), s: rand(7, 14),
      vx: rand(-.35, .35), vy: rand(.35, .95), rot: rand(0, 6.28), vr: rand(-.02, .02),
      flip: rand(0, 6.28), vf: rand(.015, .045), ph: rand(0, 6.28), a: rand(.35, .8),
      c: pick(['#ff8fbf', '#ffb3d1', '#ff6fa5', '#ffd1e3', '#ffcf9e']),
    };
  }
  function makeStars() {
    const n = Math.min(260, Math.round((W * H) / 5500));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() < .08 ? rand(1.2, 2) : rand(.3, 1.1),
      z: rand(.2, 1), tw: rand(.5, 2.2), ph: rand(0, 6.28),
    }));
    bokeh = Array.from({ length: 14 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: rand(40, 140),
      vx: rand(-.15, .15), vy: rand(-.25, -.05), c: pick(['#ff4d9a', '#ffcf7a', '#c77dff', '#ff8fbf']),
      a: rand(.05, .14), ph: rand(0, 6.28),
    }));
    petals = reduced ? [] : Array.from({ length: W < 600 ? 10 : 18 }, () => newPetal(true));
  }

  let px = 0, py = 0, lvl = 0;
  const auroraEl = $('#aurora');
  function drawBg(t) {
    lvl += (audioLevel() - lvl) * .12;
    auroraEl.style.setProperty('--lvl', lvl.toFixed(3));
    bctx.clearRect(0, 0, W, H);
    px += ((mx / W - .5) * 30 - px) * .04;
    py += ((my / H - .5) * 30 - py) * .04;

    bctx.globalCompositeOperation = 'lighter';
    for (const b of bokeh) {
      b.x += b.vx; b.y += b.vy;
      if (b.y < -b.r) { b.y = H + b.r; b.x = Math.random() * W; }
      if (b.x < -b.r) b.x = W + b.r; if (b.x > W + b.r) b.x = -b.r;
      bctx.globalAlpha = Math.min(1, b.a * (0.7 + 0.3 * Math.sin(t / 1800 + b.ph)) * (1 + lvl * 1.4));
      const s = b.r * 2;
      bctx.drawImage(glow(b.c), b.x - b.r - px * .5, b.y - b.r - py * .5, s, s);
    }

    for (const s of stars) {
      const a = .35 + .65 * Math.abs(Math.sin(t / 1000 * s.tw + s.ph));
      const x = s.x - px * s.z, y = s.y - py * s.z;
      bctx.globalAlpha = a;
      if (s.r > 1.1) {
        bctx.drawImage(glow('#ffe9f3'), x - s.r * 5, y - s.r * 5, s.r * 10, s.r * 10);
      }
      bctx.fillStyle = '#fff';
      bctx.beginPath();
      bctx.arc(x, y, s.r, 0, 6.283);
      bctx.fill();
    }

    // constellation threads around the cursor (desktop)
    if (finePointer && !reduced && seen) {
      bctx.strokeStyle = '#ffd6ea'; bctx.lineWidth = .6;
      for (const s of stars) {
        const x = s.x - px * s.z, y = s.y - py * s.z;
        const d = Math.hypot(x - rx, y - ry);
        if (d < 140) {
          bctx.globalAlpha = (1 - d / 140) * .35;
          bctx.beginPath(); bctx.moveTo(rx, ry); bctx.lineTo(x, y); bctx.stroke();
        }
      }
    }

    if (!reduced && Math.random() < .006 && shooters.length < 2) {
      shooters.push({ x: rand(W * .2, W), y: rand(0, H * .4), vx: -rand(7, 11), vy: rand(2.5, 4.5), life: 1 });
    }
    for (let i = shooters.length - 1; i >= 0; i--) {
      const s = shooters[i];
      s.x += s.vx; s.y += s.vy; s.life -= .012;
      const g = bctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
      g.addColorStop(0, '#ffffffee'); g.addColorStop(1, '#ff9cc600');
      bctx.globalAlpha = Math.max(0, s.life);
      bctx.strokeStyle = g; bctx.lineWidth = 2; bctx.lineCap = 'round';
      bctx.beginPath(); bctx.moveTo(s.x, s.y); bctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); bctx.stroke();
      bctx.drawImage(glow('#ffffff'), s.x - 8, s.y - 8, 16, 16);
      if (s.life <= 0 || s.x < -200 || s.y > H + 200) shooters.splice(i, 1);
    }
    // drifting rose petals
    bctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.x += p.vx + Math.sin(t / 1600 + p.ph) * .45; p.y += p.vy;
      p.rot += p.vr; p.flip += p.vf;
      if (p.y > H + 40 || p.x < -60 || p.x > W + 60) { petals[i] = newPetal(false); continue; }
      bctx.save();
      bctx.translate(p.x - px * .9, p.y - py * .9);
      bctx.rotate(p.rot);
      bctx.scale(1, Math.cos(p.flip));
      bctx.globalAlpha = p.a;
      bctx.drawImage(petalSprite(p.c), -p.s, -p.s, p.s * 2, p.s * 2);
      bctx.restore();
    }
    bctx.globalAlpha = 1;
  }

  /* ---------------- FX: confetti, sparks, fireworks ---------------- */

  const fxParts = [];
  const rockets = [];
  const PALETTE = ['#ff3d8b', '#ff9cc6', '#ffe1a6', '#ffd277', '#c77dff', '#ffffff', '#7ee8fa'];

  function burst(x, y, n = 120) {
    if (reduced) n = Math.min(n, 20);
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(3, 13);
      fxParts.push({
        type: Math.random() < .7 ? 'confetti' : 'spark',
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(2, 5),
        g: .22, drag: .965, life: 1, decay: rand(.005, .011),
        w: rand(6, 11), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-.3, .3), flip: rand(0, 6.28), vf: rand(.08, .2),
        size: rand(1.5, 3.5), color: pick(PALETTE),
      });
    }
  }

  function sparkleBurst(x, y, n = 40) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(1, 6);
      fxParts.push({
        type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: .03, drag: .94,
        life: 1, decay: rand(.015, .03), size: rand(1.5, 3), color: pick(['#ffd6ea', '#ffe1a6', '#ffffff', '#ff9cc6']),
      });
    }
  }

  function emojiBurst(x, y, set, n = 20, smin = 18, smax = 34, spMax = 11) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0), sp = rand(spMax * .36, spMax);
      fxParts.push({
        type: 'emoji', ch: pick(set), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3,
        g: .2, drag: .975, life: 1, decay: rand(.006, .012), rot: rand(-.5, .5), vr: rand(-.08, .08), size: rand(smin, smax),
      });
    }
  }

  function rain(n = 120) {
    for (let i = 0; i < n; i++) {
      fxParts.push({
        type: Math.random() < .85 ? 'confetti' : 'emoji', ch: pick(['🎉', '🎊', '💖', '✨', '🌸']),
        x: rand(0, W), y: rand(-H * .6, -20), vx: rand(-1.5, 1.5), vy: rand(1, 4),
        g: .06, drag: .99, life: 1, decay: .0035, sway: rand(.5, 2), ph: rand(0, 6.28),
        w: rand(7, 12), h: rand(4, 7), rot: rand(0, 6.28), vr: rand(-.15, .15), flip: rand(0, 6.28), vf: rand(.05, .15),
        size: rand(18, 28), color: pick(PALETTE),
      });
    }
  }

  function sideCannons() {
    for (const side of [0, 1]) {
      for (let i = 0; i < 70; i++) {
        const a = side ? rand(-2.4, -1.9) : rand(-1.25, -.75), sp = rand(10, 19);
        fxParts.push({
          type: 'confetti', x: side ? W + 10 : -10, y: H * .85,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: .25, drag: .975, life: 1, decay: rand(.004, .008),
          w: rand(7, 12), h: rand(4, 7), rot: rand(0, 6.28), vr: rand(-.3, .3), flip: rand(0, 6.28), vf: rand(.1, .25),
          color: pick(PALETTE),
        });
      }
    }
  }

  function shockwave(x, y, max = 200, color = '#ffe1a6') {
    if (reduced) return;
    fxParts.push({ type: 'ring', x, y, r: 4, max, life: 1, decay: .03, g: 0, drag: 1, vx: 0, vy: 0, color });
  }

  function balloons(n = 12) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      fxParts.push({
        type: 'balloon', x: rand(W * .05, W * .95), y: H + rand(30, 260), vx: 0, vy: -rand(1.4, 2.6),
        g: -.012, drag: .99, life: 1, decay: rand(.0011, .0016), sway: rand(.4, 1), ph: rand(0, 6.28),
        size: rand(16, 28), color: pick(['#ff3d8b', '#ff9cc6', '#ffd277', '#c77dff', '#ff6fae', '#ffe1a6']),
      });
    }
  }

  function confetti() {
    rain(reduced ? 20 : 140);
    if (!reduced) sideCannons();
  }

  function launch() {
    const x = rand(W * .15, W * .85);
    rockets.push({ x, y: H + 10, vx: rand(-1.2, 1.2), vy: -rand(H / 70, H / 52), trail: [], color: pick(PALETTE) });
    boom(true);
  }

  function explode(r) {
    const roll = Math.random();
    const shape = roll < .22 ? 'heart' : roll < .45 ? 'ring' : roll < .62 ? 'willow' : 'peony';
    const n = shape === 'heart' ? 110 : 90;
    const c2 = pick(PALETTE);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-.05, .05);
      let vx, vy;
      if (shape === 'heart') {
        const k = .42;
        vx = 16 * Math.pow(Math.sin(a), 3) * k;
        vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k;
      } else {
        const sp = shape === 'ring' ? 6.5 : shape === 'willow' ? rand(2, 6) : rand(1.5, 8);
        vx = Math.cos(a) * sp; vy = Math.sin(a) * sp;
      }
      const willow = shape === 'willow';
      fxParts.push({
        type: 'firework', x: r.x, y: r.y, px: r.x, py: r.y, vx, vy,
        g: willow ? .045 : .07, drag: willow ? .975 : .965, life: 1,
        decay: willow ? rand(.005, .008) : rand(.009, .016), size: rand(1.4, 2.4),
        color: shape === 'heart' ? (i % 4 ? '#ff5c9d' : '#ffd6ea') : willow ? (i % 2 ? '#ffd277' : '#ffe1a6') : (i % 3 ? r.color : c2),
        crackle: willow || Math.random() < .25,
      });
    }
    shockwave(r.x, r.y, 120, r.color);
    fxParts.push({ type: 'flash', x: r.x, y: r.y, life: 1, decay: .06, size: 140, color: r.color });
    boom(false);
  }

  let fwTimer = null;
  function fireworks() {
    stopFireworks();
    if (reduced) { rain(40); return; }
    confetti();
    let count = 0;
    fwTimer = setInterval(() => {
      if (current !== 20) return stopFireworks();
      launch();
      if (Math.random() < .5) setTimeout(launch, 180);
      if (++count % 6 === 0) rain(60);
      if (count > 40) stopFireworks();
    }, 700);
  }
  function stopFireworks() { clearInterval(fwTimer); fwTimer = null; }

  function drawFx() {
    fctx.clearRect(0, 0, W, H);

    // rockets
    fctx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push([r.x, r.y]); if (r.trail.length > 12) r.trail.shift();
      r.x += r.vx; r.y += r.vy; r.vy += .14;
      fctx.strokeStyle = r.color; fctx.lineWidth = 2; fctx.globalAlpha = .8;
      fctx.beginPath(); fctx.moveTo(r.trail[0][0], r.trail[0][1]);
      for (const p of r.trail) fctx.lineTo(p[0], p[1]);
      fctx.stroke();
      fctx.globalAlpha = 1;
      fctx.drawImage(glow(r.color), r.x - 10, r.y - 10, 20, 20);
      if (r.vy >= -1) { explode(r); rockets.splice(i, 1); }
    }

    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i];
      p.life -= p.decay;
      if (p.life <= 0 || (p.y > H + 60 && p.type !== 'balloon') || p.y < -220) { fxParts.splice(i, 1); continue; }
      if (p.type !== 'flash') {
        p.px = p.x; p.py = p.y;
        p.vx *= p.drag; p.vy *= p.drag; p.vy += p.g;
        if (p.sway) p.vx += Math.sin(performance.now() / 400 + p.ph) * .05 * p.sway;
        p.x += p.vx; p.y += p.vy;
      }
      const a = Math.min(1, p.life * 1.6);

      if (p.type === 'confetti') {
        fctx.globalCompositeOperation = 'source-over';
        p.rot += p.vr; p.flip += p.vf;
        fctx.save();
        fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(1, Math.cos(p.flip));
        fctx.globalAlpha = a; fctx.fillStyle = p.color;
        fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        fctx.restore();
      } else if (p.type === 'emoji') {
        fctx.globalCompositeOperation = 'source-over';
        p.rot += p.vr;
        fctx.save();
        fctx.translate(p.x, p.y); fctx.rotate(p.rot);
        fctx.globalAlpha = a; fctx.font = `${p.size}px serif`; fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
        fctx.fillText(p.ch, 0, 0);
        fctx.restore();
      } else if (p.type === 'ring') {
        fctx.globalCompositeOperation = 'lighter';
        p.r += (p.max - p.r) * .12;
        fctx.globalAlpha = p.life * .5;
        fctx.strokeStyle = p.color; fctx.lineWidth = 1.5 + p.life * 2;
        fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 6.283); fctx.stroke();
      } else if (p.type === 'balloon') {
        fctx.globalCompositeOperation = 'source-over';
        const r = p.size, wob = Math.sin(performance.now() / 500 + p.ph);
        fctx.globalAlpha = a * .9;
        fctx.strokeStyle = '#ffffff66'; fctx.lineWidth = 1;
        fctx.beginPath(); fctx.moveTo(p.x, p.y + r * 1.15);
        fctx.quadraticCurveTo(p.x + wob * 9, p.y + r * 2.2, p.x - wob * 4, p.y + r * 3.4); fctx.stroke();
        const g = fctx.createRadialGradient(p.x - r * .35, p.y - r * .45, r * .08, p.x, p.y, r * 1.25);
        g.addColorStop(0, '#ffffffdd'); g.addColorStop(.28, p.color); g.addColorStop(1, p.color + '99');
        fctx.fillStyle = g;
        fctx.beginPath(); fctx.ellipse(p.x, p.y, r * .86, r * 1.06, wob * .08, 0, 6.283); fctx.fill();
        fctx.fillStyle = p.color;
        fctx.beginPath(); fctx.moveTo(p.x, p.y + r * 1.02); fctx.lineTo(p.x - 4, p.y + r * 1.22); fctx.lineTo(p.x + 4, p.y + r * 1.22); fctx.fill();
      } else if (p.type === 'flash') {
        fctx.globalCompositeOperation = 'lighter';
        fctx.globalAlpha = p.life * .6;
        const s = p.size * (1.4 - p.life * .4);
        fctx.drawImage(glow(p.color), p.x - s, p.y - s, s * 2, s * 2);
      } else {
        fctx.globalCompositeOperation = 'lighter';
        const flick = p.crackle && p.life < .5 ? (Math.random() < .5 ? 0 : 1) : 1;
        fctx.globalAlpha = a * flick;
        if (p.type === 'firework') {
          fctx.strokeStyle = p.color; fctx.lineWidth = p.size; fctx.lineCap = 'round';
          fctx.beginPath(); fctx.moveTo(p.px - p.vx * 2, p.py - p.vy * 2); fctx.lineTo(p.x, p.y); fctx.stroke();
        }
        const s = p.size * 6;
        fctx.drawImage(glow(p.color), p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    fctx.globalAlpha = 1;
    fctx.globalCompositeOperation = 'source-over';
  }

  function loop(t) {
    if (finePointer && seen) {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      ringEl.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    }
    drawBg(t);
    drawFx();
    requestAnimationFrame(loop);
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);

  /* ---------------- Music (Web Audio, synthesized arrangement) ----------------
     A 3/4 waltz arrangement: warm pad, plucked arpeggios, electric-piano melody,
     music-box bells, soft bass and brushed percussion, through a generated
     reverb and a dotted-eighth echo. Sections loop:
     intro -> Happy Birthday -> original theme -> Happy Birthday (full).        */

  let ac = null, master = null, sfx = null, verb = null, echoIn = null, analyser = null, levelBuf = null, noiseBuf = null;
  let musicOn = false, songTimer = null, S = null, queue = [], queueEnd = 0, secIdx = 0;
  const BEAT = 0.62;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hzCache = {};
  function hz(n) {
    if (hzCache[n]) return hzCache[n];
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    const midi = 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return (hzCache[n] = 440 * Math.pow(2, (midi - 69) / 12));
  }

  const CH = {
    Cmaj9: { pad: ['E3', 'G3', 'B3', 'D4'], bass: 'C2', arp: ['C4', 'G4', 'B4', 'D5', 'E5', 'G5'] },
    Am7: { pad: ['E3', 'G3', 'C4', 'E4'], bass: 'A1', arp: ['A3', 'E4', 'G4', 'C5', 'E5', 'G5'] },
    Fmaj7: { pad: ['F3', 'A3', 'C4', 'E4'], bass: 'F1', arp: ['F3', 'C4', 'E4', 'A4', 'C5', 'E5'] },
    G6: { pad: ['D3', 'G3', 'B3', 'E4'], bass: 'G1', arp: ['G3', 'D4', 'E4', 'B4', 'D5', 'E5'] },
    C: { pad: ['E3', 'G3', 'C4', 'E4'], bass: 'C2', arp: ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'] },
    G7: { pad: ['D3', 'F3', 'G3', 'B3'], bass: 'G1', arp: ['G3', 'B3', 'D4', 'F4', 'G4', 'B4'] },
    C7: { pad: ['E3', 'Bb3', 'C4', 'E4'], bass: 'C2', arp: ['C4', 'E4', 'G4', 'Bb4', 'C5', 'E5'] },
    F: { pad: ['F3', 'A3', 'C4', 'F4'], bass: 'F1', arp: ['F3', 'A3', 'C4', 'F4', 'A4', 'C5'] },
    Dm7: { pad: ['F3', 'A3', 'C4', 'D4'], bass: 'D2', arp: ['D4', 'F4', 'A4', 'C5', 'D5', 'F5'] },
    G: { pad: ['D3', 'G3', 'B3', 'D4'], bass: 'G1', arp: ['G3', 'B3', 'D4', 'G4', 'B4', 'D5'] },
  };
  // [startBeat, beats, chord]
  const INTRO_CH = [[0, 3, 'Cmaj9'], [3, 3, 'Am7'], [6, 3, 'Fmaj7'], [9, 3, 'G6']];
  const HB_CH = [[0, 3, 'C'], [3, 3, 'C'], [6, 3, 'G7'], [9, 3, 'G7'], [12, 3, 'C'], [15, 3, 'C7'], [18, 3, 'F'], [21, 2, 'C'], [23, 1, 'G7'], [24, 3, 'C']];
  const THEME_CH = [[0, 3, 'Am7'], [3, 3, 'Fmaj7'], [6, 3, 'C'], [9, 3, 'G'], [12, 3, 'Am7'], [15, 3, 'Fmaj7'], [18, 3, 'Dm7'], [21, 3, 'G']];
  // Romantic proposal waltz theme in 3/4
  const HB_MEL = [
    ['E5', 2], ['G5', 1], ['B4', 2], ['G4', 1],
    ['D5', 2], ['C5', 1], ['B4', 2], ['A4', 1],
    ['G4', 3], ['A4', 1], ['B4', 1], ['C5', 1],
    ['C5', 1.5], ['D5', .5], ['E5', 1],
    ['D5', 1.5], ['C5', .5], ['B4', 1],
    ['C5', 3],
  ];
  // an original lyrical theme
  const THEME_MEL = [
    ['E5', 1.5], ['D5', .5], ['C5', 1], ['A4', 2], ['C5', 1], ['G5', 1.5], ['E5', .5], ['D5', 1], ['D5', 3],
    ['E5', 1], ['A5', 1], ['G5', 1], ['F5', 1.5], ['E5', .5], ['C5', 1], ['D5', 1], ['F5', 1], ['E5', 1], ['D5', 2], ['B4', 1],
  ];

  const ARRANGE = [
    (t) => section(t, INTRO_CH, { pad: .7, arp: .55, bass: .6, sparkle: .6 }),
    (t) => section(t, HB_CH, { pad: .8, arp: .3, bass: 1, drums: .8, mel: HB_MEL, melStart: 2, keys: 1 }),
    (t) => section(t, THEME_CH, { pad: 1, arp: .6, bass: 1, drums: 1, mel: THEME_MEL, keys: .85, bell: .55 }),
    (t) => section(t, HB_CH, { pad: 1, arp: .45, bass: 1, drums: 1, mel: HB_MEL, melStart: 2, keys: .8, bell: 1, sparkle: .7, run: true }),
  ];

  function impulse(sec, decay) {
    const len = (ac.sampleRate * sec) | 0;
    const b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  function initAudio() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0;
    const shelf = ac.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 7000; shelf.gain.value = -5;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    analyser = ac.createAnalyser(); analyser.fftSize = 512;
    levelBuf = new Uint8Array(analyser.fftSize);
    master.connect(shelf); shelf.connect(comp); comp.connect(analyser); analyser.connect(ac.destination);

    // lush reverb
    verb = ac.createConvolver(); verb.buffer = impulse(3.4, 2.8);
    const vLp = ac.createBiquadFilter(); vLp.type = 'lowpass'; vLp.frequency.value = 5200;
    const vOut = ac.createGain(); vOut.gain.value = .6;
    verb.connect(vLp); vLp.connect(vOut); vOut.connect(master);

    // dotted-eighth echo
    echoIn = ac.createGain();
    const dl = ac.createDelay(2); dl.delayTime.value = BEAT * .75;
    const fb = ac.createGain(); fb.gain.value = .34;
    const dLp = ac.createBiquadFilter(); dLp.type = 'lowpass'; dLp.frequency.value = 2600;
    const dOut = ac.createGain(); dOut.gain.value = .45;
    echoIn.connect(dl); dl.connect(dLp); dLp.connect(fb); fb.connect(dl);
    dLp.connect(dOut); dOut.connect(master); dOut.connect(verb);

    // UI sound bus
    sfx = { dry: ac.createGain(), wet: ac.createGain(), echo: ac.createGain() };
    sfx.dry.connect(master); sfx.wet.connect(verb); sfx.echo.connect(echoIn);

    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  function audioLevel() {
    if (!analyser || !musicOn) return 0;
    analyser.getByteTimeDomainData(levelBuf);
    let sum = 0;
    for (let i = 0; i < levelBuf.length; i += 4) { const v = (levelBuf[i] - 128) / 128; sum += v * v; }
    return Math.min(1, Math.sqrt(sum / (levelBuf.length / 4)) * 3.2);
  }

  function makeSession() {
    const s = { dry: ac.createGain(), wet: ac.createGain(), echo: ac.createGain() };
    s.dry.connect(master); s.wet.connect(verb); s.echo.connect(echoIn);
    return s;
  }

  const osc = (type, f) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; return o; };
  const amp = (v) => { const g = ac.createGain(); g.gain.value = v; return g; };

  function route(bus, node, wet = .3, dly = 0, pan = 0) {
    bus = bus || sfx;
    let n = node;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
    n.connect(bus.dry);
    if (wet) { const g = amp(wet); n.connect(g); g.connect(bus.wet); }
    if (dly) { const g = amp(dly); n.connect(g); g.connect(bus.echo); }
  }

  function pad(bus, notes, t, d, v) {
    const g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = .5;
    f.frequency.setValueAtTime(450, t);
    f.frequency.linearRampToValueAtTime(1500, t + d * .5);
    f.frequency.linearRampToValueAtTime(650, t + d + 1.4);
    const peak = .03 * v;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + .8);
    g.gain.setValueAtTime(peak, t + Math.max(.85, d));
    g.gain.linearRampToValueAtTime(0, t + d + 1.4);
    f.connect(g);
    for (const n of notes) {
      for (const dt of [-9, 9]) {
        const o = osc('sawtooth', hz(n)); o.detune.value = dt;
        o.connect(f); o.start(t); o.stop(t + d + 1.5);
      }
    }
    route(bus, g, .9);
  }

  function epiano(bus, f, t, d, v) {
    const g = ac.createGain(), vol = .15 * v;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .006);
    g.gain.exponentialRampToValueAtTime(vol * .35, t + .55);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    const o1 = osc('sine', f), o2 = osc('sine', f * 1.003), o3 = osc('sine', f * 2), o4 = osc('sine', f * 4);
    const g2 = amp(.45), g3 = ac.createGain(), g4 = ac.createGain();
    g3.gain.setValueAtTime(.3, t); g3.gain.exponentialRampToValueAtTime(.001, t + .7);
    g4.gain.setValueAtTime(.12, t); g4.gain.exponentialRampToValueAtTime(.001, t + .18);
    o1.connect(g); o2.connect(g2); g2.connect(g); o3.connect(g3); g3.connect(g); o4.connect(g4); g4.connect(g);
    for (const o of [o1, o2, o3, o4]) { o.start(t); o.stop(t + d + .05); }
    route(bus, g, .45, .16, rand(-.15, .15));
  }

  function pluck(bus, n, t, v, pan) {
    const o = osc('triangle', hz(n)), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3800, t); f.frequency.exponentialRampToValueAtTime(600, t + .45);
    const vol = .065 * v;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004);
    g.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
    o.connect(f); f.connect(g); o.start(t); o.stop(t + 1.15);
    route(bus, g, .5, .22, pan);
  }

  function bell(bus, f, t, d = 2, v = 1) {
    const g = ac.createGain(), vol = .06 * v;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    const o1 = osc('sine', f), o2 = osc('sine', f * 2.76), o3 = osc('sine', f * 5.4);
    const g2 = ac.createGain(), g3 = ac.createGain();
    g2.gain.setValueAtTime(.3, t); g2.gain.exponentialRampToValueAtTime(.001, t + d * .4);
    g3.gain.setValueAtTime(.1, t); g3.gain.exponentialRampToValueAtTime(.001, t + d * .15);
    o1.connect(g); o2.connect(g2); g2.connect(g); o3.connect(g3); g3.connect(g);
    for (const o of [o1, o2, o3]) { o.start(t); o.stop(t + d + .05); }
    route(bus, g, .6, .3, rand(-.45, .45));
  }

  function bass(bus, n, t, d, v) {
    const f = hz(n), g = ac.createGain(), lp = ac.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 700;
    const vol = .2 * v;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02);
    g.gain.exponentialRampToValueAtTime(vol * .4, t + .6);
    g.gain.exponentialRampToValueAtTime(.0001, t + d + .25);
    const o1 = osc('sine', f), o2 = osc('triangle', f * 2), g2 = amp(.4);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
    for (const o of [o1, o2]) { o.start(t); o.stop(t + d + .3); }
    route(bus, g, .06);
  }

  function kick(bus, t, v) {
    const o = osc('sine', 110), g = ac.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(.22 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .4);
    o.connect(g); o.start(t); o.stop(t + .42);
    route(bus, g, .04);
  }

  function shaker(bus, t, v) {
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 7500; bp.Q.value = .9;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + .09);
    src.connect(bp); bp.connect(g); src.start(t, rand(0, .8)); src.stop(t + .1);
    route(bus, g, .2, 0, rand(-.3, .3));
  }

  // Build a section as a list of timed events; returns { events, dur }
  function section(t0, chords, o) {
    const ev = [];
    const at = (t, fn) => ev.push([t, fn]);
    let end = 0;
    chords.forEach(([b, len, name], ci) => {
      const c = CH[name], t = t0 + b * BEAT, d = len * BEAT;
      end = Math.max(end, b + len);
      at(t, () => pad(S, c.pad, t, d + .5, o.pad));
      if (o.bass) at(t, () => bass(S, c.bass, t, d, o.bass));
      if (o.arp) {
        const pat = ci % 2 ? [1, 3, 5, 4, 2, 3] : [0, 2, 4, 5, 3, 2];
        for (let i = 0; i < len * 2; i++) {
          const tt = t + i * BEAT / 2, note = c.arp[pat[i % 6]];
          at(tt, () => pluck(S, note, tt, o.arp * (i % 2 ? .65 : 1), i % 2 ? .35 : -.35));
        }
      }
      if (o.sparkle && ci % 2 === 0) {
        const tt = t + BEAT * 1.5, note = pick(['E6', 'G6', 'B6', 'D6', 'C7']);
        at(tt, () => bell(S, hz(note), tt, 2.6, o.sparkle));
      }
    });
    if (o.drums) {
      for (let b = 0; b < end; b++) {
        const t = t0 + b * BEAT;
        if (b % 3 === 0) at(t, () => kick(S, t, o.drums));
        at(t, () => shaker(S, t, o.drums * (b % 3 ? .05 : .03)));
        at(t + BEAT / 2, () => shaker(S, t + BEAT / 2, o.drums * .022));
      }
    }
    if (o.mel) {
      let b = o.melStart || 0;
      for (const [n, l] of o.mel) {
        const t = t0 + b * BEAT, f = hz(n), d = Math.max(1.3, l * BEAT + .9);
        if (o.keys) at(t, () => epiano(S, f, t, d, o.keys));
        if (o.bell) at(t, () => bell(S, f * 2, t, 2.2, o.bell));
        b += l;
      }
    }
    if (o.run) {
      ['C6', 'E6', 'G6', 'C7', 'E7', 'G7'].forEach((n, i) => {
        const tt = t0 + (end - 2.5) * BEAT + i * .09;
        at(tt, () => bell(S, hz(n), tt, 3, .8));
      });
    }
    return { events: ev, dur: end * BEAT };
  }

  function tick() {
    if (!musicOn || !S) return;
    const now = ac.currentTime, horizon = now + 1.6;
    while (queueEnd < horizon + BEAT * 3) {
      const sec = ARRANGE[secIdx++ % ARRANGE.length](queueEnd);
      queue.push(...sec.events);
      queueEnd += sec.dur;
      queue.sort((a, b) => a[0] - b[0]);
    }
    while (queue.length && queue[0][0] < horizon) {
      const [tt, fn] = queue.shift();
      if (tt >= now - .05) fn();
    }
    songTimer = setTimeout(tick, 150);
  }

  function endSession() {
    if (!S) return;
    const old = S, t = ac.currentTime;
    for (const g of [old.dry, old.wet, old.echo]) g.gain.setTargetAtTime(0, t, .12);
    setTimeout(() => { old.dry.disconnect(); old.wet.disconnect(); old.echo.disconnect(); }, 900);
    S = null;
  }

  function startMusic() {
    initAudio();
    if (!ac) return;
    ac.resume();
    musicOn = true;
    clearTimeout(songTimer);
    endSession();
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(.85, ac.currentTime, .5);
    S = makeSession();
    queue = []; secIdx = 0; queueEnd = ac.currentTime + .2;
    tick();
    $('#musicBtn').classList.add('on');
    $('#musicLabel').textContent = 'Music ON';
  }

  function stopMusic() {
    musicOn = false;
    clearTimeout(songTimer);
    queue = [];
    if (ac) {
      endSession();
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0, ac.currentTime, .15);
    }
    $('#musicBtn').classList.remove('on');
    $('#musicLabel').textContent = 'Music OFF';
  }

  function toggleMusic() { musicOn ? stopMusic() : startMusic(); }

  // soft UI sounds (only while music is on)
  function chime(up) {
    if (!ac || !musicOn) return;
    const t = ac.currentTime;
    bell(null, hz(up ? 'E6' : 'C6'), t, 1.4, .9);
    bell(null, hz(up ? 'G6' : 'A5'), t + .08, 1.4, .7);
    if (up) bell(null, hz('C7'), t + .16, 1.6, .5);
  }
  function tinkle() {
    if (!ac || !musicOn) return;
    bell(null, hz(pick(['C7', 'E7', 'G7', 'D7', 'A6'])), ac.currentTime, 1.2, .45);
  }
  function pop() {
    if (!ac || !musicOn) return;
    const t = ac.currentTime;
    ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, i) => bell(null, hz(n), t + i * .07, 1.8, .9));
  }
  function boom(isLaunch) {
    if (!ac || !musicOn) return;
    const t = ac.currentTime;
    const len = isLaunch ? .5 : .9;
    const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, isLaunch ? 1 : 3);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = isLaunch ? 'highpass' : 'lowpass';
    f.frequency.value = isLaunch ? 2500 : 700;
    const g = amp(isLaunch ? .025 : .18);
    src.connect(f); f.connect(g); src.start(t);
    route(null, g, .35);
  }
  function whoosh() {
    if (!ac || !musicOn) return;
    boom(true);
  }

  /* ---------------- Expose for inline handlers ---------------- */
  Object.assign(window, {
    go, replay, openGift, openLetter, blow, toggleMusic, confetti, fireworks,
    runLoveMeter, popReason, touchHeart, sayYes, dodgeNo
  });
})();
