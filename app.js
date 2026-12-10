
(() => {

  // ==========================================
  // 1. PORTRAIT ANIMATION
  // ==========================================

  const canvas = document.getElementById('portraitCanvas');
  const ctx = canvas.getContext('2d', { alpha: true });

  const img = new Image();
img.crossOrigin = 'anonymous';
img.src = 'assets/her-portrait.jpg';

  const intro = document.getElementById('introScreen');
  const introCopy = document.getElementById('introCopy');
  const introHint = document.getElementById('introHint');
  const book = document.getElementById('bookScreen');

  let w = 0, h = 0, dpr = 1;
  let particles = [];

  let pointer = {
    x: -9999,
    y: -9999,
    active: false
  };

  let start = performance.now();
  let revealDone = false;
  let raf = 0;
  let opened = false;

  const off = document.createElement('canvas');
  const offctx = off.getContext('2d', {
    willReadFrequently: true
  });


  function resize() {

    w = innerWidth;
    h = innerHeight;

    dpr = Math.min(devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (img.complete && img.naturalWidth) {
      buildParticles();
    }
  }


  function buildParticles() {

    const maxW = Math.min(w * .62, 900);
    const maxH = h * .82;

    const ratio = img.naturalWidth / img.naturalHeight;

    let dw = maxW;
    let dh = dw / ratio;

    if (dh > maxH) {
      dh = maxH;
      dw = dh * ratio;
    }

    const ox = w * .61 - dw / 2;
    const oy = (h - dh) / 2;

    off.width = Math.max(1, Math.round(dw));
    off.height = Math.max(1, Math.round(dh));

    offctx.clearRect(0, 0, off.width, off.height);

    offctx.drawImage(img, 0, 0, off.width, off.height);

    const data = offctx.getImageData(
      0, 0, off.width, off.height
    ).data;

    particles = [];

    const step = 4;

    for (let y = 0; y < off.height; y += step) {

      for (let x = 0; x < off.width; x += step) {

        const k = (y * off.width + x) * 4;

        const r = data[k];
        const g = data[k + 1];
        const b = data[k + 2];
        const a = data[k + 3];

        const lum =
          .2126 * r +
          .7152 * g +
          .0722 * b;

        if (a < 30 || lum < 13) continue;

        const spread = 110 + Math.random() * 220;

        particles.push({

          tx: ox + x,
          ty: oy + y,

          x: Math.random() * w,
          y: Math.random() * h,

          vx: 0,
          vy: 0,

          r: Math.max(.8, step * .48),

          color: `rgba(${r},${g},${b},${Math.min(.96, .45 + lum / 500)})`,

          delay: Math.random() * .9,
          scatter: 0,

          seed: Math.random() * Math.PI * 2,
          spread

        });

      }
    }

  }


  function draw(now) {

    if (opened) return;

    const elapsed = (now - start) / 1000;

    ctx.clearRect(0, 0, w, h);

    const reveal = Math.min(
      1,
      Math.max(0, (elapsed - 0.3) / 4.8)
    );

    if (reveal > .99 && !revealDone) {

      revealDone = true;

      introCopy.classList.add('visible');
      introHint.style.opacity = '0';

    }

    for (const p of particles) {

      const local = Math.max(
        0,
        Math.min(1, (reveal - p.delay * .32) / .72)
      );

      const dx = p.tx - p.x;
      const dy = p.ty - p.y;

      let fx = dx * (.018 + local * .055);
      let fy = dy * (.018 + local * .055);

      const mx = p.x - pointer.x;
      const my = p.y - pointer.y;

      const dist = Math.hypot(mx, my);
      const radius = 150;

      if (pointer.active && dist < radius) {

        const force = (1 - dist / radius) * 2.7;

        fx += (mx / (dist || 1)) * force * 7;
        fy += (my / (dist || 1)) * force * 7;

      }

      fx += Math.sin(now * .00065 + p.seed) * .018;
      fy += Math.cos(now * .00055 + p.seed) * .018;

      p.vx = (p.vx + fx) * .82;
      p.vy = (p.vy + fy) * .82;

      p.x += p.vx;
      p.y += p.vy;

      const alpha = Math.min(1, local * 1.2);

      if (alpha <= 0) continue;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

    }

    ctx.globalAlpha = 1;

    raf = requestAnimationFrame(draw);

  }


  function pointerMove(e) {

    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;

  }


  function pointerLeave() {
    pointer.active = false;
  }


  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);

  img.onload = () => {

    resize();

    if (!raf && !opened) {
      start = performance.now();
      raf = requestAnimationFrame(draw);
    }

  };

  img.onerror = () => {
    console.error('Portrait image not found: assets/her-portrait.jpg');
  };

  window.addEventListener('resize', resize);


  // ==========================================
  // 2. OPEN SCRAPBOOK
  // ==========================================

  function enterBook() {

    if (opened) return;

    opened = true;

    cancelAnimationFrame(raf);

    intro.classList.add('fade-out');

    setTimeout(() => {

      intro.classList.add('hidden');

      book.classList.remove('hidden');
      book.classList.add('show-book');

    }, 650);

  }


  const openBtn = document.getElementById('openBookBtn');

  openBtn.addEventListener('click', (e) => {

    e.preventDefault();
    enterBook();

  });


  // ==========================================
  // 3. SKIP PORTRAIT REVEAL
  // ==========================================

  document.getElementById('skipReveal').addEventListener('click', () => {

    for (const p of particles) {

      p.x = p.tx;
      p.y = p.ty;

      p.vx = 0;
      p.vy = 0;

    }

    introCopy.classList.add('visible');
    introHint.style.opacity = '0';

    revealDone = true;

  });


  // ==========================================
  // 4. SIMPLE SCRAPBOOK PAGE NAVIGATION
  // ==========================================

  const spreads = [
    ...document.querySelectorAll('.spread')
  ];

  const label = document.getElementById('pageLabel');

  const prevBtn = document.getElementById('prevPage');
  const nextBtn = document.getElementById('nextPage');

  let page = 0;

  const labels = [

    'COVER · 01 / 05',

    'THE FIRST PAGE · 02 / 05',

    'LITTLE DETAILS · 03 / 05',

    'A SMALL LETTER · 04 / 05',

    'TO BE CONTINUED · 05 / 05'

  ];


  function paintPage() {

    spreads.forEach((spread, index) => {

      spread.classList.toggle(
        'active',
        index === page
      );

      // Remove old physical book animation classes
      spread.classList.remove(
        'turning-forward',
        'turning-back'
      );

      spread.style.zIndex = '';

    });

    label.textContent = labels[page];

    // Disable arrows at first and last pages
    prevBtn.disabled = page === 0;

    nextBtn.disabled = page === spreads.length - 1;

  }


  function showPage(next) {

    if (next < 0 || next >= spreads.length) return;

    if (next === page) return;

    page = next;

    paintPage();

  }


  // Previous button
  prevBtn.addEventListener('click', () => {

    showPage(page - 1);

  });


  // Next button
  nextBtn.addEventListener('click', () => {

    showPage(page + 1);

  });


  // Keyboard navigation
  window.addEventListener('keydown', (e) => {

    if (book.classList.contains('hidden')) return;

    if (e.key === 'ArrowRight') {
      showPage(page + 1);
    }

    if (e.key === 'ArrowLeft') {
      showPage(page - 1);
    }

  });


  // ==========================================
  // 5. RESTART INTRO
  // ==========================================

  document.getElementById('restartBtn').addEventListener('click', () => {

    opened = false;

    cancelAnimationFrame(raf);

    book.classList.add('hidden');
    book.classList.remove('show-book');

    intro.classList.remove('hidden', 'fade-out');

    introCopy.classList.remove('visible');
    introHint.style.opacity = '1';

    start = performance.now();

    revealDone = false;

    for (const p of particles) {

      p.x = Math.random() * w;
      p.y = Math.random() * h;

      p.vx = 0;
      p.vy = 0;

    }

    raf = requestAnimationFrame(draw);

    // Always restart from the cover
    page = 0;

    paintPage();

  });


  // ==========================================
  // 6. INTERACTIVE ENVELOPE
  // ==========================================

  const envelope = document.getElementById('envelopeWrap');

  function openEnvelope() {

    envelope.classList.toggle('open');

  }


  envelope.addEventListener('click', openEnvelope);

  envelope.addEventListener('keydown', (e) => {

    if (e.key === 'Enter' || e.key === ' ') {

      e.preventDefault();

      openEnvelope();

    }

  });


  // ==========================================
  // 7. INITIALIZE
  // ==========================================

  paintPage();

  if (img.complete && img.naturalWidth) {

    resize();

    raf = requestAnimationFrame(draw);

  }

})();
