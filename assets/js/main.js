/* ==========================================================================
   BestChoice Iron & Steel Company: interactions
   No dependencies. Everything degrades gracefully without JavaScript.
   ========================================================================== */
(() => {
  'use strict';

  const WA_NUMBER = '2348034277611';
  const STORE_KEY = 'bestchoice-quote-v1';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const openWhatsApp = (text) => {
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  /* ---------- Preloader / page ready ---------- */
  const t0 = performance.now();
  const markReady = () => {
    if (body.classList.contains('is-ready')) return;
    const wait = Math.max(0, (reduceMotion ? 0 : 1150) - (performance.now() - t0));
    setTimeout(() => {
      body.classList.remove('is-loading');
      body.classList.add('is-ready');
    }, wait);
  };
  if (document.readyState === 'complete') markReady();
  else window.addEventListener('load', markReady);
  setTimeout(markReady, 3200); // never keep visitors waiting on a slow asset

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Toasts ---------- */
  const toastStack = $('.toast-stack');
  const toast = (msg) => {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<i><svg><use href="#i-check"/></svg></i><span></span>';
    t.querySelector('span').textContent = msg;
    toastStack.appendChild(t);
    while (toastStack.children.length > 3) toastStack.firstElementChild.remove();
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 400);
    }, 2400);
  };

  /* ---------- Marquee: duplicate content for a seamless loop ---------- */
  const track = $('.marquee-track');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger');
  const menu = $('#mobileMenu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      body.classList.add('is-locked');
    } else {
      menu.classList.remove('is-open');
      body.classList.remove('is-locked');
      setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 450);
    }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    // A fully clipped element never "intersects", so clip reveals watch their parent instead.
    const clipTargets = new Map();
    const clipIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (clipTargets.get(e.target) || []).forEach((el) => el.classList.add('is-in'));
        clipIO.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });

    revealEls.forEach((el) => {
      if (el.dataset.reveal === 'clip') {
        const parent = el.parentElement;
        if (!clipTargets.has(parent)) { clipTargets.set(parent, []); clipIO.observe(parent); }
        clipTargets.get(parent).push(el);
      } else {
        io.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Active nav link ---------- */
  const navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean).forEach((s) => navIO.observe(s));
  }

  /* ---------- Scroll-lit statement (words light up as you read) ---------- */
  const statement = $('[data-scroll-words]');
  let words = [];
  if (statement && !reduceMotion) {
    const text = statement.textContent.trim().replace(/\s+/g, ' ');
    statement.setAttribute('aria-label', text);
    statement.textContent = '';
    text.split(' ').forEach((w, i, arr) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      statement.appendChild(s);
      if (i < arr.length - 1) statement.appendChild(document.createTextNode(' '));
    });
    words = $$('.w', statement);
  }
  const updateWords = () => {
    if (!words.length) return;
    const r = statement.getBoundingClientRect();
    const start = innerHeight * 0.88;
    const end = innerHeight * 0.38;
    const p = clamp((start - r.top) / (start - end + r.height * 0.5), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  };

  /* ---------- Parallax ---------- */
  const parallaxEls = reduceMotion ? [] : $$('[data-parallax]');
  const updateParallax = () => {
    if (!parallaxEls.length) return;
    const enabled = innerWidth >= 760;
    parallaxEls.forEach((el) => {
      if (!enabled) { el.style.transform = ''; return; }
      const parent = el.parentElement;
      const r = parent.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const room = Math.max(0, (el.offsetHeight - parent.offsetHeight) / 2);
      const offset = clamp(-(r.top + r.height / 2 - innerHeight / 2) * speed, -room, room);
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  };

  /* ---------- Process steps progress ---------- */
  const steps = $('[data-steps]');
  const stepEls = steps ? $$('.step', steps) : [];
  const stepsLine = steps ? $('.steps-line', steps) : null;
  const updateSteps = () => {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const p = clamp((innerHeight * 0.82 - r.top) / (innerHeight * 0.5), 0, 1);
    if (stepsLine) stepsLine.style.setProperty('--p', p.toFixed(3));
    const desktop = innerWidth > 1024;
    stepEls.forEach((s, i) => {
      const on = desktop
        ? p * stepEls.length > i + 0.1
        : s.getBoundingClientRect().top < innerHeight * 0.78;
      s.classList.toggle('is-active', on);
    });
  };

  /* ---------- Header + progress bar + scroll-driven effects ---------- */
  const header = $('#siteHeader');
  const progress = $('.scroll-progress span');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : '0');
    updateWords();
    updateParallax();
    updateSteps();
    ticking = false;
  };
  const requestScroll = () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  /* ---------- Product filters ---------- */
  const chips = $$('[data-filter]');
  const cards = $$('.product-card');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    cards.forEach((card) => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('is-hidden', !show);
      card.classList.remove('is-showing');
      if (show) {
        card.classList.add('is-in');
        void card.offsetWidth; // restart animation
        card.classList.add('is-showing');
      }
    });
  }));

  /* ==========================================================================
     Quote builder
     ========================================================================== */
  let quote = [];
  try { quote = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { quote = []; }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(quote)); } catch (e) { /* private mode */ } };
  const uid = () => Math.random().toString(36).slice(2, 10);

  const list = $('[data-quote-list]');
  const empty = $('[data-quote-empty]');
  const drawer = $('#quoteDrawer');
  const scrim = $('.drawer-scrim');
  const pill = $('[data-quote-pill]');

  const bump = () => {
    $$('.quote-count').forEach((el) => {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    });
  };

  const renderQuote = () => {
    list.innerHTML = '';
    quote.forEach((item) => {
      const li = document.createElement('li');
      li.innerHTML =
        '<div class="qi-name"></div>' +
        '<button class="qi-remove" type="button"><svg><use href="#i-trash"/></svg></button>' +
        '<label class="qi-qty"><span>Qty</span><input type="text" placeholder="e.g. 50 lengths, 20 bags"></label>';
      const nameEl = $('.qi-name', li);
      nameEl.textContent = item.name;
      if (item.note) {
        const n = document.createElement('span');
        n.className = 'qi-note';
        n.textContent = item.note;
        nameEl.appendChild(n);
      }
      const rm = $('.qi-remove', li);
      rm.setAttribute('aria-label', `Remove ${item.name}`);
      rm.addEventListener('click', () => removeItem(item.id));
      const input = $('input', li);
      input.value = item.qty || '';
      input.setAttribute('aria-label', `Quantity for ${item.name}`);
      input.addEventListener('input', () => { item.qty = input.value; save(); });
      list.appendChild(li);
    });

    const count = quote.length;
    empty.hidden = count > 0;
    drawer.classList.toggle('is-empty', count === 0);
    $$('[data-quote-count]').forEach((el) => { el.textContent = count; });
    $$('[data-quote-word]').forEach((el) => { el.textContent = count === 1 ? 'item' : 'items'; });
    pill.classList.toggle('is-visible', count > 0 && !drawer.classList.contains('is-open'));

    $$('[data-add]').forEach((btn) => {
      const added = quote.some((i) => i.name === btn.dataset.add && !i.note);
      btn.classList.toggle('is-added', added);
      btn.setAttribute('aria-pressed', String(added));
      $('span', btn).textContent = added ? 'Added to quote' : 'Add to quote';
      $('use', btn).setAttribute('href', added ? '#i-check' : '#i-plus');
    });
  };

  const addItem = (name, qty = '', note = '') => {
    const existing = quote.find((i) => i.name === name && i.note === note);
    if (existing) { if (qty) existing.qty = qty; }
    else quote.push({ id: uid(), name, qty, note });
    save();
    renderQuote();
    bump();
  };
  const removeItem = (id) => {
    quote = quote.filter((i) => i.id !== id);
    save();
    renderQuote();
  };

  $$('[data-add]').forEach((btn) => btn.addEventListener('click', () => {
    const name = btn.dataset.add;
    const existing = quote.find((i) => i.name === name && !i.note);
    if (existing) {
      removeItem(existing.id);
      toast(`${name} removed from your quote`);
    } else {
      addItem(name);
      toast(`${name} added to your quote`);
    }
  }));

  let lastFocus = null;
  const openQuote = () => {
    lastFocus = document.activeElement;
    if (!menu.hidden) setMenu(false);
    scrim.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      scrim.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    body.classList.add('is-locked');
    pill.classList.remove('is-visible');
    setTimeout(() => drawer.focus(), 60);
  };
  const closeQuote = () => {
    scrim.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-locked');
    setTimeout(() => { scrim.hidden = true; }, 450);
    renderQuote();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  $$('[data-open-quote]').forEach((b) => b.addEventListener('click', openQuote));
  $$('[data-close-quote]').forEach((b) => b.addEventListener('click', closeQuote));

  // Keep keyboard focus inside the open drawer
  drawer.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = $$('button, a[href], input, select, textarea', drawer).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === drawer)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('is-open')) closeQuote();
    else if (burger.getAttribute('aria-expanded') === 'true') setMenu(false);
  });

  $('[data-quote-clear]').addEventListener('click', () => {
    quote = [];
    save();
    renderQuote();
    toast('Quote cleared');
  });

  $('[data-quote-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!quote.length) return;
    const f = e.currentTarget.elements;
    const name = f.qname.value.trim();
    const loc = f.qlocation.value.trim();
    const lines = quote.map((i, n) => `${n + 1}. ${i.name}${i.note ? ` (${i.note})` : ''}${i.qty ? ` - ${i.qty}` : ''}`);
    let msg = `Hello BestChoice Iron & Steel Company,\n\nI would like a quotation for the following:\n\n${lines.join('\n')}\n`;
    if (name) msg += `\nName: ${name}`;
    if (loc) msg += `\nDelivery location: ${loc}`;
    msg += '\n\nThank you.';
    openWhatsApp(msg);
  });

  renderQuote();

  /* ==========================================================================
     Material estimator
     ========================================================================== */
  const fmt = (n, d = 0) => Number(n).toLocaleString('en-NG', { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = (el) => { const v = parseFloat(el.value); return Number.isFinite(v) && v > 0 ? v : 0; };
  const setText = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };

  // Tabs
  const tabWrap = $('.calc-tabs');
  const tabs = $$('[role="tab"]', tabWrap);
  const selectTab = (idx, focus) => {
    tabs.forEach((t, j) => {
      const on = j === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
    });
    tabWrap.dataset.active = String(idx);
    if (focus) tabs[idx].focus();
  };
  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectTab(idx));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab((idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length, true);
      }
    });
  });
  selectTab(0);

  // Iron rods: weight per metre = D² / 162 (D in mm)
  let rodSize = 12;
  let rodMode = 'lengths';
  let rodSummary = null;
  const rodQty = $('[data-rod-qty]');
  const rodLen = $('[data-rod-length]');

  const calcRods = () => {
    const kgm = (rodSize * rodSize) / 162;
    const L = num(rodLen) || 12;
    const kgl = kgm * L;
    const lpt = kgl > 0 ? Math.floor(1000 / kgl) : 0;
    const q = num(rodQty);
    const weight = (kg) => (kg >= 1000 ? `${fmt(kg / 1000, 2)} t` : `${fmt(kg, kg < 100 ? 1 : 0)} kg`);

    let qtyText;
    if (rodMode === 'lengths') {
      const kg = q * kgl;
      setText('[data-rod-main-label]', 'Total weight');
      setText('[data-rod-main]', weight(kg));
      qtyText = `${fmt(q)} lengths (approx. ${weight(kg)})`;
    } else {
      const lengths = kgl > 0 ? Math.ceil((q * 1000) / kgl) : 0;
      setText('[data-rod-main-label]', 'Lengths needed');
      setText('[data-rod-main]', `${fmt(lengths)} lengths`);
      qtyText = `${fmt(q, q % 1 ? 2 : 0)} ${q === 1 ? 'tonne' : 'tonnes'} (approx. ${fmt(lengths)} lengths)`;
    }
    setText('[data-rod-kgm]', `${fmt(kgm, 3)} kg`);
    setText('[data-rod-kgl]', `${fmt(kgl, 2)} kg`);
    setText('[data-rod-lpt]', fmt(lpt));
    rodSummary = { note: `${rodSize}mm, ${fmt(L, L % 1 ? 1 : 0)}m lengths`, qty: qtyText, valid: q > 0 };
  };

  $$('[data-rod-sizes] button').forEach((b) => b.addEventListener('click', () => {
    rodSize = Number(b.dataset.size);
    $$('[data-rod-sizes] button').forEach((x) => x.classList.toggle('is-active', x === b));
    calcRods();
  }));
  $$('[data-rod-mode] button').forEach((b) => b.addEventListener('click', () => {
    if (rodMode === b.dataset.mode) return;
    rodMode = b.dataset.mode;
    $$('[data-rod-mode] button').forEach((x) => x.classList.toggle('is-active', x === b));
    const tonnes = rodMode === 'tonnes';
    setText('[data-rod-qty-label]', tonnes ? 'Tonnage (t)' : 'Number of lengths');
    rodQty.step = tonnes ? '0.1' : '1';
    rodQty.value = tonnes ? '1' : '100';
    calcRods();
  }));
  [rodQty, rodLen].forEach((el) => el.addEventListener('input', calcRods));
  $('[data-rod-add]').addEventListener('click', () => {
    if (!rodSummary || !rodSummary.valid) { toast('Enter a quantity first'); rodQty.focus(); return; }
    addItem('Iron Rods', rodSummary.qty, rodSummary.note);
    toast(`${rodSize}mm iron rods added to your quote`);
  });

  // Concrete: dry volume = wet x 1.54, cement density 1440 kg/m³, 50kg bags
  let conSummary = null;
  const conInputs = ['[data-con-l]', '[data-con-w]', '[data-con-t]', '[data-con-mix]', '[data-con-waste]'].map((s) => $(s));
  const calcConcrete = () => {
    const [lEl, wEl, tEl, mixEl, wasteEl] = conInputs;
    const wet = num(lEl) * num(wEl) * (num(tEl) / 1000) * (wasteEl.checked ? 1.05 : 1);
    const [c, s, a] = mixEl.value.split(':').map(Number);
    const sum = c + s + a;
    const dry = wet * 1.54;
    const bags = Math.ceil(((dry * c) / sum) * 1440 / 50);
    const sand = (dry * s) / sum;
    const granite = (dry * a) / sum;

    setText('[data-con-cement]', `${fmt(bags)} bags`);
    setText('[data-con-vol]', `${fmt(wet, 2)} m³`);
    $('[data-con-sand]').innerHTML = `${fmt(sand, 1)} m³<em>approx. ${fmt(sand * 1.6, 1)} t</em>`;
    $('[data-con-granite]').innerHTML = `${fmt(granite, 1)} m³<em>approx. ${fmt(granite * 1.5, 1)} t</em>`;
    conSummary = { bags, sand, granite, wet, mix: `${c}:${s}:${a}`, valid: wet > 0 };
  };
  conInputs.forEach((el) => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', calcConcrete));
  $('[data-con-add]').addEventListener('click', () => {
    if (!conSummary || !conSummary.valid) { toast('Enter your slab dimensions first'); return; }
    const note = `for ${fmt(conSummary.wet, 1)} m³ of ${conSummary.mix} concrete`;
    addItem('Cement (50kg bags)', `${fmt(conSummary.bags)} bags`, note);
    addItem('Sharp Sand', `approx. ${fmt(conSummary.sand, 1)} m³ (${fmt(conSummary.sand * 1.6, 1)} t)`, note);
    addItem('Granite', `approx. ${fmt(conSummary.granite, 1)} m³ (${fmt(conSummary.granite * 1.5, 1)} t)`, note);
    toast('Cement, sand and granite added to your quote');
  });

  calcRods();
  calcConcrete();

  /* ---------- FAQ accordion ---------- */
  const triggers = $$('.acc-trigger');
  triggers.forEach((btn, i) => {
    const panel = btn.nextElementSibling;
    const id = `faq-panel-${i}`;
    panel.id = id;
    btn.setAttribute('aria-controls', id);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      triggers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- Copy phone number ---------- */
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      toast('Phone number copied');
    } catch (err) {
      toast('Our number: 0803 427 7611');
    }
  }));

  /* ---------- Enquiry form -> WhatsApp ---------- */
  const form = $('#enquiryForm');
  if (form) {
    const err = $('.form-error', form);
    const els = form.elements;
    $$('input, select, textarea', form).forEach((el) => el.addEventListener('input', () => {
      el.closest('.float').classList.remove('is-invalid');
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => els[n].value.trim();
      const bad = [];
      ['name', 'phone', 'product'].forEach((n) => {
        const ok = v(n) !== '' && (n !== 'phone' || v(n).replace(/\D/g, '').length >= 7);
        els[n].closest('.float').classList.toggle('is-invalid', !ok);
        if (!ok) bad.push(els[n]);
      });
      if (bad.length) {
        err.hidden = false;
        err.textContent = 'Please add your name, a valid phone number and the product you need.';
        bad[0].focus();
        return;
      }
      err.hidden = true;
      let msg = `Hello BestChoice Iron & Steel Company,\n\nMy name is ${v('name')}.\nPhone: ${v('phone')}\nProduct: ${v('product')}`;
      if (v('quantity')) msg += `\nQuantity: ${v('quantity')}`;
      if (v('location')) msg += `\nDelivery location: ${v('location')}`;
      if (v('message')) msg += `\n\n${v('message')}`;
      msg += '\n\nPlease send me a quotation. Thank you.';
      openWhatsApp(msg);
    });
  }

  /* ---------- Pointer niceties (desktop only) ---------- */
  if (finePointer) {
    // Spotlight glow that follows the cursor on cards
    $$('.spot').forEach((card) => card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));

    // Magnetic buttons
    if (!reduceMotion) {
      $$('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.16;
          const y = (e.clientY - r.top - r.height / 2) * 0.3;
          btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
      });
    }

    // Floating image preview on the "Who we supply" list
    const preview = $('.sector-preview');
    const sectorList = $('[data-sectors]');
    if (preview && sectorList) {
      const img = $('img', preview);
      let tx = 0; let ty = 0; let cx = 0; let cy = 0; let raf = 0; let on = false;
      const loop = () => {
        cx += (tx - cx) * 0.15;
        cy += (ty - cy) * 0.15;
        preview.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${clamp((tx - cx) * 0.04, -6, 6).toFixed(2)}deg)`;
        raf = on || Math.abs(tx - cx) > 0.5 ? requestAnimationFrame(loop) : 0;
      };
      $$('.sector', sectorList).forEach((row) => {
        row.addEventListener('pointerenter', () => {
          if (img.getAttribute('src') !== row.dataset.img) img.src = row.dataset.img;
        });
      });
      sectorList.addEventListener('pointerenter', (e) => {
        on = true;
        cx = tx = e.clientX + 190;
        cy = ty = e.clientY;
        preview.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      sectorList.addEventListener('pointermove', (e) => {
        tx = e.clientX + 190;
        ty = e.clientY;
      });
      sectorList.addEventListener('pointerleave', () => {
        on = false;
        preview.classList.remove('is-on');
      });
    }
  }
})();
