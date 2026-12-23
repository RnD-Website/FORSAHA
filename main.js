/* =========================================================
   FORSAHA — interactions
   ========================================================= */
(() => {
  const doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = (id, w = 1400) => (w <= 400 ? `img/t/${id}.jpg` : `img/${id}.jpg`);

  /* ---------------- collections data ---------------- */
  const collections = [
    { name: 'L_ORBE',  id: '1797674825337-130bc49e63a8', tag: 'Opal glass · Blown in a single breath' },
    { name: 'L_LUNA',  id: '1767759146969-14adb9e86cf7', tag: 'Layered brass · Lunar rhythm' },
    { name: 'L_ARCO',  id: '1794729730374-24b71ca96c0b', tag: 'One continuous line of light' },
    { name: 'L_GEMMA', id: '1787682446702-085bad8b9fae', tag: 'Recycled amber · Clustered warmth' },
    { name: 'L_VELA',  id: '1769255119650-f658d3dbc397', tag: 'A candle, reconsidered' },
    { name: 'L_PIEGA', id: '1685735852762-e1325a20da68', tag: 'Pleated linen · Ceramic base' },
    { name: 'L_SOLE',  id: '1766390007346-b4f44c252ec3', tag: 'A sunset you can switch on' },
    { name: 'L_FARO',  id: '1596247838521-8b2294dd2b8b', tag: 'Enamelled steel · Focused beam' },
    { name: 'L_MOKA',  id: '1787058513521-d437e6cb1913', tag: 'Brushed brass · Edison warmth' },
    { name: 'L_NIDO',  id: '1578678809569-1a8ead9cb802', tag: 'Woven rattan · Soft diffusion' },
  ];

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.stop();
  }
  const scrollTo = target => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else (typeof target === 'string' ? $(target) : target)?.scrollIntoView({ behavior: 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length < 2 || !$(href)) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    scrollTo(href === '#top' ? 0 : href);
  }));

  /* ---------------- loader ---------------- */
  const loader = $('.loader');
  const runLoader = () => new Promise(resolve => {
    if (reduced) { loader.remove(); return resolve(); }
    const words = $$('.loader__word > span', loader);
    const bar = $('.loader__bar span', loader);
    const count = $('.loader__count', loader);
    words.forEach((w, i) => w.animate(
      [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
      { duration: 1000, delay: 150 + i * 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }));

    // preload first hero image for a real progress feeling
    const img = new Image();
    let loaded = false;
    img.onload = img.onerror = () => (loaded = true);
    img.src = U('1766390007346-b4f44c252ec3', 2200);

    const start = performance.now();
    const minDur = 1900;
    const tick = now => {
      const t = clamp((now - start) / minDur);
      const target = loaded ? t : Math.min(t, .88);
      const v = easeInOut(target);
      bar.style.transform = `scaleX(${v})`;
      count.textContent = Math.round(v * 100);
      if (target < 1) return requestAnimationFrame(tick);
      words.forEach((w, i) => w.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-110%)' }],
        { duration: 700, delay: i * 80, easing: 'cubic-bezier(.65,.05,.2,1)', fill: 'forwards' }));
      const out = loader.animate(
        [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
        { duration: 1100, delay: 450, easing: 'cubic-bezier(.65,.05,.2,1)', fill: 'forwards' });
      setTimeout(resolve, 900);
      out.onfinish = () => loader.remove();
    };
    requestAnimationFrame(tick);
  });

  runLoader().then(() => {
    document.body.classList.remove('is-loading');
    lenis && lenis.start();
    $$('.hero__title .line > span').forEach((s, i) => s.animate(
      [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
      { duration: 1400, delay: i * 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }));
    $('.hero__meta').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1000, delay: 500, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  });

  /* ---------------- nav hover roll ---------------- */
  $$('.nav__link span').forEach(s => (s.dataset.t = s.textContent));

  // profile / account panel
  const profileBtn = document.querySelector('.profile');
  const account = document.querySelector('.account');
  const setAccount = (open) => {
    document.body.classList.toggle('account-open', open);
    profileBtn.setAttribute('aria-expanded', String(open));
    account.setAttribute('aria-hidden', String(!open));
  };
  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    document.body.classList.remove('menu-open');
    setAccount(!document.body.classList.contains('account-open'));
  });
  account.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => setAccount(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setAccount(false); });
  account.querySelectorAll('[data-soon]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    account.querySelector('.account__note').hidden = false;
  }));


  /* ---------------- burger ---------------- */
  $('.burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));

  /* ---------------- hero slideshow ---------------- */
  const slides = $$('.hero__slide');
  const counter = $('.hero__counter b');
  // one headline per hero image — it rolls out and the next one rolls in with the photo
  const heroTitles = [
    ['Light is the', 'first material'],
    ['Shaped by', 'breath & fire'],
    ['Made to glow', 'for a lifetime'],
  ];
  const heroLines = $$('.hero__title .line > span');
  const swapTitle = i => {
    const OUT = 'cubic-bezier(.65,.05,.2,1)', IN = 'cubic-bezier(.16,1,.3,1)';
    Promise.all(heroLines.map((s, k) => s.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }],
      { duration: 650, delay: k * 90, easing: OUT, fill: 'forwards' }).finished))
      .then(() => {
        heroLines.forEach((s, k) => {
          s.getAnimations().forEach(a => a.cancel());
          s.textContent = heroTitles[i][k];
          s.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
            { duration: 1200, delay: k * 110, easing: IN, fill: 'forwards' });
        });
      }).catch(() => {});
  };
  let hs = 0;
  setInterval(() => {
    slides[hs].classList.remove('is-active');
    hs = (hs + 1) % slides.length;
    slides[hs].classList.add('is-active');
    counter.textContent = String(hs + 1).padStart(2, '0');
    if (!document.body.classList.contains('is-loading')) swapTitle(hs);
  }, 6500);

  /* ---------------- showcase: "switch on" gallery ---------------- */
  const showcase = $('.showcase');
  const N = collections.length;
  const pad2 = n => String(n + 1).padStart(2, '0');
  const scName = $('.sc__name'), scTag = $('.sc__tag'), scDigits = $('.sc__digits');
  const scCount = $('.sc__count b'), scList = $('.sc__list');
  const scImgs = $$('.sc__img'), scAmb = $$('.sc__amb');
  const scArch = $('.sc__arch'), scSheen = $('.sc__sheen'), scRing = $('.sc__ring');
  const scBar = $('.sc__progress span'), scCursor = $('.sc__cursor');
  const EASE = 'cubic-bezier(.65,.05,.2,1)', OUT = 'cubic-bezier(.16,1,.3,1)';
  const DUR = 5200;
  let cur = 0, scFront = 0, ambFront = 0, busy = false, barAnim = null, inView = false, hovering = false;

  // preload full-size images so each switch is instant
  collections.forEach(c => { const im = new Image(); im.src = U(c.id, 1400); });

  // side list of all collections
  collections.forEach((c, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button">${c.name}</button>`;
    li.firstChild.addEventListener('click', () => go(i));
    scList.appendChild(li);
  });
  const scBtns = $$('.sc__list button');

  const setChars = (el, text) => {
    el.innerHTML = '';
    return [...text].map(ch => {
      const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; el.appendChild(s); return s;
    });
  };
  const setWords = (el, text) => {
    el.innerHTML = '';
    return text.split(/(\s+)/).map(w => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); return s;
    });
  };

  const animateIn = (c, dir) => {
    // name: letters rise and unfold one by one
    setChars(scName, c.name).forEach((ch, k) => ch.animate([
      { transform: `translateY(${dir > 0 ? 110 : -110}%) rotateX(${dir > 0 ? -80 : 80}deg)`, opacity: 0, filter: 'blur(6px)' },
      { transform: 'none', opacity: 1, filter: 'blur(0)' }
    ], { duration: 900, delay: 120 + k * 45, easing: OUT, fill: 'backwards' }));
    // tagline: words drift up
    setWords(scTag, c.tag).forEach((w, k) => w.animate([
      { transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }
    ], { duration: 700, delay: 420 + k * 40, easing: OUT, fill: 'backwards' }));
  };

  const animateOut = dir => Promise.all($$('.ch', scName).map((ch, k) => ch.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translateY(${dir > 0 ? -110 : 110}%) rotateX(${dir > 0 ? 80 : -80}deg)`, opacity: 0 }
  ], { duration: 420, delay: k * 22, easing: EASE, fill: 'forwards' }).finished)).catch(() => {});

  const rollDigits = (i, dir) => {
    const old = scDigits.firstElementChild;
    const nu = document.createElement('span'); nu.textContent = pad2(i);
    const kf = dir > 0 ? [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }]
                       : [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }];
    dir > 0 ? scDigits.appendChild(nu) : scDigits.prepend(nu);
    const o = { duration: 900, easing: EASE };
    old.animate(kf, o); nu.animate(kf, o).onfinish = () => old.remove();
    scCount.textContent = pad2(i);
    scCount.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: OUT });
  };

  const runBar = () => {
    if (barAnim) barAnim.cancel();
    barAnim = scBar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, easing: 'linear', fill: 'forwards' });
    if (hovering || !inView) barAnim.pause();
    barAnim.onfinish = () => go(cur + 1, 1);
  };

  const go = (i, dir) => {
    i = (i + N) % N;
    if (i === cur || busy) return;
    if (dir === undefined) dir = i > cur ? 1 : -1;
    busy = true;
    const c = collections[i];

    // image: the new lamp "switches on" in a widening circle of light
    const back = 1 - scFront, inc = scImgs[back], out = scImgs[scFront];
    inc.style.setProperty('--img', `url('${U(c.id, 1400)}')`);
    inc.style.zIndex = 2; out.style.zIndex = 1;
    inc.classList.add('is-on');
    inc.animate([
      { clipPath: 'circle(0% at 50% 45%)', transform: 'scale(1.3)', filter: 'brightness(2.2) saturate(.6)' },
      { clipPath: 'circle(40% at 50% 45%)', filter: 'brightness(1.5) saturate(.9)', offset: .45 },
      { clipPath: 'circle(150% at 50% 45%)', transform: 'scale(1)', filter: 'brightness(1) saturate(1)' }
    ], { duration: 1500, easing: EASE });
    out.animate([
      { transform: 'scale(1)', filter: 'brightness(1)' },
      { transform: 'scale(.9)', filter: 'brightness(.25) saturate(.6)' }
    ], { duration: 1500, easing: EASE, fill: 'forwards' });
    setTimeout(() => {
      out.getAnimations().forEach(a => a.cancel());
      out.classList.remove('is-on');
      scFront = back; busy = false;
    }, 1520);

    // the arch breathes, a sheen sweeps the glass, a ring of light draws around it
    scArch.animate([{ scale: 1 }, { scale: .96, offset: .35 }, { scale: 1 }], { duration: 1500, easing: EASE });
    scSheen.animate([{ transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }], { duration: 1400, delay: 500, easing: EASE });
    scRing.animate([
      { strokeDashoffset: 308, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .7 }, { strokeDashoffset: -308, opacity: 0 }
    ], { duration: 2200, easing: EASE });

    // ambient colour wash follows the lamp
    const ab = 1 - ambFront;
    scAmb[ab].style.setProperty('--img', `url('${U(c.id, 400)}')`);
    scAmb[ab].classList.add('is-on'); scAmb[ambFront].classList.remove('is-on'); ambFront = ab;

    // text
    animateOut(dir).then(() => animateIn(c, dir));
    rollDigits(i, dir);
    scBtns.forEach((b, k) => b.classList.toggle('is-active', k === i));
    cur = i;
    runBar();
  };

  // initial state
  scImgs[0].style.setProperty('--img', `url('${U(collections[0].id, 1400)}')`);
  scAmb[0].style.setProperty('--img', `url('${U(collections[0].id, 400)}')`);
  scBtns[0].classList.add('is-active');
  setChars(scName, collections[0].name);
  setWords(scTag, collections[0].tag);

  $('.sc__btn--next').addEventListener('click', () => go(cur + 1, 1));
  $('.sc__btn--prev').addEventListener('click', () => go(cur - 1, -1));

  // autoplay only while visible; pause on hover
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (!barAnim) {
      if (inView) { runBar(); animateIn(collections[cur], 1); }
      return;
    }
    inView && !hovering ? barAnim.play() : barAnim.pause();
  }, { threshold: .45 }).observe(showcase);
  showcase.addEventListener('mouseenter', () => { hovering = true; if (barAnim) barAnim.pause(); });
  showcase.addEventListener('mouseleave', () => {
    hovering = false;
    if (barAnim && inView) barAnim.play();
    scArch.style.transform = '';
  });

  // 3D tilt + soft cursor light
  showcase.addEventListener('mousemove', e => {
    const r = showcase.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    scArch.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    scCursor.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  });

  // swipe + keyboard arrows
  let sx = null;
  showcase.addEventListener('pointerdown', e => { sx = e.clientX; });
  showcase.addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  addEventListener('keydown', e => {
    if (!inView) return;
    if (e.key === 'ArrowRight') go(cur + 1, 1);
    if (e.key === 'ArrowLeft') go(cur - 1, -1);
  });

  /* ---------------- reveal on intersect ---------------- */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: .2, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal-lines, .fade-up').forEach(el => io.observe(el));

  /* ---------------- counters ---------------- */
  const cio = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now(), d = 1800;
    const step = now => {
      const t = clamp((now - t0) / d);
      e.target.textContent = Math.round(ease(t) * end).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------------- manifesto word fill ---------------- */
  const mText = $('[data-words]');
  mText.innerHTML = mText.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const mWords = $$('.w', mText);

  /* ---------------- featured sticky ---------------- */
  const feat = $('.featured');
  const panels = $$('.featured__panel');
  const titles = $('.featured__titles');
  const tags = $$('.featured__tags span');
  const bars = $$('.featured__progress span');

  /* ---------------- process horizontal ---------------- */
  const proc = $('.process');
  const procPin = $('.process__pin');
  const track = $('.process__track');
  const procHead = $('.process__head');
  let procDist = 0;
  const sizeProcess = () => {
    if (innerWidth <= 700) { proc.style.height = ''; procPin.style.position = ''; track.style.transform = ''; procDist = 0; return; }
    const prev = track.style.transform; track.style.transform = 'none';
    procDist = Math.max(0, track.scrollWidth + track.getBoundingClientRect().left - innerWidth + 40);
    track.style.transform = prev;
    proc.style.height = `${innerHeight + procDist}px`;
    procPin.style.position = 'sticky';
    procPin.style.top = '0';
  };
  sizeProcess();
  addEventListener('resize', sizeProcess);
  addEventListener('load', sizeProcess);

  /* ---------------- parallax targets ---------------- */
  const parImgs = $$('.parallax img');
  const parBgs = $$('.parallax-bg');
  const heroMedia = $('.hero__media');
  const heroTitle = $('.hero__title');

  /* ---------------- master scroll loop ---------------- */
  let lastY = -1;
  const loop = () => {
    const y = scrollY;
    if (y !== lastY) {
      lastY = y;
      const vh = innerHeight;

      // hero
      if (y < vh * 1.2) {
        heroMedia.style.transform = `translateY(${y * .35}px)`;
        heroTitle.style.transform = `translateY(${y * .15}px)`;
        heroTitle.style.opacity = 1 - clamp(y / (vh * .8));
      }

      // featured
      const fr = feat.getBoundingClientRect();
      const span = fr.height - vh;
      const p = clamp(-fr.top / span);
      const n = panels.length - 1;
      const raw = p * n;
      let titlePos = 0;
      panels.forEach((pn, i) => {
        if (i === 0) {
          pn.style.transform = `scale(${1 + .06 * clamp(raw)})`;
          return;
        }
        const t = easeInOut(clamp((raw - (i - 1) - .2) / .6));
        pn.style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`;
        pn.style.transform = `scale(${1.15 - .15 * t})`;
        titlePos += t;
      });
      const h = titles.firstElementChild.offsetHeight;
      titles.style.transform = `translateY(${-titlePos * h}px)`;
      const active = Math.round(titlePos);
      tags.forEach(s => (s.style.transform = `translateY(${-active * 100}%)`));
      bars.forEach((b, i) => b.style.setProperty('--p', clamp(titlePos - i + 1)));

      // manifesto words
      const mr = mText.getBoundingClientRect();
      const mp = clamp((vh * .85 - mr.top) / (vh * .6 + mr.height));
      const lit = mp * mWords.length;
      mWords.forEach((w, i) => (w.style.opacity = .14 + .86 * clamp(lit - i)));

      // parallax images
      parImgs.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const k = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.transform = `translateY(${k * -12 - 8}%)`;
      });
      parBgs.forEach(bg => {
        const r = bg.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const k = (r.top + r.height / 2 - vh / 2) / vh;
        bg.style.transform = `translateY(${k * -10}%)`;
      });

      // process
      if (procDist) {
        const pr = proc.getBoundingClientRect();
        const pp = clamp(-pr.top / (pr.height - vh));
        track.style.transform = `translateX(${-pp * procDist}px)`;
        // heading slides back and fades as the cards pass over it
        const hp = clamp(pp * procDist / (procHead.offsetWidth * .9));
        procHead.style.opacity = 1 - hp;
        procHead.style.transform = `translateX(${-hp * 60}px)`;
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---------------- services hover image ---------------- */
  const cursor = $('.svc__cursor');
  const cImg = $('img', cursor);
  let mx = 0, my = 0, cx = 0, cy = 0, cActive = false;
  $$('.svc__item').forEach(item => {
    item.addEventListener('mouseenter', e => { mx = e.clientX; my = e.clientY; if (!cActive) { cx = mx; cy = my; } cImg.src = item.dataset.img; cursor.classList.add('is-on'); cActive = true; });
    item.addEventListener('mouseleave', () => { cursor.classList.remove('is-on'); cActive = false; });
  });
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  const cLoop = () => {
    cx = lerp(cx, mx, .14); cy = lerp(cy, my, .14);
    const rot = clamp((mx - cx) * .08, -10, 10);
    cursor.style.transform = `translate(${cx - 130}px, ${cy - 160}px) rotate(${rot}deg) scale(${cActive ? 1 : .7})`;
    requestAnimationFrame(cLoop);
  };
  requestAnimationFrame(cLoop);

  /* ---------------- contact form ---------------- */
  const form = $('.form');
  const ok = $('.form__ok');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    $$('[required]', form).forEach(f => {
      const holder = f.closest('.field, .check, .chips');
      const bad = f.type === 'checkbox' ? !f.checked
        : f.type === 'radio' ? !form.querySelector(`[name="${f.name}"]:checked`)
        : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      holder.classList.toggle('is-error', bad);
      if (bad) valid = false;
    });
    if (!valid) { ok.textContent = 'Please complete the highlighted fields.'; return; }
    ok.textContent = 'Thank you — our studio will reply within two working days.';
    form.reset();
  });
  $$('input, select, textarea', form).forEach(f => f.addEventListener('input', () => f.closest('.field, .check, .chips')?.classList.remove('is-error')));
  $$('input, select, textarea', form).forEach(f => f.addEventListener('change', () => f.closest('.chips')?.classList.remove('is-error')));

  $('.news').addEventListener('submit', e => {
    e.preventDefault();
    const i = $('input', e.target);
    if (/^\S+@\S+\.\S+$/.test(i.value)) { i.value = ''; i.placeholder = 'Subscribed — see you next season'; }
  });
})();
