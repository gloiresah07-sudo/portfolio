/* ============================================================================
   PORTFOLIO SEGOLEINE SAH — INTERACTIONS & ANIMATIONS
   ============================================================================ */

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ----------------------------------------------------------------------------
   1. APPARITION DOUCE AU SCROLL
   ---------------------------------------------------------------------------- */
(function initScrollReveal() {
  const elements = document.querySelectorAll('.rv');
  if (!elements.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
})();

/* ----------------------------------------------------------------------------
   2. NAVIGATION ACTIVE, BARRE DE PROGRESSION & BOUTON RETOUR EN HAUT
   ---------------------------------------------------------------------------- */
(function initNavigationAndScroll() {
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');
  const toTop = document.getElementById('toTop');
  const links = Array.from(document.querySelectorAll('.nav a'));
  const sectionMap = {};

  links.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    sectionMap[id] = link;
  });

  const sectionIds = Object.keys(sectionMap);

  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progress.style.width = `${pct}%`;
    }

    if (nav) {
      nav.classList.toggle('scrolled', scrollY > 40);
    }

    if (toTop) {
      toTop.classList.toggle('show', scrollY > 420);
    }

    let current = sectionIds[0];
    const threshold = scrollY + 180;

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section && section.offsetTop <= threshold) {
        current = id;
      }
    });

    if (scrollY < 180) current = 'accueil';

    links.forEach((link) => link.classList.remove('on'));
    if (sectionMap[current]) {
      sectionMap[current].classList.add('on');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
})();

/* ----------------------------------------------------------------------------
   3. FOND RÉSEAU & EFFET PARALLAXE 3D DANS LE HERO (EN HAUT & AUTOUR DE LA PHOTO)
   ---------------------------------------------------------------------------- */
(function initHeroNetwork() {
  const canvas = document.getElementById('net');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const hero = canvas.closest('.hero');
  const photo = document.getElementById('photo');
  const chips = Array.from(document.querySelectorAll('.chip-float'));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let nodes = [];
  let hexes = [];
  let packets = [];
  let pulses = [];
  let lastPulse = 0;
  const pointer = { x: null, y: null, active: false };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(68, Math.max(28, Math.round((width * height) / 14500)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 1.8 + 1.8,
      accent: Math.random() > 0.72 ? 'mint' : (Math.random() > 0.8 ? 'peach' : 'white')
    }));

    const hexCount = Math.min(10, Math.max(5, Math.round(width / 170)));
    hexes = Array.from({ length: hexCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 20 + 14,
      vy: -(Math.random() * 0.25 + 0.12),
      vx: (Math.random() - 0.5) * 0.15,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.006
    }));
  }

  function drawHeroHex(h) {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.rot);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = Math.cos(a) * h.size;
      const py = Math.sin(a) * h.size;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    // 1. Hexagones lumineux dans le Hero
    for (let i = 0; i < hexes.length; i++) {
      const h = hexes[i];
      h.x += h.vx;
      h.y += h.vy;
      h.rot += h.vrot;
      if (h.y < -50) { h.y = height + 50; h.x = Math.random() * width; }
      if (h.x < -50) h.x = width + 50;
      if (h.x > width + 50) h.x = -50;
      drawHeroHex(h);
    }

    // 2. Constellation réseau
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 155) {
          const alpha = 0.44 * (1 - dist / 155);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          if (dist > 55 && links.length < 30) links.push([a, b]);
        }
      }

      if (pointer.active && pointer.x !== null) {
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 195) {
          const alpha = 0.72 * (1 - pd / 195);
          ctx.strokeStyle = `rgba(110, 247, 200, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = a.accent === 'mint'
        ? 'rgba(110, 247, 200, 0.95)'
        : (a.accent === 'peach' ? 'rgba(255, 224, 178, 0.92)' : 'rgba(255, 255, 255, 0.9)');
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Paquets de données lumineux dans le Hero
    if (packets.length < 12 && links.length > 0 && Math.random() < 0.09) {
      const l = links[Math.floor(Math.random() * links.length)];
      packets.push({ from: l[0], to: l[1], t: 0, speed: 0.015 + Math.random() * 0.014 });
    }

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.speed;
      if (p.t >= 1) { packets.splice(i, 1); continue; }
      const px = p.from.x + (p.to.x - p.from.x) * p.t;
      const py = p.from.y + (p.to.y - p.from.y) * p.t;

      ctx.fillStyle = 'rgba(110, 247, 200, 0.42)';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Ondes ping lumineuses dans le Hero
    if (time - lastPulse > 1600 && nodes.length > 0) {
      const target = nodes[Math.floor(Math.random() * nodes.length)];
      pulses.push({ x: target.x, y: target.y, r: 4, maxR: 58 + Math.random() * 28 });
      lastPulse = time;
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const pulse = pulses[i];
      pulse.r += 0.85;
      if (pulse.r >= pulse.maxR) { pulses.splice(i, 1); continue; }
      const alpha = 0.55 * (1 - pulse.r / pulse.maxR);
      ctx.strokeStyle = `rgba(110, 247, 200, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(animate);
  }

  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;

      // Léger effet de profondeur 3D sur la photo et les pastilles
      const nx = (pointer.x / width - 0.5) * 2;
      const ny = (pointer.y / height - 0.5) * 2;

      if (photo) {
        photo.style.transform = `rotateY(${(nx * 6).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg)`;
      }

      chips.forEach((chip) => {
        const depth = Number(chip.getAttribute('data-depth')) || 12;
        chip.style.marginLeft = `${(nx * depth * 0.45).toFixed(1)}px`;
        chip.style.marginTop = `${(ny * depth * 0.45).toFixed(1)}px`;
      });
    });

    hero.addEventListener('pointerleave', () => {
      pointer.active = false;
      if (photo) photo.style.transform = '';
      chips.forEach((chip) => {
        chip.style.marginLeft = '';
        chip.style.marginTop = '';
      });
    });
  }

  resize();
  requestAnimationFrame(animate);
  window.addEventListener('resize', resize);
})();

