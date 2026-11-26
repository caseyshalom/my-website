/* ========================================
   Project Showcase — Distill Scanner Belt
   3 GitHub projects (repeated for seamless 6-slot belt) + twin HTML code + 2D pixel-dissolve canvas
   ======================================== */
(function () {
    const stage = document.getElementById('scanner-stage');
    if (!stage) return;

    const belt = document.getElementById('scanner-belt');
    const cardsWrap = document.getElementById('scanner-cards');
    const codesWrap = document.getElementById('scanner-codes');
    const fxCanvas = document.getElementById('scanner-fx');
    const badgeNum = document.getElementById('scanner-num');
    const badgePct = document.getElementById('scanner-pct');
    if (!belt || !cardsWrap || !codesWrap || !fxCanvas || !badgeNum || !badgePct) return;

    const ctx = fxCanvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const PALETTE = ['#FF4A12', '#FF5A1F', '#FF6B2C', '#FF8A3D', '#FFB06A', '#FFD9B5', '#FFF3E6'];

    const BASE_PROJECTS = [
        {
            num: '01',
            title: 'EverGreen-AI',
            desc: 'AI Agent untuk Pemantauan Lingkungan dan Sosial — sistem cerdas berbasis Python yang memantau kondisi lingkungan secara real-time menggunakan kecerdasan buatan.',
            tags: ['JavaScript', 'AI Agent', 'Environment'],
            stars: 0,
            forks: 0,
            href: 'https://github.com/caseyshalom/EverGreen-AI',
            url: 'github.com/caseyshalom/EverGreen-AI',
            original: 70411,
            distilled: 6140,
            codeHtml: `<h1>EverGreen-AI</h1>
<p>AI Agent untuk Pemantauan Lingkungan dan
Sosial — sistem cerdas berbasis Python
yang memantau kondisi lingkungan secara
real-time menggunakan kecerdasan buatan.</p>
<h2>Stack &amp; Topics</h2>
<ul>
  <li>Language: JavaScript / Python</li>
  <li>Domain: AI Agent</li>
  <li>Focus: Environment Monitoring</li>
</ul>
<a href="https://github.com/caseyshalom/EverGreen-AI">View Repository</a>`
        },
        {
            num: '02',
            title: 'Demo',
            desc: 'Belajar Java — repository demonstrasi dan eksplorasi konsep-konsep pemrograman Java mulai dari dasar hingga implementasi lanjutan.',
            tags: ['Java', 'Learning', 'OOP'],
            stars: 0,
            forks: 0,
            href: 'https://github.com/caseyshalom/demo',
            url: 'github.com/caseyshalom/demo',
            original: 41208,
            distilled: 4960,
            codeHtml: `<h1>Demo</h1>
<p>Belajar Java — repository demonstrasi
dan eksplorasi konsep-konsep pemrograman
Java mulai dari dasar hingga implementasi
lanjutan.</p>
<h2>Stack &amp; Topics</h2>
<ul>
  <li>Language: Java</li>
  <li>Category: Learning</li>
  <li>Paradigm: OOP</li>
</ul>
<a href="https://github.com/caseyshalom/demo">View Repository</a>`
        },
        {
            num: '03',
            title: 'AwasTipu',
            desc: 'Platform deteksi dan pencegahan penipuan digital — sistem berbasis AI untuk mengidentifikasi dan memperingatkan pengguna dari ancaman penipuan online.',
            tags: ['Python', 'Security', 'AI'],
            stars: 0,
            forks: 0,
            href: 'https://github.com/caseyshalom/awastipu-root',
            url: 'github.com/caseyshalom/awastipu-root',
            original: 98432,
            distilled: 6300,
            codeHtml: `<h1>AwasTipu</h1>
<p>Platform deteksi dan pencegahan penipuan
digital — sistem berbasis AI untuk
mengidentifikasi dan memperingatkan pengguna
dari ancaman penipuan online.</p>
<h2>Stack &amp; Topics</h2>
<ul>
  <li>Language: Python</li>
  <li>Domain: Security</li>
  <li>Engine: AI Detection</li>
</ul>
<a href="https://github.com/caseyshalom/awastipu-root">View Repository</a>`
        }
    ];

    // Repeat the 3 projects twice so the 6-card conveyor belt wraps seamlessly on wide screens
    const PROJECTS = [...BASE_PROJECTS, ...BASE_PROJECTS];

    const cardEls = [];
    const codeEls = [];

    PROJECTS.forEach((proj) => {
        const card = document.createElement('a');
        card.href = proj.href;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.className = 'scanner-card scanner-card--site';
        card.draggable = false;

        const tagsHtml = proj.tags.map((t) => `<span>${t}</span>`).join('');

        card.innerHTML = `
            <div class="kc-inner kc-inner--site">
                <div class="kc-site-meta">
                    <span class="kc-site-num">${proj.num}</span>
                    <span class="kc-site-link"><i class="fas fa-arrow-up-right-from-square"></i></span>
                </div>
                <div class="kc-site-body">
                    <h3 class="kc-site-title">${proj.title}</h3>
                    <p class="kc-site-desc">${proj.desc}</p>
                </div>
                <div class="kc-site-footer">
                    <div class="kc-site-tags">${tagsHtml}</div>
                    <div class="kc-site-stats">
                        <span><i class="far fa-star"></i> ${proj.stars}</span>
                        <span><i class="fas fa-code-branch"></i> ${proj.forks}</span>
                    </div>
                </div>
            </div>
        `;
        cardsWrap.appendChild(card);
        cardEls.push(card);

        const saved = proj.original - proj.distilled;
        const pct = Math.round((saved / proj.original) * 100);
        const codeBlock = document.createElement('div');
        codeBlock.className = 'scanner-code';

        const htmlPre = document.createElement('pre');
        htmlPre.className = 'scanner-code__html';
        htmlPre.textContent = proj.codeHtml;

        const metaPre = document.createElement('pre');
        metaPre.className = 'scanner-code__meta';
        metaPre.textContent =
`<!-- distilled: ${proj.distilled.toLocaleString('en-US')} tokens -->
<!-- original: ${proj.original.toLocaleString('en-US')} tokens -->
<!-- ${proj.url} -->`;

        codeBlock.appendChild(htmlPre);
        codeBlock.appendChild(metaPre);
        codesWrap.appendChild(codeBlock);
        codeEls.push({ el: codeBlock, saved, pct, original: proj.original, distilled: proj.distilled });
    });

    /* ---- Geometry & Layout ---- */
    let cw = 660, ch = 420, gap = 68, Lx = window.innerWidth / 2;
    let beltRect = belt.getBoundingClientRect();
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function measure() {
        const rect = cardEls[0].getBoundingClientRect();
        cw = rect.width || 660;
        ch = rect.height || 420;
        const gapVal = getComputedStyle(stage).getPropertyValue('--gap').trim();
        gap = gapVal.endsWith('vw') ? (parseFloat(gapVal) / 100) * window.innerWidth : (parseFloat(gapVal) || 68);
        Lx = window.innerWidth / 2;
        beltRect = belt.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        fxCanvas.width = Math.max(1, Math.round(beltRect.width * dpr));
        fxCanvas.height = Math.max(1, Math.round(beltRect.height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    measure();
    window.addEventListener('resize', measure, { passive: true });

    /* ---- Belt state ---- */
    let off = window.innerWidth / 2 - 0.62 * cw;
    let vel = reducedMotion.matches ? 0 : -0.075 * window.innerWidth;
    let hover = 0;
    let isHovering = false;
    let dragging = false;
    let dragMoved = false;
    let lastX = 0;
    let lastTime = 0;
    let shownCounter = 0;
    let activeCardIdx = -1;
    const sparks = [];

    function mod(n, m) {
        return ((n % m) + m) % m;
    }

    function hash(a, b, c) {
        let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }

    /* ---- Pointer & Wheel Interaction ---- */
    belt.addEventListener('pointerenter', () => { isHovering = true; });
    belt.addEventListener('pointerleave', () => { isHovering = false; });

    belt.addEventListener('pointerdown', (e) => {
        dragging = true;
        dragMoved = false;
        lastX = e.clientX;
        lastTime = performance.now();
        belt.classList.add('is-dragging');
        belt.setPointerCapture(e.pointerId);
    });

    belt.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const now = performance.now();
        const dx = e.clientX - lastX;
        if (Math.abs(dx) > 3) dragMoved = true;
        const dtMs = Math.max(8, now - lastTime);
        off += dx;
        vel = (dx / dtMs) * 1000 * 0.8 + vel * 0.2;
        lastX = e.clientX;
        lastTime = now;
    });

    function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        belt.classList.remove('is-dragging');
        if (e && belt.hasPointerCapture(e.pointerId)) {
            belt.releasePointerCapture(e.pointerId);
        }
    }
    belt.addEventListener('pointerup', endDrag);
    belt.addEventListener('pointercancel', endDrag);

    cardsWrap.addEventListener('click', (e) => {
        if (dragMoved) {
            e.preventDefault();
            dragMoved = false;
        }
    });

    belt.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            e.preventDefault();
            vel += -e.deltaX * 6;
        }
    }, { passive: false });

    /* ---- Canvas Dissolve FX ---- */
    function drawFx(cardPositions, dt, t) {
        ctx.clearRect(0, 0, beltRect.width, beltRect.height);
        const topY = 70;
        const twinkleBucket = Math.floor(t * 9) + 97;
        const rm = reducedMotion.matches;

        cardPositions.forEach(({ x, cut, index }) => {
            if (cut <= 0 || x + cw <= Lx) return;

            const hazeW = Math.min(150, x + cw - Lx);
            if (hazeW > 0) {
                const grad = ctx.createLinearGradient(Lx, 0, Lx + 150, 0);
                grad.addColorStop(0, 'rgba(255, 96, 40, 0.42)');
                grad.addColorStop(1, 'rgba(255, 96, 40, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(Lx, topY, hazeW, ch);
            }

            const R = 0.3 * cw;
            const startCol = Math.max(0, Math.floor((Lx - x) / 3));
            const endCol = Math.min(Math.ceil(cw / 3), Math.ceil((Lx + R - x) / 3));
            const rows = Math.ceil(ch / 3);

            for (let gx = startCol; gx < endCol; gx++) {
                const sx = x + gx * 3;
                const d = sx - Lx;
                if (d < 0 || d >= R) continue;
                const p = Math.pow(1 - d / R, 1.7);

                for (let row = -5; row <= rows + 5; row++) {
                    if (!rm && hash(gx, row, twinkleBucket) < 0.22) continue;

                    const inside = row >= 0 && row < rows;
                    const prob = inside
                        ? p * 0.92
                        : p * 0.16 * (1 - (row < 0 ? -row : row - rows) / 5);
                    if (prob <= 0 || hash(gx, row, index) >= prob) continue;

                    const h2 = hash(row, gx, index + 31);
                    const colorIdx = d < 10
                        ? 4 + Math.floor(h2 * 3)
                        : Math.floor(h2 * h2 * 7);
                    const size = 1.1 + h2 * 1.7;
                    const jx = rm ? 0 : (hash(gx + 7, row, index) - 0.5) * 1.6;
                    const jy = rm ? 0 : (hash(gx, row + 11, index) - 0.5) * 1.6;

                    ctx.fillStyle = PALETTE[Math.min(6, colorIdx)];
                    ctx.fillRect(sx + jx, topY + row * 3 + jy, size, size);
                }
            }

            if (!rm) {
                for (let s = 0; s < 3; s++) {
                    if (Math.random() < 0.7) {
                        const life = 0.3 + Math.random() * 0.8;
                        sparks.push({
                            x: Lx + Math.random() * 30,
                            y: topY - 10 + Math.random() * (ch + 20),
                            vx: (-30 + Math.random() * 70) + vel * 0.6,
                            vy: (Math.random() - 0.5) * 50,
                            size: 0.8 + Math.random() * 1.8,
                            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
                            life,
                            maxLife: life
                        });
                    }
                }
            }
        });

        for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.life -= dt;
            if (sp.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            ctx.globalAlpha = Math.min(1, sp.life * 2.2);
            ctx.fillStyle = sp.color;
            ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
        }
        ctx.globalAlpha = 1;
    }

    /* ---- Animation Loop ---- */
    let prevTime = performance.now();

    function tick(now) {
        requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;

        const rm = reducedMotion.matches;
        hover += ((isHovering ? 1 : 0) - hover) * Math.min(1, dt * 4);
        const autoSpeed = rm ? 0 : -0.075 * window.innerWidth;
        const targetVel = autoSpeed * (1 - 0.65 * hover);

        if (!dragging) {
            vel += (targetVel - vel) * (1 - Math.exp(-2.2 * dt));
            off += vel * dt;
        }

        const span = cw + gap;
        const period = span * PROJECTS.length;
        const cardPositions = [];
        let crossing = null;

        for (let i = 0; i < PROJECTS.length; i++) {
            const x = mod(off + i * span + span, period) - span;
            const cut = Math.max(0, Math.min(cw, Lx - x));
            cardPositions.push({ x, cut, index: i });

            const card = cardEls[i];
            card.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
            if (cut > 0) {
                card.style.clipPath = `inset(0 0 0 ${cut.toFixed(2)}px round 0 1.6vw 1.6vw 0)`;
                const maskGrad = `linear-gradient(90deg, transparent ${cut.toFixed(1)}px, #000 ${(cut + 26).toFixed(1)}px)`;
                card.style.webkitMaskImage = maskGrad;
                card.style.maskImage = maskGrad;
            } else {
                card.style.clipPath = '';
                card.style.webkitMaskImage = '';
                card.style.maskImage = '';
            }

            const codeItem = codeEls[i];
            codeItem.el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
            if (cut <= 0) {
                codeItem.el.style.visibility = 'hidden';
            } else {
                codeItem.el.style.visibility = 'visible';
                codeItem.el.style.clipPath = `inset(0 ${(cw - cut).toFixed(2)}px 0 0)`;
            }

            if (cut > 0 && cut < cw) {
                crossing = { i, cut, codeItem };
            }
        }

        if (crossing) {
            const progress = crossing.cut / cw;
            const target = Math.round((crossing.codeItem.original - crossing.codeItem.distilled) * progress);
            if (activeCardIdx !== crossing.i) {
                activeCardIdx = crossing.i;
                shownCounter = target;
                badgePct.textContent = `${crossing.codeItem.pct}% less`;
            } else {
                shownCounter += (target - shownCounter) * Math.min(1, dt * 14);
            }
            badgeNum.textContent = `\u2212${Math.round(shownCounter).toLocaleString('en-US')}`;
        }

        drawFx(cardPositions, dt, now / 1000);
    }

    requestAnimationFrame(tick);
})();
