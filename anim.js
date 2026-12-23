/* =========================================================
   FORSAHA — extra motion layer
   cursor · magnetic buttons · scroll progress · header hide
   image reveals · staggered entrances · card tilt · velocity
   furnace embers · footer logo reveal · text scramble
   ========================================================= */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fine = matchMedia('(pointer: fine)').matches;
  const OUT = 'cubic-bezier(.16,1,.3,1)', EASE = 'cubic-bezier(.65,.05,.2,1)';
  const body = document.body;

  /* ---------- 1. scroll progress line ---------- */
  const bar = document.createElement('div');
  bar.className = 'scrollbar';
  body.appendChild(bar);

  /* ---------- 2. header hides on scroll down, returns on scroll up ---------- */
  const header = $('.header');

  /* ---------- 3. custom cursor ---------- */
  let cur, ring, label;
  if (fine) {
    body.classList.add('has-cursor');
    cur = document.createElement('div'); cur.className = 'cursor';
    ring = document.createElement('div'); ring.className = 'cursor-ring';
    label = document.createElement('span'); label.className = 'cursor-label';
    ring.appendChild(label);
    body.append(ring, cur);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, shown = false;
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; body.classList.add('cursor-on'); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => { shown = false; body.classList.remove('cursor-on'); });
    addEventListener('mousedown', () => body.classList.add('cursor-down'));
    addEventListener('mouseup', () => body.classList.remove('cursor-down'));
    const tick = () => {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      cur.style.transform = `translate(${mx}px,${my}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(tick);
    };
    tick();
    const states = [
      ['.proj__card', 'View'],
      ['.showcase .sc__stage', 'Drag'],
      ['.step figure, .manifesto__img', 'Explore'],
    ];
    document.addEventListener('mouseover', e => {
      const t = e.target;
      const hit = states.find(([sel]) => t.closest(sel));
      body.classList.toggle('cursor-label-on', !!hit);
      if (hit) label.textContent = hit[1];
      body.classList.toggle('cursor-link', !hit && !!t.closest('a, button, input, select, textarea, label, .svc__item'));
    });
  }

  /* ---------- 4. magnetic buttons ---------- */
  if (fine) {
    $$('.sc__btn, .sc__cta, .profile, .btn-outline, .nav__link, .link-arrow, .burger, .form button[type=submit], .footer__news button, .account__btn')
      .forEach(el => {
        const strength = el.classList.contains('nav__link') ? .25 : .35;
        el.addEventListener('mousemove', e => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
          el.style.translate = `${x * strength}px ${y * strength}px`;
        });
        el.addEventListener('mouseleave', () => {
          el.animate([{ translate: el.style.translate || '0 0' }, { translate: '0 0' }], { duration: 700, easing: OUT });
          el.style.translate = '';
        });
      });
  }

  /* ---------- 5. entrance animations (run once when in view) ---------- */
  const once = (els, fn, opts = { threshold: .2 }) => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
    }), opts);
    els.forEach(el => io.observe(el));
  };

  // images: curtain wipe + settle from a slight zoom
  const revealImgs = $$('.manifesto__img, .step figure, .proj__card figure');
  revealImgs.forEach(f => f.classList.add('img-wait'));
  // (a fully clipped element never counts as "visible", so watch its container instead)
  const groups = new Map();
  revealImgs.forEach(f => {
    const p = f.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(f);
  });
  once([...groups.keys()], p => groups.get(p).forEach((f, k) => {
    f.classList.remove('img-wait');
    const delay = k * 220;
    f.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1400, delay, easing: EASE, fill: 'backwards' });
    const img = $('img', f);
    if (img) img.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 2000, delay, easing: OUT, fill: 'backwards' });
  }), { threshold: .1 });

  // label lines draw themselves
  const lines = $$('.label-line i');
  lines.forEach(i => i.classList.add('draw-wait'));
  once(lines.map(i => i.parentElement), l => {
    const i = $('i', l);
    i.classList.remove('draw-wait');
    i.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1200, easing: EASE });
  });

  // services rows slide in one after another
  once($$('.svc__item'), el => {
    const i = $$('.svc__item').indexOf(el);
    el.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1100, delay: i * 90, easing: OUT, fill: 'backwards' });
  }, { threshold: .1 });

  // stats rise with their divider
  once($$('.stat'), el => {
    const i = $$('.stat').indexOf(el);
    el.animate([{ opacity: 0, transform: 'translateY(50px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1200, delay: i * 120, easing: OUT, fill: 'backwards' });
  });

  // project meta text
  once($$('.proj__meta'), el => {
    el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1000, delay: 500, easing: OUT, fill: 'backwards' });
  });

  // contact: arch opens like a lamp switching on, details + form rows rise in turn
  once($$('.contact__arch'), el => {
    el.animate([{ clipPath: 'inset(100% 0 0 0 round 999px 999px 8px 8px)', filter: 'brightness(2.4)' },
                { clipPath: 'inset(0 0 0 0 round 999px 999px 8px 8px)', filter: 'brightness(1)' }],
      { duration: 1600, easing: EASE, fill: 'backwards' });
  });
  once($$('.contact__info'), el => {
    [...el.children].forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }],
      { duration: 1000, delay: 300 + i * 110, easing: OUT, fill: 'backwards' }));
  });
  once($$('.contact .form'), el => {
    el.animate([{ opacity: 0, transform: 'translateY(60px) rotateX(8deg)' }, { opacity: 1, transform: 'none' }],
      { duration: 1300, easing: OUT, fill: 'backwards' });
    [...el.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
      { duration: 900, delay: 250 + i * 80, easing: OUT, fill: 'backwards' }));
  });

  // quote author + contact card
  once($$('.quote__by, .footer__news, .footer__cols > div'), el => {
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.animate([{ opacity: 0, transform: 'translateY(30px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 1200, delay: Math.min(sib, 4) * 110, easing: OUT, fill: 'backwards' });
  });

  // footer logo: the F rises and turns, the wordmark wipes in left to right
  once($$('.footer__brand'), el => {
    const mark = $('.footer__mark', el), word = $('.footer__wordmark', el);
    mark.animate([
      { transform: 'translateY(60%) rotate(-12deg) scale(.7)', opacity: 0 },
      { transform: 'none', opacity: 1 }
    ], { duration: 1600, easing: OUT, fill: 'backwards' });
    word.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 1800, delay: 350, easing: EASE, fill: 'backwards' });
  }, { threshold: .3 });

  // intro wordmark sweeps in with a light glint
  once($$('.intro__brand'), el => {
    el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 1600, easing: EASE, fill: 'backwards' });
  }, { threshold: .3 });

  /* ---------- 6. project cards: 3D tilt + moving shine ---------- */
  if (fine) {
    $$('.proj__card').forEach(card => {
      const fig = $('figure', card);
      const shine = document.createElement('i'); shine.className = 'shine'; fig.appendChild(shine);
      card.addEventListener('mousemove', e => {
        const r = fig.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        fig.style.transform = `perspective(1000px) rotateY(${(x - .5) * 8}deg) rotateX(${(.5 - y) * 6}deg)`;
        shine.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,235,200,.28), transparent 55%)`;
      });
      card.addEventListener('mouseleave', () => {
        fig.animate([{ transform: fig.style.transform }, { transform: 'none' }], { duration: 900, easing: OUT });
        fig.style.transform = '';
      });
    });

    // hero image drifts gently against the mouse
    const heroMedia = $('.hero__media'), hero = $('.hero');
    if (hero && heroMedia) {
      let hx = 0, hy = 0, tx = 0, ty = 0;
      hero.addEventListener('mousemove', e => {
        tx = (e.clientX / innerWidth - .5) * -24; ty = (e.clientY / innerHeight - .5) * -16;
      });
      const drift = () => { hx += (tx - hx) * .05; hy += (ty - hy) * .05; heroMedia.style.translate = `${hx}px ${hy}px`; requestAnimationFrame(drift); };
      drift();
    }
  }

  /* ---------- 7. scroll-driven: progress, header, velocity ---------- */
  const marquees = $$('.marquee__inner');
  const proj = $('.proj');
  let lastY = scrollY, vel = 0, hidden = false;
  const loop = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    const dy = y - lastY; lastY = y;
    vel += (dy - vel) * .12;

    // header
    const locked = body.classList.contains('menu-open') || body.classList.contains('account-open');
    if (!locked && y > 240 && dy > 2 && !hidden) { hidden = true; header.classList.add('is-hidden'); }
    else if ((dy < -2 || y < 240 || locked) && hidden) { hidden = false; header.classList.remove('is-hidden'); }

    // marquee speeds up with scroll speed
    const rate = 1 + Math.min(Math.abs(vel) * .25, 6);
    marquees.forEach(m => m.getAnimations().forEach(a => (a.playbackRate = vel < -0.5 ? -rate : rate)));

    // project grid leans with scroll speed
    if (proj) proj.style.transform = `skewY(${clamp(vel * .06, -3, 3)}deg)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---------- 8. furnace embers in the dark sections ---------- */
  const embers = host => {
    const c = document.createElement('canvas'); c.className = 'embers'; c.setAttribute('aria-hidden', 'true');
    host.classList.add('has-embers'); host.prepend(c);
    const ctx = c.getContext('2d');
    let w, h, dpr, parts = [], visible = false, mouse = { x: -999, y: -999 };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = host.offsetWidth; h = host.offsetHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: .6 + Math.random() * 2.2,
      vy: .25 + Math.random() * .8,
      vx: (Math.random() - .5) * .3,
      a: .25 + Math.random() * .6,
      t: Math.random() * 100,
      hue: 22 + Math.random() * 22,
    });
    size(); addEventListener('resize', size);
    const count = () => Math.round(clamp(w * h / 14000, 30, 110));
    parts = Array.from({ length: count() }, () => spawn(true));
    host.addEventListener('mousemove', e => { const r = host.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    host.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw(); }).observe(host);
    const draw = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      parts.forEach((p, i) => {
        p.t += .02;
        p.y -= p.vy; p.x += p.vx + Math.sin(p.t) * .25;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000; p.x += dx * f * .06; p.y += dy * f * .06; }
        if (p.y < -10) parts[i] = spawn(false);
        const flick = .65 + Math.sin(p.t * 3) * .35;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `hsla(${p.hue},100%,70%,${p.a * flick})`);
        g.addColorStop(1, `hsla(${p.hue},100%,50%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2); ctx.fill();
      });
      requestAnimationFrame(draw);
    };
  };
  // floating embers removed on request

  /* ---------- 9. text scramble on footer and account links ---------- */
  const glyphs = 'FORSAHA—/\\_+*#';
  $$('.footer__cols a, .footer__bottom a').forEach(a => {
    const orig = a.textContent;
    let raf = null;
    a.addEventListener('mouseenter', () => {
      let f = 0; cancelAnimationFrame(raf);
      const run = () => {
        a.textContent = [...orig].map((ch, i) => (ch === ' ' || i < f / 2 ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (f++ < orig.length * 2) raf = requestAnimationFrame(run); else a.textContent = orig;
      };
      run();
    });
  });
})();