/* ----------------------------------------------------------------------------
   4. FOND ANIMÉ "RÉSEAUX & CYBERSÉCURITÉ" (MILIEU & BAS DE PAGE)
      Constellation réseau + paquets de données + ondes ping + hexagones flottants
   ---------------------------------------------------------------------------- */
(function initPageParticles() {
  const canvas = document.getElementById('bgParticles');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const colors = [
    { solid: 'rgba(94, 63, 245, 0.72)', glow: 'rgba(94, 63, 245, 0.28)', line: '94, 63, 245' },
    { solid: 'rgba(236, 72, 153, 0.72)', glow: 'rgba(236, 72, 153, 0.28)', line: '236, 72, 153' },
    { solid: 'rgba(255, 127, 92, 0.72)', glow: 'rgba(255, 127, 92, 0.28)', line: '255, 127, 92' },
    { solid: 'rgba(16, 185, 129, 0.72)', glow: 'rgba(16, 185, 129, 0.28)', line: '16, 185, 129' }
  ];

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let nodes = [];
  let hexes = [];
  let pulses = [];
  let packets = [];
  let lastPulseTime = 0;
  const pointer = { x: null, y: null, active: false };

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodeCount = Math.min(54, Math.max(24, Math.round((width * height) / 26000)));
    nodes = Array.from({ length: nodeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 2.4 + 2.4,
      c: colors[idx % colors.length]
    }));

    const hexCount = Math.min(14, Math.max(7, Math.round(width / 140)));
    hexes = Array.from({ length: hexCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 22 + 16,
      vy: -(Math.random() * 0.26 + 0.14),
      vx: (Math.random() - 0.5) * 0.18,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.005,
      c: colors[idx % colors.length]
    }));
  }

  function drawHexagon(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(${color.line}, 0.26)`;
    ctx.fillStyle = `rgba(${color.line}, 0.06)`;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    // 1. Hexagones cyber flottants
    for (let i = 0; i < hexes.length; i++) {
      const h = hexes[i];
      h.x += h.vx;
      h.y += h.vy;
      h.rot += h.vrot;

      if (h.y < -60) {
        h.y = height + 60;
        h.x = Math.random() * width;
      }
      if (h.x < -60) h.x = width + 60;
      if (h.x > width + 60) h.x = -60;

      drawHexagon(h.x, h.y, h.size, h.rot, h.c);
    }

    // 2. Déplacement des nœuds réseau & liaisons actives
    const activeLinks = [];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;

      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 175) {
          const alpha = 0.28 * (1 - dist / 175);
          ctx.strokeStyle = `rgba(${a.c.line}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          if (dist > 65 && activeLinks.length < 36) {
            activeLinks.push([a, b]);
          }
        }
      }

      // Interaction douce avec le curseur
      if (pointer.active && pointer.x !== null) {
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 200) {
          const alpha = 0.45 * (1 - pd / 200);
          ctx.strokeStyle = `rgba(${a.c.line}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Halo + cœur du nœud
      ctx.fillStyle = a.c.glow;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = a.c.solid;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Paquets de données lumineux qui circulent sur le réseau
    if (packets.length < 14 && activeLinks.length > 0 && Math.random() < 0.08) {
      const link = activeLinks[Math.floor(Math.random() * activeLinks.length)];
      packets.push({
        from: link[0],
        to: link[1],
        t: 0,
        speed: 0.012 + Math.random() * 0.014,
        c: link[0].c
      });
    }

    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.speed;
      if (p.t >= 1) {
        packets.splice(i, 1);
        continue;
      }
      const px = p.from.x + (p.to.x - p.from.x) * p.t;
      const py = p.from.y + (p.to.y - p.from.y) * p.t;

      ctx.fillStyle = p.c.glow;
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Ondes "Ping" concentriques régulières
    if (time - lastPulseTime > 1700 && nodes.length > 0) {
      const target = nodes[Math.floor(Math.random() * nodes.length)];
      pulses.push({
        x: target.x,
        y: target.y,
        r: 4,
        maxR: 64 + Math.random() * 34,
        c: target.c
      });
      lastPulseTime = time;
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const pulse = pulses[i];
      pulse.r += 0.85;
      if (pulse.r >= pulse.maxR) {
        pulses.splice(i, 1);
        continue;
      }
      const alpha = 0.42 * (1 - pulse.r / pulse.maxR);
      ctx.strokeStyle = `rgba(${pulse.c.line}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  resize();
  requestAnimationFrame(animate);
  window.addEventListener('resize', resize);
})();

