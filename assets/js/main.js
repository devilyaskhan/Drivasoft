(() => {
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.main-nav');
  const toggle = document.querySelector('.hamburger');
  const mobile = () => window.matchMedia('(max-width:760px)').matches;
  const setMenu = open => {
    nav?.classList.toggle('mobile-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.querySelectorAll('.nav-trigger').forEach(btn => {
    btn.addEventListener('click', e => {
      const parent = btn.closest('.nav-item');
      const isDirectLink = btn.matches('a.nav-trigger--link[href]');
      const isOpen = parent?.classList.contains('open');

      // Direct nav links: navigate/reload to their page directly.
      if (isDirectLink) {
        const href = btn.getAttribute('href');
        if (href) {
          const target = new URL(href, window.location.href);
          const current = new URL(window.location.href);
          const samePath = target.pathname.replace(/\/+$/, '') === current.pathname.replace(/\/+$/, '');
          const sameSearch = target.search === current.search;
          if (samePath && sameSearch && !target.hash) {
            e.preventDefault();
            window.location.reload();
            return;
          }
        }
        document.querySelectorAll('.nav-item.open').forEach(item => { item.classList.remove('open'); item.querySelector('.nav-trigger')?.setAttribute('aria-expanded','false'); });
        if (mobile()) setMenu(false);
        return; // allow default navigation
      }

      e.preventDefault();
      // Close all dropdowns first
      document.querySelectorAll('.nav-item.open').forEach(item => {
        item.classList.remove('open');
        const t = item.querySelector('.nav-trigger');
        t?.setAttribute('aria-expanded','false');
      });
      // Toggle: if it was open, leave it closed (and blur to defeat :focus-within)
      if (isOpen) {
        btn.blur();
        parent?.classList.remove('open');
        btn.setAttribute('aria-expanded','false');
      } else if (parent) {
        parent.classList.add('open');
        btn.setAttribute('aria-expanded','true');
      }
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-item')) document.querySelectorAll('.nav-item.open').forEach(item => { item.classList.remove('open'); item.querySelector('.nav-trigger')?.setAttribute('aria-expanded','false'); });
    if (mobile() && nav?.classList.contains('mobile-open') && !e.target.closest('.main-nav') && !e.target.closest('.hamburger')) setMenu(false);
  });

  // Main nav links (including any dropdown links): real navigation.
  nav?.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('javascript:')) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // allow new-tab etc.
      const target = new URL(href, window.location.href);
      const current = new URL(window.location.href);
      const samePath = target.pathname.replace(/\/+$/, '') === current.pathname.replace(/\/+$/, '');
      const sameSearch = target.search === current.search;
      if (samePath && sameSearch) {
        // Same page: close menus and allow normal hash/refresh-less behavior.
        document.querySelectorAll('.nav-item.open').forEach(item => { item.classList.remove('open'); item.querySelector('.nav-trigger')?.setAttribute('aria-expanded','false'); });
        if (mobile()) setMenu(false);
        if (target.hash) {
          // let browser handle in-page anchor; close menu only
          return;
        }
        // same page, no hash: do a normal navigation to the URL (no forced reload hack)
        return;
      }
      // Different page: let normal navigation happen, just close menus.
      document.querySelectorAll('.nav-item.open').forEach(item => { item.classList.remove('open'); item.querySelector('.nav-trigger')?.setAttribute('aria-expanded','false'); });
      if (mobile()) setMenu(false);
    });
  });
  window.addEventListener('resize', () => { if (!mobile()) setMenu(false); });
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader(); window.addEventListener('scroll', updateHeader, {passive:true});

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target);} }), {threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealItems.forEach(el => io.observe(el));
  } else revealItems.forEach(el => el.classList.add('in-view'));

  document.querySelectorAll('.faq-question').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item') || btn.parentElement;
    const answer = item ? item.querySelector('.faq-answer') : btn.nextElementSibling;
    const open = btn.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-item').forEach(i => {
      const q = i.querySelector('.faq-question');
      const a = i.querySelector('.faq-answer');
      if (q) q.setAttribute('aria-expanded', 'false');
      if (a) a.style.maxHeight = '0px';
      i.classList.remove('open');
    });
    if (!open && answer) {
      btn.setAttribute('aria-expanded', 'true');
      item.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  }));

  const countEls = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && countEls.length) {
    const counters = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = Number(el.dataset.count), suffix = el.dataset.suffix || '', start = performance.now(), duration = 1300;
      const step = now => { const t = Math.min(1,(now-start)/duration), eased=1-Math.pow(1-t,3); el.textContent = `${Math.round(target*eased).toLocaleString()}${suffix}`; if(t<1) requestAnimationFrame(step); };
      requestAnimationFrame(step); counters.unobserve(el);
    }), {threshold:.6});
    countEls.forEach(el => counters.observe(el));
  }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(btn => btn.classList.remove('active')); button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-category]').forEach(card => card.hidden = filter !== 'all' && card.dataset.category !== filter);
  }));
  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form); const subject = encodeURIComponent(`Drivasoft project inquiry — ${d.get('name')}`);
    const body = encodeURIComponent(`Name: ${d.get('name')}\nEmail: ${d.get('email')}\nProject type: ${d.get('service')}\n\n${d.get('message')}`);
    const status = form.querySelector('.form-status');
    if(status){status.style.display='block';status.textContent='Your email app is opening with your project details. You can review and send the message there.';}
    window.location.href = `mailto:hello@drivasoft.com?subject=${subject}&body=${body}`;
  });
  // Lightweight image fallback in case a local asset is moved.
  document.querySelectorAll('img').forEach(img => img.addEventListener('error', () => { img.style.background='linear-gradient(135deg,#111827,#111827)'; img.removeAttribute('src'); }, {once:true}));

  // Scroll-pinned staggered card reveal for Our Services.
  const stage = document.querySelector('.services-scroll-stage');
  const sticky = stage?.querySelector('.services-sticky');
  const srvCards = stage ? Array.from(stage.querySelectorAll('.srv-card')) : [];
  if (stage && sticky && srvCards.length) {
    const starts = [0, 0.16, 0.38, 0.60];
    const ends = [0.26, 0.48, 0.70, 0.92];
    const offsets = [90, 300, 340, 380];
    const baseOpacities = [0.45, 0, 0, 0];
    const compact = () => window.matchMedia('(max-width: 960px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let targetProgress = 0;
    let currentProgress = 0;
    let rafId = 0;

    const getProgress = () => {
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 84;
      const travel = Math.max(1, stage.offsetHeight - sticky.offsetHeight);
      return Math.min(1, Math.max(0, (-stage.getBoundingClientRect().top + stickyTop) / travel));
    };

    const applyProgress = progress => {
      srvCards.forEach((card, i) => {
        const s = starts[i] ?? 0;
        const e = ends[i] ?? 1;
        const raw = Math.min(1, Math.max(0, (progress - s) / (e - s)));
        const eased = 1 - Math.pow(1 - raw, 3);
        const y = (offsets[i] ?? 300) * (1 - eased);
        const baseOp = baseOpacities[i] ?? 0;
        const opacity = baseOp + (1 - baseOp) * eased;
        card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        card.style.opacity = opacity.toFixed(3);
      });
    };

    const tick = () => {
      rafId = 0;
      if (compact()) {
        srvCards.forEach(card => { card.style.transform = ''; card.style.opacity = ''; });
        return;
      }
      const diff = targetProgress - currentProgress;
      currentProgress = Math.abs(diff) < 0.0008 ? targetProgress : currentProgress + diff * 0.11;
      applyProgress(currentProgress);
      if (currentProgress !== targetProgress) rafId = requestAnimationFrame(tick);
    };

    const onScrollOrResize = () => {
      targetProgress = getProgress();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    targetProgress = currentProgress = getProgress();
    if (!compact()) applyProgress(currentProgress);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
  }

  // Why Choose Us expanding horizontal cards.
  const whyGrid = document.querySelector('.why-grid');
  const whyCards = whyGrid ? Array.from(whyGrid.querySelectorAll('.why-card')) : [];
  if (whyGrid && whyCards.length) {
    const activateWhy = card => {
      whyCards.forEach(c => c.classList.toggle('is-active', c === card));
    };
    whyCards.forEach(card => {
      card.addEventListener('mouseenter', () => activateWhy(card));
      card.addEventListener('focusin', () => activateWhy(card));
      card.addEventListener('click', () => activateWhy(card));
    });
    whyGrid.addEventListener('mouseleave', () => activateWhy(whyCards[0]));
  }

  // Interactive 3D Global Trust Network Globe.
  const globeStage = document.querySelector('.globe-stage');
  const globeCanvas = globeStage?.querySelector('.globe-canvas');
  const globeBadges = globeStage ? Array.from(globeStage.querySelectorAll('.globe-badge')) : [];
  if (globeStage && globeCanvas) {
    const ctx = globeCanvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pts = [];
    const N = 46;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
    }
    const edges = [];
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, dz = pts[i].z - pts[j].z;
        if (dx * dx + dy * dy + dz * dz < 0.56) edges.push([i, j]);
      }
    }
    const badgeCoords = globeBadges.map(el => {
      const lat = (Number(el.dataset.lat) || 0) * Math.PI / 180;
      const lon = (Number(el.dataset.lon) || 0) * Math.PI / 180;
      return {
        el,
        x: Math.cos(lat) * Math.cos(lon),
        y: Math.sin(lat),
        z: Math.cos(lat) * Math.sin(lon)
      };
    });

    let rotY = 0.4;
    let rotX = 0.18;
    let velY = 0.0022;
    let velX = 0;
    let hoverBiasX = 0;
    let hoverBiasY = 0;
    let isHovered = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let size = 540;

    const resizeGlobe = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = globeStage.getBoundingClientRect();
      size = Math.max(260, rect.width || 540);
      globeCanvas.width = size * dpr;
      globeCanvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (p, rx, ry, radius, cx, cy) => {
      const cy1 = Math.cos(ry), sy1 = Math.sin(ry);
      const x1 = p.x * cy1 + p.z * sy1;
      const z1 = -p.x * sy1 + p.z * cy1;
      const cx1 = Math.cos(rx), sx1 = Math.sin(rx);
      const y2 = p.y * cx1 - z1 * sx1;
      const z2 = p.y * sx1 + z1 * cx1;
      const persp = 3.2 / (3.2 - z2);
      return { x: cx + x1 * radius * persp, y: cy - y2 * radius * persp, z: z2, persp };
    };

    const drawGlobe = () => {
      if (!dragging) {
        const baseVelY = isHovered ? hoverBiasY : 0.0022;
        velY += (baseVelY - velY) * 0.05;
        rotY += velY;
        const targetRx = isHovered ? 0.18 + hoverBiasX : 0.18;
        rotX += (targetRx - rotX) * 0.05 + velX;
        velX *= 0.9;
      }

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const radius = size * 0.37;
      const projected = pts.map(p => project(p, rotX, rotY, radius, cx, cy));

      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = projected[i], b = projected[j];
        const depth = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.05, Math.min(0.32, (depth + 1) * 0.14 + 0.05));
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const p of projected) {
        const front = Math.max(0, (p.z + 1) * 0.5);
        const r = 1.3 + front * 2.1;
        const alpha = 0.18 + front * 0.72;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      const badgeRadius = radius * 1.03;
      for (const b of badgeCoords) {
        const pos = project(b, rotX, rotY, badgeRadius, cx, cy);
        const depthNorm = (pos.z + 1) * 0.5;
        const scale = 0.68 + depthNorm * 0.36;
        const opacity = 0.28 + depthNorm * 0.72;
        b.el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        b.el.style.opacity = opacity.toFixed(3);
        b.el.style.zIndex = String(Math.round(depthNorm * 20));
      }

      if (!reduced) requestAnimationFrame(drawGlobe);
    };

    globeStage.addEventListener('pointerenter', () => { isHovered = true; });
    globeStage.addEventListener('pointerleave', () => { isHovered = false; dragging = false; globeStage.classList.remove('is-dragging'); });
    globeStage.addEventListener('pointermove', e => {
      const rect = globeStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      hoverBiasY = nx * 0.012;
      hoverBiasX = -ny * 0.35;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        rotY += dx * 0.007;
        rotX = Math.max(-0.9, Math.min(0.9, rotX - dy * 0.007));
        velY = dx * 0.003;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    globeStage.addEventListener('pointerdown', e => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      globeStage.classList.add('is-dragging');
    });
    window.addEventListener('pointerup', () => {
      if (dragging) {
        dragging = false;
        globeStage.classList.remove('is-dragging');
      }
    });

    resizeGlobe();
    window.addEventListener('resize', resizeGlobe, { passive: true });
    drawGlobe();
  }

  // Subtle depth scale + upward reveal for sticky stacking portfolio cards (desktop + mobile).
  const pfCards = Array.from(document.querySelectorAll('.pf-card'));
  if (pfCards.length) {
    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pfRaf = 0;
    const updatePfScale = () => {
      pfRaf = 0;
      if (reduceMotion()) {
        pfCards.forEach(c => { c.style.transform = ''; c.style.opacity = ''; });
        return;
      }
      const isMobile = window.matchMedia('(max-width: 960px)').matches;
      const vh = window.innerHeight || 1;
      pfCards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        // gentle upward reveal as card enters viewport (especially on mobile)
        const revealStart = vh * 0.92;
        const revealEnd = vh * 0.62;
        const pIn = Math.min(1, Math.max(0, (revealStart - rect.top) / Math.max(1, revealStart - revealEnd)));
        const lift = (1 - pIn) * (isMobile ? 22 : 10);
        const fade = 0.72 + (pIn * 0.28);
        card.style.opacity = fade.toFixed(3);

        const next = pfCards[i + 1];
        if (!next) { card.style.transform = `translateY(${lift.toFixed(2)}px) scale(1)`; return; }
        const cardTop = rect.top;
        const nextTop = next.getBoundingClientRect().top;
        const dist = Math.max(1, nextTop - cardTop);
        const range = isMobile ? 340 : 460;
        const t = Math.min(1, Math.max(0, 1 - dist / range));
        const maxShrink = isMobile ? 0.03 : 0.045;
        const scale = 1 - t * maxShrink;
        card.style.transform = `translateY(${lift.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      });
    };
    const schedulePf = () => { if (!pfRaf) pfRaf = requestAnimationFrame(updatePfScale); };
    updatePfScale();
    window.addEventListener('scroll', schedulePf, { passive: true });
    window.addEventListener('resize', schedulePf, { passive: true });
  }


  // Industries sticky-scroll showcase
  (function(){
    const section = document.getElementById('industries');
    if (!section) return;
    const tabs = Array.from(section.querySelectorAll('.industry-tab'));
    const img = document.getElementById('industryImage');
    const kicker = document.getElementById('industryKicker');
    const desc = document.getElementById('industryDescription');
    const bar = document.getElementById('industryProgressBar');
    const data = [
      { name:'Education', img:'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80', alt:'Students using digital learning technology in a modern classroom', desc:'Modernize education systems with AI powered Learning Management Systems (LMS), customized e-learning platforms, mobile learning apps, school and campus management software, virtual classrooms, communication and collaboration tools and more.' },
      { name:'Healthcare', img:'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80', alt:'Healthcare professional using digital medical technology', desc:"Whether you're a private clinic, a multi-branch and multi-location hospital, a hospice or a telemedicine provider, benefit from data-driven digital solutions that help improve clinical workflows and patient care. Get custom Hospital Management Systems (HMS), patient portals, medical billing and claims software, Remote Patient Monitoring (RPM) and more." },
      { name:'E-commerce', img:'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80', alt:'Online shopping and e-commerce technology experience', desc:'Scale your online retail business with custom storefronts, headless commerce architectures, AI-powered product recommendations, multi-vendor marketplaces, secure payment gateways, and automated inventory management systems.' },
      { name:'FinTech', img:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80', alt:'Financial analytics dashboard and fintech data visualization', desc:'Build secure, compliant, and high-performance financial applications including digital banking platforms, payment processing solutions, wealth management dashboards, automated underwriting, and real-time fraud detection tools.' },
      { name:'Manufacturing', img:'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80', alt:'Smart manufacturing facility with digital technology', desc:'Optimize production lines and supply chains with smart factory IoT dashboards, predictive maintenance systems, ERP integrations, quality assurance automation, and real-time inventory tracking software.' },
      { name:'SaaS – Software', img:'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80', alt:'SaaS software analytics dashboard on screen', desc:'Launch and scale cloud-native multi-tenant SaaS products with robust subscription billing, role-based access control, intuitive analytics dashboards, seamless API integrations, and high-availability architecture.' },
      { name:'Transportation & Logistics', img:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80', alt:'Logistics warehouse and transportation operations', desc:'Streamline fleet operations and global supply chains with real-time GPS tracking, AI route optimization, warehouse management systems (WMS), automated dispatch portals, and predictive delivery analytics.' }
    ];
    let active = 0;
    let locked = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setActive(index, opts){
      const i = Math.max(0, Math.min(data.length - 1, index));
      if (i === active && !(opts && opts.force)) return;
      active = i;
      tabs.forEach((t, idx) => {
        const on = idx === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-current', on ? 'true' : 'false');
      });
      const d = data[i];
      if (kicker) kicker.textContent = d.name;
      if (desc) desc.textContent = d.desc;
      if (bar) bar.style.width = (((i + 1) / data.length) * 100) + '%';
      if (img && d.img) {
        const swap = () => { img.src = d.img; img.alt = d.alt; img.classList.remove('is-swapping'); };
        if (reduce) { swap(); }
        else {
          img.classList.add('is-swapping');
          const next = new Image();
          next.onload = () => { img.src = d.img; img.alt = d.alt; requestAnimationFrame(() => img.classList.remove('is-swapping')); };
          next.onerror = () => { img.classList.remove('is-swapping'); };
          next.src = d.img;
          setTimeout(() => { if (img.classList.contains('is-swapping')) { img.src = d.img; img.alt = d.alt; img.classList.remove('is-swapping'); } }, 220);
        }
      }
      section.querySelectorAll('.industry-acc-item').forEach((el, idx) => {
        const on = idx === i;
        el.classList.toggle('open', on);
        const btn = el.querySelector('.industry-acc-btn');
        const panel = el.querySelector('.industry-acc-panel');
        if (btn) btn.setAttribute('aria-expanded', String(on));
        if (panel) panel.style.maxHeight = on ? (panel.scrollHeight + 'px') : null;
      });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        locked = true;
        setActive(i);
        if (window.innerWidth > 980) {
          const rect = section.getBoundingClientRect();
          const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
          const sectionTop = rect.top + scrollTop;
          const maxScroll = section.offsetHeight - window.innerHeight;
          const target = sectionTop + (maxScroll * (i / (data.length - 1)));
          window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
        }
        setTimeout(() => { locked = false; }, 400);
      });
    });

    const acc = document.getElementById('industriesAccordion');
    if (acc) {
      acc.innerHTML = data.map((d, i) => `
        <div class="industry-acc-item ${i===0?'open':''}">
          <button type="button" class="industry-acc-btn" aria-expanded="${i===0?'true':'false'}" data-index="${i}">
            <span class="industry-acc-name">${d.name}</span>
            <span class="industry-acc-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9l6 6 6-6"/></svg></span>
          </button>
          <div class="industry-acc-panel" style="${i===0?'max-height:400px':''}">
            <div class="industry-acc-inner">
              <img class="industry-acc-img" src="${d.img}" alt="${d.alt}" loading="lazy">
              <p>${d.desc}</p>
              <a class="industries-cta" href="contact.html">Learn More <span aria-hidden="true">&#8599;</span></a>
            </div>
          </div>
        </div>`).join('');
      acc.querySelectorAll('.industry-acc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.index);
          const item = btn.closest('.industry-acc-item');
          const isOpen = !!item?.classList.contains('open');
          // Mobile-only: allow tapping the already-open accordion item to close it.
          if (window.innerWidth <= 980 && isOpen) {
            item.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            const panel = item.querySelector('.industry-acc-panel');
            if (panel) panel.style.maxHeight = '0px';
            active = -1; // allow reopening the same item on next tap
            return;
          }
          setActive(idx, { force: window.innerWidth <= 980 });
        });
      });
    }

    function onScroll(){
      if (locked) return;
      if (window.innerWidth <= 980) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const progressed = Math.min(Math.max(-rect.top, 0), total);
      const ratio = progressed / total;
      const idx = Math.min(data.length - 1, Math.floor(ratio * data.length + 0.0001));
      setActive(idx);
    }

    setActive(0, {force:true});
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { if (window.innerWidth > 980) onScroll(); });
  })();


  // About page: journey carousel (interactive timeline + drag/scroll + clickable cards)
  (function(){
    const track = document.getElementById('journeyTrack');
    const viewport = document.getElementById('journeyViewport') || (track ? track.parentElement : null);
    const dotsWrap = document.getElementById('journeyDots');
    const prev = document.getElementById('journeyPrev');
    const next = document.getElementById('journeyNext');
    const fill = document.getElementById('journeyFill');
    if (!track || !viewport) return;
    const cards = Array.from(track.querySelectorAll('.about-journey-card'));
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.about-journey-dot')) : [];
    let index = Math.max(0, cards.findIndex(c => c.classList.contains('is-active')));
    if (index < 0) index = 0;

    function ensureSpacers(){
      let start = track.querySelector('.about-journey-spacer-start');
      let end = track.querySelector('.about-journey-spacer-end');
      if (!start) {
        start = document.createElement('div');
        start.className = 'about-journey-spacer about-journey-spacer-start';
        start.setAttribute('aria-hidden', 'true');
        track.insertBefore(start, track.firstChild);
      }
      if (!end) {
        end = document.createElement('div');
        end.className = 'about-journey-spacer about-journey-spacer-end';
        end.setAttribute('aria-hidden', 'true');
        track.appendChild(end);
      }
      return { start, end };
    }

    function render(){
      const { start, end } = ensureSpacers();
      cards.forEach((c,i)=>{
        const active = i === index;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-current', active ? 'true' : 'false');
      });
      dots.forEach((d,i)=> {
        const active = i === index;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (fill) {
        const pct = cards.length > 1 ? (index / (cards.length - 1)) * 100 : 100;
        fill.style.width = pct + '%';
      }
      const card = cards[index];
      if (!card) return;
      const vw = viewport.clientWidth;
      const cardW = card.offsetWidth;
      // Spacer allows first/last card to center fully (and keeps scaled/glow edges visible)
      // subtract track gap (28px) because flex gap adds space around spacer elements
      const gap = 28;
      const spacer = Math.max(12, Math.round((vw - cardW) / 2 - gap));
      start.style.flex = `0 0 ${spacer}px`;
      end.style.flex = `0 0 ${spacer}px`;
      // measure after spacer sizing
      const cardLeft = card.offsetLeft;
      const target = cardLeft - (vw - cardW) / 2;
      const max = Math.max(0, track.scrollWidth - vw);
      const clamped = Math.max(0, Math.min(max, target));
      track.style.transform = `translateX(${-clamped}px)`;
    }
    function goTo(i){
      index = Math.max(0, Math.min(cards.length - 1, i));
      render();
    }
    function go(dir){ goTo(index + dir); }

    if (prev) prev.addEventListener('click', ()=>go(-1));
    if (next) next.addEventListener('click', ()=>go(1));
    dots.forEach((d,i)=> d.addEventListener('click', ()=>goTo(i)));
    cards.forEach((card,i)=>{
      card.addEventListener('click', ()=>goTo(i));
      card.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); goTo(i); } });
    });

    // Drag / swipe
    let dragging = false, startX = 0, startIndex = 0, moved = false;
    viewport.addEventListener('pointerdown', (e)=>{
      if (e.target.closest('button,a,input,textarea')) return;
      dragging = true; moved = false; startX = e.clientX; startIndex = index;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture && viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', (e)=>{
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 8) moved = true;
    });
    function endDrag(e){
      if (!dragging) return;
      const dx = e.clientX - startX;
      dragging = false;
      viewport.classList.remove('is-dragging');
      if (moved && Math.abs(dx) > 50) {
        goTo(startIndex + (dx < 0 ? 1 : -1));
      }
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', ()=>{ dragging=false; viewport.classList.remove('is-dragging'); });

    // Wheel/trackpad horizontal scroll to change milestone
    let wheelLock = false;
    viewport.addEventListener('wheel', (e)=>{
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 20 || wheelLock) return;
      e.preventDefault();
      wheelLock = true;
      go(delta > 0 ? 1 : -1);
      setTimeout(()=>{ wheelLock = false; }, 420);
    }, { passive: false });

    window.addEventListener('resize', render);
    render();
  })();

  // About page: testimonial slider
  (function(){
    const slider = document.getElementById('aboutTestimonialSlider');
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll('.about-t-slide'));
    const prev = document.getElementById('aboutTPrev');
    const next = document.getElementById('aboutTNext');
    if (!slides.length) return;
    let index = 0;
    function render(){
      slides.forEach((s,i)=>s.classList.toggle('is-active', i===index));
    }
    function go(dir){ index = (index + dir + slides.length) % slides.length; render(); }
    if (prev) prev.addEventListener('click', ()=>go(-1));
    if (next) next.addEventListener('click', ()=>go(1));
    // read more toggle
    slider.querySelectorAll('.about-t-more').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const p = btn.closest('.about-t-quote');
        if (!p) return;
        p.classList.toggle('is-expanded');
        btn.textContent = p.classList.contains('is-expanded') ? ' Show less' : 'Read more';
      });
    });
    render();
  })();

  // Contact page: custom country code dropdown (accessible)
  (function(){
    const picker = document.getElementById('countryPicker');
    const btn = document.getElementById('countryCodeBtn');
    const list = document.getElementById('countryCodeList');
    const hidden = document.getElementById('c-country-code');
    const valueEl = document.getElementById('countryCodeValue');
    if (!picker || !btn || !list || !hidden || !valueEl) return;

    const options = Array.from(list.querySelectorAll('.contact-country-option'));
    let activeIndex = Math.max(0, options.findIndex(o => o.classList.contains('is-selected')));

    function setActive(index){
      activeIndex = Math.max(0, Math.min(options.length - 1, index));
      options.forEach((o,i)=>{
        o.classList.toggle('is-active', i === activeIndex);
        if (!o.id) o.id = 'country-opt-' + i;
      });
      const active = options[activeIndex];
      if (active) list.setAttribute('aria-activedescendant', active.id);
    }
    function open(){
      picker.classList.add('is-open');
      btn.setAttribute('aria-expanded','true');
      setActive(activeIndex);
      const active = options[activeIndex];
      if (active && active.scrollIntoView) active.scrollIntoView({block:'nearest'});
    }
    function close(focusBtn){
      picker.classList.remove('is-open');
      btn.setAttribute('aria-expanded','false');
      list.removeAttribute('aria-activedescendant');
      if (focusBtn) btn.focus();
    }
    function isOpen(){ return picker.classList.contains('is-open'); }
    function selectOption(index, focusBtn){
      const opt = options[index];
      if (!opt) return;
      const dial = opt.getAttribute('data-dial') || opt.getAttribute('data-value') || '';
      const flag = opt.getAttribute('data-flag') || 'pk';
      const country = opt.getAttribute('data-country') || 'Country';
      hidden.value = dial;
      valueEl.textContent = dial;
      const img = btn.querySelector('img.contact-flag-img');
      if (img) {
        img.src = 'https://flagcdn.com/w40/' + flag + '.png';
        img.srcset = 'https://flagcdn.com/w80/' + flag + '.png 2x';
        img.alt = country + ' flag';
      }
      options.forEach((o,i)=>{
        const selected = i === index;
        o.classList.toggle('is-selected', selected);
        o.setAttribute('aria-selected', selected ? 'true' : 'false');
      });
      setActive(index);
      close(focusBtn);
    }

    btn.addEventListener('click', (e)=>{ e.preventDefault(); isOpen() ? close(false) : open(); });
    btn.addEventListener('keydown', (e)=>{
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen()) open();
        setActive(activeIndex + (e.key === 'ArrowDown' ? 1 : -1));
        const active = options[activeIndex]; if (active) active.scrollIntoView({block:'nearest'});
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!isOpen()) open(); else selectOption(activeIndex, true);
      } else if (e.key === 'Escape' && isOpen()) {
        e.preventDefault(); close(true);
      } else if (e.key === 'Tab') {
        close(false);
      }
    });

    list.addEventListener('click', (e)=>{
      const opt = e.target.closest('.contact-country-option');
      if (!opt) return;
      const idx = options.indexOf(opt);
      if (idx > -1) selectOption(idx, true);
    });
    list.addEventListener('mousemove', (e)=>{
      const opt = e.target.closest('.contact-country-option');
      if (!opt) return;
      const idx = options.indexOf(opt);
      if (idx > -1) setActive(idx);
    });

    document.addEventListener('click', (e)=>{
      if (!isOpen()) return;
      if (!picker.contains(e.target)) close(false);
    });

    // default
    setActive(activeIndex);
  })();

  // Contact page: simple math captcha + form handler
  (function(){
    const form = document.getElementById('contactLeadForm');
    if (!form) return;
    const aEl = document.getElementById('captchaA');
    const bEl = document.getElementById('captchaB');
    const input = document.getElementById('captcha-captcha') || document.getElementById('c-captcha');
    const refresh = document.getElementById('captchaRefresh');
    const status = document.getElementById('contactFormStatus');
    let a = 9, b = 3;
    function newCaptcha(){
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 9) + 1;
      if (aEl) aEl.textContent = String(a);
      if (bEl) bEl.textContent = String(b);
      if (input) input.value = '';
    }
    if (refresh) refresh.addEventListener('click', newCaptcha);
    newCaptcha();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#c-name');
      const mobile = form.querySelector('#c-mobile');
      const email = form.querySelector('#c-email');
      const message = form.querySelector('#c-message');
      const answer = input ? input.value.trim() : '';
      const okCaptcha = Number(answer) === (a + b);
      const ok = name && name.value.trim() && mobile && mobile.value.trim() && email && email.value.trim() && email.validity.valid && message && message.value.trim() && okCaptcha;
      if (!ok) {
        if (status) { status.textContent = okCaptcha ? 'Please fill in all required fields correctly.' : 'Please solve the captcha correctly.'; status.className = 'contact-form-status is-error'; }
        if (!okCaptcha && input) input.focus();
        return;
      }
      if (status) { status.textContent = 'Thanks! Your message has been prepared. We will get back to you soon.'; status.className = 'contact-form-status is-success'; }
      form.reset();
      newCaptcha();
    });
  })();

  // Smooth in-page anchor navigation (also handles cross-page hash on load)
  (function(){
    function smoothScrollTo(target){
      if (!target) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const header = document.querySelector('.site-header');
      const offset = header ? header.offsetHeight + 16 : 80;
      const top = target.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    }

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const url = new URL(href, window.location.href);
      if (url.pathname !== window.location.pathname) return; // let browser handle cross-page
      if (!url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', url.hash);
      smoothScrollTo(target);
    });

    window.addEventListener('load', () => {
      if (!window.location.hash) return;
      const target = document.querySelector(window.location.hash);
      if (target) setTimeout(() => smoothScrollTo(target), 60);
    });
  })();
  // Scroll-to-top button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    const toggleScrollTop = () => {
      const show = (window.pageYOffset || document.documentElement.scrollTop) > 500;
      scrollTopBtn.classList.toggle('is-visible', show);
    };
    window.addEventListener('scroll', toggleScrollTop, { passive: true });
    toggleScrollTop();
    scrollTopBtn.addEventListener('click', () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  // AI delivery showcase video (play/pause, no native controls)
  const aiShowcase = document.querySelector('.ai-showcase-media');
  const aiVideo = document.getElementById('aiShowcaseVideo');
  const aiPlay = document.getElementById('aiShowcasePlay');
  if (aiShowcase && aiVideo && aiPlay) {
    const syncAi = () => {
      const playing = !aiVideo.paused && !aiVideo.ended;
      aiShowcase.classList.toggle('is-playing', playing);
      aiPlay.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      aiPlay.setAttribute('aria-pressed', String(playing));
    };
    const toggleAi = async () => {
      if (aiVideo.paused || aiVideo.ended) {
        try { await aiVideo.play(); } catch (e) { /* ignore */ }
      } else {
        aiVideo.pause();
      }
      syncAi();
    };
    aiPlay.addEventListener('click', (e) => { e.preventDefault(); toggleAi(); });
    aiVideo.addEventListener('click', toggleAi);
    aiVideo.addEventListener('play', syncAi);
    aiVideo.addEventListener('pause', syncAi);
    aiVideo.addEventListener('ended', syncAi);
    syncAi();
  }

  // Scroll-driven curved timeline (Agile Delivery Framework)
  const timeline = document.getElementById('agileTimeline');
  const timelinePath = document.getElementById('agileTimelinePath');
  const timelineSteps = timeline ? Array.from(timeline.querySelectorAll('.agile-step')) : [];

  if (timeline && timelinePath && timelineSteps.length) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pathLength = 1;
    let rafId = 0;
    let current = 0;
    let target = 0;

    const thresholds = [0.12, 0.44, 0.76]; // when each step lights up

    const measure = () => {
      pathLength = timelinePath.getTotalLength();
      timelinePath.style.strokeDasharray = `${pathLength}`;
      if (prefersReduced) {
        timelinePath.style.strokeDashoffset = '0';
        timelineSteps.forEach(s => s.classList.add('is-active'));
        return;
      }
      timelinePath.style.strokeDashoffset = `${pathLength}`;
      syncTarget();
      current = target * pathLength;
      applyProgress(target);
    };

    const syncTarget = () => {
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // progress across the section as it moves through viewport
      const start = vh * 0.78;
      const end = -rect.height * 0.15;
      const total = start - end;
      const p = (start - rect.top) / (total || 1);
      target = Math.max(0, Math.min(1, p));
    };

    const applyProgress = (p) => {
      const offset = pathLength * (1 - p);
      timelinePath.style.strokeDashoffset = `${offset.toFixed(2)}`;
      const isMobileTimeline = window.matchMedia('(max-width: 900px)').matches;
      const vh = window.innerHeight || 1;
      timelineSteps.forEach((step, i) => {
        let on = p >= thresholds[i];
        if (isMobileTimeline) {
          // Mobile: activate each step as it enters the readable viewport area.
          const r = step.getBoundingClientRect();
          const stepAnchor = r.top + Math.min(r.height * 0.28, 120);
          on = stepAnchor <= vh * 0.78;
        }
        step.classList.toggle('is-active', on);
      });
    };

    const tick = () => {
      rafId = 0;
      const desired = pathLength * (1 - target);
      current += (desired - current) * 0.14; // smooth catch-up
      if (Math.abs(desired - current) < 0.5) current = desired;
      const p = 1 - (current / pathLength);
      applyProgress(Math.max(0, Math.min(1, p)));
      if (current !== desired) rafId = requestAnimationFrame(tick);
    };

    const requestTick = () => {
      syncTarget();
      if (prefersReduced) { applyProgress(1); return; }
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    measure();
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', () => {
      // re-measure path length on resize (SVG scales)
      const p = target;
      pathLength = timelinePath.getTotalLength();
      timelinePath.style.strokeDasharray = `${pathLength}`;
      current = pathLength * (1 - p);
      applyProgress(p);
      requestTick();
    }, { passive: true });
  }

  // Testimonial slider (4 slides) with smooth horizontal/opacity/scale transitions.
  const tTrack = document.getElementById('testimonialTrack');
  const tSlides = tTrack ? Array.from(tTrack.querySelectorAll('.testimonial-slide')) : [];
  const tPrev = document.getElementById('testimonialPrev');
  const tNext = document.getElementById('testimonialNext');
  const tPos = document.getElementById('testimonialPosition');

  if (tTrack && tSlides.length) {
    let tIndex = 0;
    let tAnimating = false;
    const total = tSlides.length;
    const pad2 = (n) => String(n).padStart(2, '0');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const controlTimers = new WeakMap();

    const revealPlayControl = (slide) => {
      const video = slide.querySelector('.testimonial-video');
      const frame = slide.querySelector('.testimonial-video-frame');
      if (!video || !frame || video.paused) return;
      frame.classList.add('has-visible-control');
      window.clearTimeout(controlTimers.get(frame));
      controlTimers.set(frame, window.setTimeout(() => {
        if (!video.paused) frame.classList.remove('has-visible-control');
        controlTimers.delete(frame);
      }, 3000));
    };

    const syncFrameState = (slide) => {
      const video = slide.querySelector('.testimonial-video');
      const frame = slide.querySelector('.testimonial-video-frame');
      const btn = slide.querySelector('.testimonial-play-toggle');
      if (!video || !frame || !btn) return;
      const playing = !video.paused && !video.ended;
      frame.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      btn.setAttribute('aria-pressed', String(playing));
      if (playing) {
        revealPlayControl(slide);
      } else {
        window.clearTimeout(controlTimers.get(frame));
        controlTimers.delete(frame);
        frame.classList.remove('has-visible-control');
      }
    };

    const playVideo = async (slide) => {
      const video = slide.querySelector('.testimonial-video');
      if (!video) return;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      try { await video.play(); } catch (e) { /* autoplay blocked; UI shows paused state */ }
      syncFrameState(slide);
    };

    const pauseVideo = (slide) => {
      const video = slide.querySelector('.testimonial-video');
      if (!video) return;
      video.pause();
      syncFrameState(slide);
    };

    const updateCounter = () => {
      if (tPos) tPos.innerHTML = pad2(tIndex + 1) + ' <span>/</span> ' + pad2(total);
    };

    const setActiveSlide = (nextIndex, direction) => {
      if (tAnimating) return;
      const next = (nextIndex + total) % total;
      if (next === tIndex) return;
      const current = tIndex;
      const currentSlide = tSlides[current];
      const nextSlide = tSlides[next];
      tAnimating = true;

      // Prepare next slide position (direction: 1 = next, -1 = prev)
      tSlides.forEach((s, i) => {
        if (i === current || i === next) return;
        s.classList.remove('is-active', 'is-prev');
        s.style.transition = 'none';
        s.style.transform = direction > 0 ? 'translateX(72px) scale(.985)' : 'translateX(-72px) scale(.985)';
        s.style.opacity = '0';
        // clear inline overrides on next frame
        requestAnimationFrame(() => { s.style.transition = ''; s.style.transform = ''; s.style.opacity = ''; });
      });

      nextSlide.classList.remove('is-prev');
      nextSlide.style.transition = 'none';
      nextSlide.style.transform = direction > 0 ? 'translateX(72px) scale(.985)' : 'translateX(-72px) scale(.985)';
      nextSlide.style.opacity = '0';
      nextSlide.style.visibility = 'visible';

      // Force layout so the starting position is applied before animating.
      void nextSlide.offsetHeight;

      nextSlide.style.transition = '';
      nextSlide.style.transform = '';
      nextSlide.style.opacity = '';

      currentSlide.classList.remove('is-active');
      currentSlide.classList.add('is-prev');
      // Move current slide out in the opposite direction for a natural carousel feel.
      currentSlide.style.transform = direction > 0 ? 'translateX(-72px) scale(.985)' : 'translateX(72px) scale(.985)';
      currentSlide.style.opacity = '0';

      nextSlide.classList.add('is-active');
      tIndex = next;
      updateCounter();

      // Keep the incoming video playing continuously (muted + loop). 
      playVideo(nextSlide);
      // Pause outgoing to avoid multiple active decoders (muted anyway, but cleaner).
      pauseVideo(currentSlide);

      const finish = () => {
        currentSlide.classList.remove('is-prev');
        currentSlide.style.transform = '';
        currentSlide.style.opacity = '';
        tAnimating = false;
      };

      if (reducedMotion) {
        finish();
      } else {
        let done = false;
        const onDone = (e) => {
          if (e.target !== nextSlide || e.propertyName !== 'transform' || done) return;
          done = true;
          nextSlide.removeEventListener('transitionend', onDone);
          finish();
        };
        nextSlide.addEventListener('transitionend', onDone);
        // Fallback in case transitionend doesn't fire.
        setTimeout(() => { if (!done) { done = true; nextSlide.removeEventListener('transitionend', onDone); finish(); } }, 500);
      }
    };

    // Wire up controls per slide.
    tSlides.forEach((slide) => {
      const frame = slide.querySelector('.testimonial-video-frame');
      const video = slide.querySelector('.testimonial-video');
      const btn = slide.querySelector('.testimonial-play-toggle');
      if (!frame || !video || !btn) return;

      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      frame.addEventListener('pointermove', () => revealPlayControl(slide));

      const toggle = async () => {
        if (video.paused || video.ended) {
          await playVideo(slide);
        } else {
          pauseVideo(slide);
        }
      };

      btn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); toggle(); });
      video.addEventListener('click', (e) => { e.preventDefault(); toggle(); });
      frame.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          const tag = (e.target.tagName || '').toLowerCase();
          if (tag === 'button') return;
          e.preventDefault();
          toggle();
        }
      });

      video.addEventListener('play', () => syncFrameState(slide));
      video.addEventListener('pause', () => syncFrameState(slide));
      video.addEventListener('ended', () => { video.currentTime = 0; playVideo(slide); });
    });

    if (tPrev) tPrev.addEventListener('click', () => setActiveSlide(tIndex - 1, -1));
    if (tNext) tNext.addEventListener('click', () => setActiveSlide(tIndex + 1, 1));

    // Keyboard support when focus is within the carousel area.
    const carousel = document.querySelector('.testimonial-carousel');
    if (carousel) {
      carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); setActiveSlide(tIndex - 1, -1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); setActiveSlide(tIndex + 1, 1); }
      });
    }

    // Initialize: show first slide, make sure it plays continuously.
    tSlides.forEach((s, i) => {
      s.classList.toggle('is-active', i === 0);
      s.classList.remove('is-prev');
      s.style.transform = '';
      s.style.opacity = '';
      syncFrameState(s);
    });
    updateCounter();
    // Autoplay active slide (muted) and keep it looping.
    playVideo(tSlides[0]);
    // Preload other slides' videos metadata is already set; keep them paused.
    tSlides.slice(1).forEach((s) => {
      const v = s.querySelector('.testimonial-video');
      if (v) { v.pause(); v.muted = true; v.loop = true; }
      syncFrameState(s);
    });
  }

  /* ---- Blog listing: search, category filter, pagination ---- */
  const blogGrid = document.getElementById('blogGrid');
  const blogSearch = document.getElementById('blogSearch');
  const blogCategory = document.getElementById('blogCategory');
  if (blogGrid && blogSearch && blogCategory) {
    const cards = Array.from(blogGrid.querySelectorAll('.blog-card'));
    const empty = document.getElementById('blogEmpty');
    const resetBtn = document.getElementById('blogReset');
    const resultsNum = document.getElementById('blogResultsNum');
    const rangeEl = document.getElementById('blogRange');
    const totalEl = document.getElementById('blogTotal');
    const pageNumbers = document.getElementById('blogPageNumbers');
    const prevBtn = document.getElementById('blogPrev');
    const nextBtn = document.getElementById('blogNext');
    const firstBtn = document.getElementById('blogFirst');
    const lastBtn = document.getElementById('blogLast');
    const perPage = 6;
    let currentPage = 1;
    let filtered = cards.slice();

    // Support nav dropdown deep links: blog.html?topic=engineering
    const topic = (new URLSearchParams(window.location.search).get('topic') || '').toLowerCase();
    const topicMap = { all:'all', engineering:'engineering', ai:'ai', automation:'automation', trends:'insights' };
    if (topic && topicMap[topic]) {
      blogCategory.value = topicMap[topic];
    }

    function applyFilters() {
      const q = blogSearch.value.trim().toLowerCase();
      const cat = blogCategory.value;
      filtered = cards.filter((card) => {
        const inCat = cat === 'all' || card.dataset.category === cat;
        if (!inCat) return false;
        if (!q) return true;
        const hay = ((card.dataset.title || '') + ' ' + (card.dataset.excerpt || '')).toLowerCase();
        return hay.includes(q);
      });
      currentPage = 1;
      render();
    }

    function render() {
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / perPage));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = (currentPage - 1) * perPage;
      const end = start + perPage;

      cards.forEach((card) => { card.classList.add('is-hidden'); card.style.display = 'none'; });
      filtered.forEach((card, i) => {
        const show = i >= start && i < end;
        card.classList.toggle('is-hidden', !show);
        card.style.display = show ? '' : 'none';
      });

      if (resultsNum) resultsNum.textContent = String(total);
      if (totalEl) totalEl.textContent = String(total);
      if (rangeEl) {
        if (total === 0) { rangeEl.textContent = '0–0'; }
        else { rangeEl.textContent = (start + 1) + '–' + Math.min(end, total); }
      }
      if (empty) empty.hidden = total !== 0;

      if (pageNumbers) {
        pageNumbers.innerHTML = '';
        for (let p = 1; p <= totalPages; p++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'blog-page-num' + (p === currentPage ? ' is-active' : '');
          btn.dataset.page = String(p);
          btn.textContent = String(p);
          if (p === currentPage) btn.setAttribute('aria-current', 'page');
          btn.addEventListener('click', () => { currentPage = p; render(); scrollToGrid(); });
          pageNumbers.appendChild(btn);
        }
      }

      const atStart = currentPage <= 1;
      const atEnd = currentPage >= totalPages;
      if (prevBtn) prevBtn.disabled = atStart;
      if (firstBtn) firstBtn.disabled = atStart;
      if (nextBtn) nextBtn.disabled = atEnd;
      if (lastBtn) lastBtn.disabled = atEnd;
    }

    function scrollToGrid() {
      const top = blogGrid.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }

    blogSearch.addEventListener('input', applyFilters);
    blogCategory.addEventListener('change', applyFilters);
    if (resetBtn) resetBtn.addEventListener('click', () => { blogSearch.value = ''; blogCategory.value = 'all'; applyFilters(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; render(); scrollToGrid(); } });
    if (nextBtn) nextBtn.addEventListener('click', () => { const tp = Math.max(1, Math.ceil(filtered.length / perPage)); if (currentPage < tp) { currentPage++; render(); scrollToGrid(); } });
    if (firstBtn) firstBtn.addEventListener('click', () => { currentPage = 1; render(); scrollToGrid(); });
    if (lastBtn) lastBtn.addEventListener('click', () => { currentPage = Math.max(1, Math.ceil(filtered.length / perPage)); render(); scrollToGrid(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !document.activeElement.isContentEditable) {
          e.preventDefault();
          blogSearch.focus();
        }
      }
    });

    render();
  }

  /* ---- Services page: lead form, jump pills, sticky active state ---- */
  const srvForm = document.getElementById('srvLeadForm');
  if (srvForm) {
    const status = document.getElementById('srvFormStatus');
    const captchaQ = document.getElementById('srvCaptchaQ');
    const captchaInput = document.getElementById('srv-captcha');
    const fileInput = document.getElementById('srv-file');
    const fileNote = document.getElementById('srvFileNote');
    const dropzone = document.getElementById('srvDropzone');
    let a = 3, b = 4;
    function newCaptcha() {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 8) + 2;
      if (captchaQ) captchaQ.textContent = a + ' + ' + b + ' =';
      if (captchaInput) captchaInput.value = '';
    }
    newCaptcha();

    if (fileInput && fileNote) {
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (f) { fileNote.textContent = f.name; dropzone && dropzone.classList.add('has-file'); }
        else { fileNote.textContent = 'PDF, DOC, image or TXT (max 10MB)'; dropzone && dropzone.classList.remove('has-file'); }
      });
    }
    if (dropzone) {
      ['dragenter','dragover'].forEach(evt => dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.style.borderColor = '#FF8A3D'; }));
      ['dragleave','drop'].forEach(evt => dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.style.borderColor = ''; }));
    }

    srvForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('srv-name').value || '').trim();
      const email = (document.getElementById('srv-email').value || '').trim();
      const phone = (document.getElementById('srv-phone').value || '').trim();
      const msg = (document.getElementById('srv-message').value || '').trim();
      const ans = parseInt((captchaInput && captchaInput.value || '').trim(), 10);
      if (!name || !email || !phone || !msg) {
        if (status) { status.textContent = 'Please complete all required fields.'; status.className = 'srv-form-status is-error'; }
        return;
      }
      if (ans !== a + b) {
        if (status) { status.textContent = 'Verification answer is incorrect. Please try again.'; status.className = 'srv-form-status is-error'; }
        newCaptcha();
        return;
      }
      if (status) { status.textContent = 'Thank you! Your request has been received. We will contact you within one business day.'; status.className = 'srv-form-status is-success'; }
      srvForm.reset();
      if (fileNote) fileNote.textContent = 'PDF, DOC, image or TXT (max 10MB)';
      if (dropzone) dropzone.classList.remove('has-file');
      const code = document.getElementById('srv-country-code');
      const codeLabel = document.getElementById('srvCountryCode');
      const flag = document.getElementById('srvCountryFlag');
      if (code) code.value = '+92';
      if (codeLabel) codeLabel.textContent = '+92';
      if (flag) { flag.src = 'https://flagcdn.com/w40/pk.png'; flag.alt = 'Pakistan'; }
      newCaptcha();
    });
  }

  // Service page country picker (separate instance from contact page)
  const srvPicker = document.getElementById('srvCountryPicker');
  if (srvPicker) {
    const trigger = document.getElementById('srvCountryTrigger');
    const panel = document.getElementById('srvCountryPanel');
    const list = document.getElementById('srvCountryList');
    const search = document.getElementById('srvCountrySearch');
    const flag = document.getElementById('srvCountryFlag');
    const codeLabel = document.getElementById('srvCountryCode');
    const hidden = document.getElementById('srv-country-code');
    const countries = [
      { name:'Pakistan', code:'+92', iso:'pk' },{ name:'United States', code:'+1', iso:'us' },{ name:'United Kingdom', code:'+44', iso:'gb' },
      { name:'United Arab Emirates', code:'+971', iso:'ae' },{ name:'Saudi Arabia', code:'+966', iso:'sa' },{ name:'Canada', code:'+1', iso:'ca' },
      { name:'Australia', code:'+61', iso:'au' },{ name:'Germany', code:'+49', iso:'de' },{ name:'France', code:'+33', iso:'fr' },
      { name:'India', code:'+91', iso:'in' },{ name:'Turkey', code:'+90', iso:'tr' },{ name:'Qatar', code:'+974', iso:'qa' }
    ];
    function render(filter) {
      const q = (filter || '').toLowerCase();
      list.innerHTML = '';
      countries.filter(c => !q || c.name.toLowerCase().includes(q) || c.code.includes(q)).forEach(c => {
        const li = document.createElement('li');
        li.className = 'country-picker-option';
        li.setAttribute('role','option');
        li.tabIndex = 0;
        li.innerHTML = '<img src="https://flagcdn.com/w40/' + c.iso + '.png" alt="" width="20" height="15" loading="lazy"><span class="country-picker-option-name">' + c.name + '</span><span class="country-picker-option-code">' + c.code + '</span>';
        li.addEventListener('click', () => select(c));
        li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(c); } });
        list.appendChild(li);
      });
    }
    function select(c) {
      if (flag) { flag.src = 'https://flagcdn.com/w40/' + c.iso + '.png'; flag.alt = c.name; }
      if (codeLabel) codeLabel.textContent = c.code;
      if (hidden) hidden.value = c.code;
      close();
    }
    function open() { panel.hidden = false; trigger.setAttribute('aria-expanded','true'); render(search ? search.value : ''); if (search) search.focus(); }
    function close() { panel.hidden = true; trigger.setAttribute('aria-expanded','false'); }
    trigger.addEventListener('click', (e) => { e.preventDefault(); panel.hidden ? open() : close(); });
    if (search) search.addEventListener('input', () => render(search.value));
    document.addEventListener('click', (e) => { if (!srvPicker.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    render('');
  }

  // Jump pills active state
  const jumpbar = document.getElementById('srvJumpbar');
  if (jumpbar) {
    const pills = Array.from(jumpbar.querySelectorAll('.srv-pill[data-target]'));
    const sections = pills.map(p => document.getElementById(p.dataset.target)).filter(Boolean);
    function setActive(id) { pills.forEach(p => p.classList.toggle('is-active', p.dataset.target === id)); }
    pills.forEach(p => p.addEventListener('click', () => setActive(p.dataset.target)));
    if ('IntersectionObserver' in window && sections.length) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
      }, { rootMargin: '-25% 0px -55% 0px', threshold: 0 });
      sections.forEach(s => obs.observe(s));
    }
    // Support nav dropdown deep links: services.html?category=ai
    const cat = new URLSearchParams(window.location.search).get('category');
    const catMap = { ai:'ai', web:'web', mobile:'mobile', design:'design', marketing:'marketing', crm:'crm' };
    if (cat && catMap[cat]) {
      const target = document.getElementById(catMap[cat]);
      if (target) {
        setActive(catMap[cat]);
        setTimeout(() => target.scrollIntoView({behavior:'smooth', block:'start'}), 120);
      }
    }
  }
})();

// Hero background video: force-load current source to avoid stale cached frame on refresh.
(() => {
  const initHeroVideo = () => {
    const heroVideo = document.getElementById('heroVideo');
    if (!heroVideo) return;
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('preload', 'auto');
    // Clear any inherited src state and load the current source (cache-busted in markup).
    try { heroVideo.pause(); } catch (e) {}
    try { heroVideo.load(); } catch (e) {}
    const play = () => {
      const p = heroVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };
    if (heroVideo.readyState >= 2) play();
    else heroVideo.addEventListener('loadeddata', play, { once: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHeroVideo, { once: true });
  else initHeroVideo();
})();