/* ----------------------------------------------------------------------------
   5. EFFET DE LUMIÈRE DOUCE AU SURVOL DES CARTES
   ---------------------------------------------------------------------------- */
(function initCardSpotlight() {
  if (prefersReducedMotion) return;

  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
})();

/* ----------------------------------------------------------------------------
   6. CONSOLE DE DIAGNOSTIC INTERACTIVE (SECTION STAGE)
   ---------------------------------------------------------------------------- */
(function initDiagnosticWidget() {
  const btn = document.getElementById('runDiag');
  const list = document.getElementById('diagSteps');
  if (!btn || !list) return;

  const items = Array.from(list.querySelectorAll('li'));
  const finalLabels = ['192.168.1.42', '255.255.255.0', '192.168.1.1', 'Actif', '1 ms ✓'];
  let running = false;

  btn.addEventListener('click', () => {
    if (running) return;
    running = true;
    btn.textContent = 'Vérification...';

    items.forEach((li) => {
      li.classList.remove('done', 'active');
      const status = li.querySelector('.status');
      if (status) status.textContent = 'En attente';
    });

    items.forEach((li, index) => {
      setTimeout(() => {
        li.classList.add('active');
        const status = li.querySelector('.status');
        if (status) status.textContent = 'Test...';

        setTimeout(() => {
          li.classList.remove('active');
          li.classList.add('done');
          if (status) status.textContent = finalLabels[index] || 'OK';

          if (index === items.length - 1) {
            running = false;
            btn.textContent = '↻ Relancer';
          }
        }, 280);
      }, index * 340);
    });
  });
})();

/* ----------------------------------------------------------------------------
   7. SCHÉMA RÉSEAU INTERACTIF (PROJET CAMÉRAS IP)
   ---------------------------------------------------------------------------- */
(function initInteractiveDiagram() {
  const nodes = document.querySelectorAll('.svg-node');
  const titleEl = document.getElementById('inspectorTitle');
  const descEl = document.getElementById('inspectorDesc');
  if (!nodes.length || !titleEl || !descEl) return;

  function selectNode(node) {
    nodes.forEach((n) => n.classList.remove('selected'));
    node.classList.add('selected');
    titleEl.textContent = node.getAttribute('data-title') || '';
    descEl.textContent = node.getAttribute('data-desc') || '';
  }

  nodes.forEach((node) => {
    node.addEventListener('click', () => selectNode(node));
    node.addEventListener('mouseenter', () => selectNode(node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectNode(node);
      }
    });
  });
})();

/* ----------------------------------------------------------------------------
   8. GESTION PROPRE DES IMAGES MATÉRIEL (FALLBACK LOCAL -> WEB -> MASQUAGE)
   ---------------------------------------------------------------------------- */
(function initImageFallbacks() {
  document.querySelectorAll('.material-grid img').forEach((img) => {
    function handleError() {
      const fallback = img.getAttribute('data-fallback');
      if (fallback) {
        img.removeAttribute('data-fallback');
        img.src = fallback;
        return;
      }

      const figure = img.closest('figure');
      if (!figure) return;
      figure.classList.add('is-hidden');

      const grid = figure.parentElement;
      if (grid && !grid.querySelector('figure:not(.is-hidden)')) {
        grid.classList.add('is-hidden');
      }
    }

    img.addEventListener('error', handleError);

    if (img.complete && img.naturalWidth === 0) {
      handleError();
    }
  });
})();
