// Product video stage: render(t) sets every element for time t (seconds). Deterministic, no timers.
(async function () {
  const NS = 'http://www.w3.org/2000/svg';
  const TL = await (await fetch('timeline.json')).json();
  const S = Object.fromEntries(TL.scenes.map((s) => [s.id, s]));
  const $ = (id) => document.getElementById(id);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const fade = (t, t0, d = 0.5) => ease((t - t0) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  const cue = (sid, ph) => S[sid].cues[ph];
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function show(node, o, dy = 18) {
    node.style.opacity = o;
    node.style.transform = `translateY(${(1 - o) * dy}px)`;
  }

  // ---------------------------------------------------------------- S1 tunnel illustration
  const tun = $('tunnel');
  const VP = { x: 960, y: 470 };
  const defs = el('defs', {}, tun);
  const rg = el('radialGradient', { id: 'torch' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#fff', 'stop-opacity': 1 }, rg);
  el('stop', { offset: '55%', 'stop-color': '#fff', 'stop-opacity': 0.55 }, rg);
  el('stop', { offset: '100%', 'stop-color': '#fff', 'stop-opacity': 0 }, rg);
  const mask = el('mask', { id: 'torchMask' }, defs);
  el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#000' }, mask);
  const beam = el('ellipse', { cx: 300, cy: 600, rx: 430, ry: 360, fill: 'url(#torch)' }, mask);
  const pat = el('pattern', { id: 'grain', width: 6, height: 6, patternUnits: 'userSpaceOnUse' }, defs);
  el('circle', { cx: 2, cy: 2, r: 0.9, fill: 'rgba(0,0,0,0.25)' }, pat);
  function ring(s) {
    const r = 1150 * s, h = 600 * s;
    return `M ${VP.x - r} ${VP.y + h} L ${VP.x - r} ${VP.y} A ${r} ${r} 0 0 1 ${VP.x + r} ${VP.y} L ${VP.x + r} ${VP.y + h}`;
  }
  function tunnelLayer(base, line, parent) {
    const g = el('g', {}, parent);
    el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: base }, g);
    const far = 0.06;
    el('path', { d: `M ${VP.x - 1150} ${VP.y + 600} L ${VP.x - 1150 * far} ${VP.y + 600 * far} L ${VP.x + 1150 * far} ${VP.y + 600 * far} L ${VP.x + 1150} ${VP.y + 600} Z`, fill: 'rgba(0,0,0,0.28)' }, g);
    for (let k = 0; k < 16; k++) el('path', { d: ring(1 / (1 + 0.42 * k)), fill: 'none', stroke: line, 'stroke-width': Math.max(1, 5 / (1 + 0.42 * k)) }, g);
    [-150, -110, -60, 0, 60, 110, 150].forEach((deg) => {
      const a = (deg - 90) * Math.PI / 180;
      el('line', { x1: VP.x + Math.cos(a) * 1150, y1: VP.y + Math.sin(a) * 1150, x2: VP.x + Math.cos(a) * 70, y2: VP.y + Math.sin(a) * 70, stroke: line, 'stroke-width': 1.2, opacity: 0.6 }, g);
    });
    el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#grain)' }, g);
    return g;
  }
  tunnelLayer('#070b12', '#141c2a', tun);
  const lit = el('g', { mask: 'url(#torchMask)' }, tun);
  tunnelLayer('#8a8d90', '#6f7378', lit);
  el('path', { d: 'M 210 430 L 238 470 L 232 520 L 262 560 L 255 610 L 290 655 L 284 700 L 318 760 L 312 815', fill: 'none', stroke: '#1b1b1b', 'stroke-width': 4, 'stroke-linejoin': 'round' }, lit);
  el('path', { d: 'M 262 560 L 300 575 L 335 612', fill: 'none', stroke: '#222', 'stroke-width': 2.4 }, lit);
  el('path', { d: 'M 760 150 L 800 166 L 838 160 L 880 182 L 930 178 L 975 200', fill: 'none', stroke: '#1b1b1b', 'stroke-width': 3 }, lit);
  el('path', { d: 'M 1420 330 L 1470 300 L 1545 318 L 1575 370 L 1560 430 L 1500 455 L 1440 432 L 1408 385 Z', fill: '#5d5a55', stroke: '#3c3a37', 'stroke-width': 3 }, lit);
  el('path', { d: 'M 1450 360 L 1490 340 L 1530 352 L 1540 395 L 1505 420 L 1462 405 Z', fill: '#4a4743' }, lit);

  // ---------------------------------------------------------------- strip (plan view of the tunnel)
  const X0 = 50, X1 = 1650, YT = 70, YB = 230;
  const xm = (m) => X0 + (X1 - X0) * m / 1000;
  function makeStrip(svg) {
    const g = el('g', {}, svg);
    el('rect', { x: X0, y: YT, width: X1 - X0, height: YB - YT, fill: '#111a2b' }, g);
    el('line', { x1: X0, y1: YT, x2: X1, y2: YT, stroke: '#64748B', 'stroke-width': 6 }, g);
    el('line', { x1: X0, y1: YB, x2: X1, y2: YB, stroke: '#64748B', 'stroke-width': 6 }, g);
    for (let m = 0; m <= 1000; m += 100) {
      el('line', { x1: xm(m), y1: YB + 8, x2: xm(m), y2: YB + 22, stroke: '#64748B', 'stroke-width': 2 }, g);
      const tx = el('text', { x: xm(m), y: YB + 50, fill: '#94A3B8', 'font-family': 'Red Hat Mono', 'font-size': 22, 'text-anchor': 'middle' }, g);
      tx.textContent = m === 0 ? '0 m · P1' : m === 1000 ? '1000 m · P2' : m === 900 ? '' : String(m);
      if (m === 0) tx.setAttribute('text-anchor', 'start');
      if (m === 1000) tx.setAttribute('text-anchor', 'end');
    }
    const tl = el('text', { x: X0 + 8, y: YT - 16, fill: '#94A3B8', 'font-family': 'Lato', 'font-size': 22 }, g); tl.textContent = 'left wall';
    const tr = el('text', { x: X0 + 8, y: YB + 82, fill: '#94A3B8', 'font-family': 'Lato', 'font-size': 22 }, g); tr.textContent = 'right wall (P1 → P2)';
    const plates = [];
    for (let m = 0; m <= 1000; m += 100) {
      [YT, YB].forEach((y) => {
        const p = el('rect', { x: xm(m) - 9, y: y - 9, width: 18, height: 18, fill: '#F8FAFC', stroke: '#0B1220', 'stroke-width': 3, opacity: 0 }, svg);
        plates.push({ m, y, node: p });
      });
    }
    return { g, plates };
  }

  // S3
  const s3 = makeStrip($('s3-strip'));
  const pulses = s3.plates.map((p) => el('circle', { cx: xm(p.m), cy: p.y, r: 10, fill: 'none', stroke: '#93B4FF', 'stroke-width': 3, opacity: 0 }, $('s3-strip')));
  const s3crack = el('g', { opacity: 0 }, $('s3-strip'));
  el('circle', { cx: xm(412.3), cy: YB - 22, r: 26, fill: 'rgba(147,180,255,0.18)', stroke: '#93B4FF', 'stroke-width': 2 }, s3crack);
  el('circle', { cx: xm(412.3), cy: YB - 22, r: 9, fill: '#F87171' }, s3crack);
  const s3lab = el('text', { x: xm(412.3) + 36, y: YB - 40, fill: '#F8FAFC', 'font-family': 'Red Hat Mono', 'font-size': 24 }, s3crack);
  s3lab.textContent = 'crack · 412.3 m ± 0.2 m · right wall';
  const psvg = $('plate-svg');
  el('rect', { x: 0, y: 0, width: 220, height: 220, fill: '#F8FAFC', rx: 6 }, psvg);
  const code = [[1,1,1,1,1,1,1,1],[1,0,0,1,0,1,0,1],[1,1,0,0,1,0,0,1],[1,0,1,0,0,1,1,1],[1,0,0,1,1,0,0,1],[1,1,0,1,0,0,1,1],[1,0,1,0,1,1,0,1],[1,1,1,1,1,1,1,1]];
  code.forEach((row, r) => row.forEach((v, c) => { if (v) el('rect', { x: 14 + c * 24, y: 14 + r * 24, width: 24, height: 24, fill: '#0B1220' }, psvg); }));

  // S4
  const s4svg = $('s4-strip');
  const s4 = makeStrip(s4svg);
  s4.plates.forEach((p) => p.node.setAttribute('opacity', 1));
  const COV_R = [[0, 330], [360, 720], [750, 1000]], COV_L = [[0, 420], [450, 540], [580, 1000]];
  const covR = COV_R.map(() => el('rect', { y: YB - 26, height: 20, fill: 'rgba(110,231,168,0.75)', x: 0, width: 0 }, s4svg));
  const covL = COV_L.map(() => el('rect', { y: YT + 6, height: 20, fill: 'rgba(110,231,168,0.75)', x: 0, width: 0 }, s4svg));
  const cone = el('path', { fill: 'rgba(250,204,21,0.45)', d: '', opacity: 0 }, s4svg);
  const walker = el('g', {}, s4svg);
  el('circle', { cx: 0, cy: 0, r: 16, fill: '#93B4FF', stroke: '#0B1220', 'stroke-width': 3 }, walker);
  const arrow = el('path', { d: 'M 6 -7 L 16 0 L 6 7', fill: 'none', stroke: '#0B1220', 'stroke-width': 3 }, walker);
  const ping = el('circle', { cx: xm(806.5), cy: YB - 16, r: 10, fill: 'none', stroke: '#F87171', 'stroke-width': 4, opacity: 0 }, s4svg);
  const pingDot = el('circle', { cx: xm(806.5), cy: YB - 16, r: 8, fill: '#F87171', opacity: 0 }, s4svg);

  // S7 flywheel
  const fly = $('fly');
  const FC = { x: 560, y: 440 }, FR = 340;
  const fdefs = el('defs', {}, fly);
  const mk = el('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, fdefs);
  el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#93B4FF' }, mk);
  const NODES = ['Run on the phone', 'Upload after the run', 'Review + miss audit', 'Labels · human or gauge', 'Dataset · split by section', 'Training', 'Shadow test · archived runs', 'Release gate'];
  const nodePos = NODES.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / NODES.length; return { x: FC.x + FR * Math.cos(a), y: FC.y + FR * Math.sin(a) }; });
  const edges = nodePos.map((p, i) => {
    const q = nodePos[(i + 1) % NODES.length];
    const a1 = Math.atan2(p.y - FC.y, p.x - FC.x) + 0.30, a2 = Math.atan2(q.y - FC.y, q.x - FC.x) - 0.30;
    const p1 = { x: FC.x + FR * Math.cos(a1), y: FC.y + FR * Math.sin(a1) }, p2 = { x: FC.x + FR * Math.cos(a2), y: FC.y + FR * Math.sin(a2) };
    return el('path', { d: `M ${p1.x} ${p1.y} A ${FR} ${FR} 0 0 1 ${p2.x} ${p2.y}`, fill: 'none', stroke: i === NODES.length - 1 ? '#FACC15' : '#93B4FF', 'stroke-width': 4, 'marker-end': 'url(#arr)', opacity: 0 }, fly);
  });
  const nodes = NODES.map((label, i) => {
    const g = el('g', { opacity: 0 }, fly);
    const p = nodePos[i];
    el('rect', { x: p.x - 150, y: p.y - 38, width: 300, height: 76, rx: 12, fill: '#162033', stroke: i >= 3 ? '#93B4FF' : '#475569', 'stroke-width': 2 }, g);
    const tx = el('text', { x: p.x, y: p.y + 9, fill: '#F8FAFC', 'font-family': 'Lato', 'font-weight': 700, 'font-size': 23, 'text-anchor': 'middle' }, g);
    tx.textContent = label;
    return g;
  });
  const dl = el('text', { x: FC.x - 260, y: FC.y - FR - 70, fill: '#FDE68A', 'font-family': 'Lato', 'font-weight': 700, 'font-size': 24, opacity: 0 }, fly);
  dl.textContent = 'phones download the new model set when docked';
  const centre = el('g', { opacity: 0 }, fly);
  const c1 = el('text', { x: FC.x, y: FC.y - 8, fill: '#F8FAFC', 'font-family': 'Red Hat Display', 'font-weight': 700, 'font-size': 30, 'text-anchor': 'middle' }, centre);
  c1.textContent = 'Every record keeps';
  const c2 = el('text', { x: FC.x, y: FC.y + 32, fill: '#93B4FF', 'font-family': 'Red Hat Mono', 'font-size': 24, 'text-anchor': 'middle' }, centre);
  c2.textContent = 'its model set and versions';
  const planned = el('text', { x: FC.x, y: FC.y - 70, fill: '#FDE68A', 'font-family': 'Red Hat Mono', 'font-size': 22, 'text-anchor': 'middle' }, fly);
  planned.textContent = 'PLANNED · P1';

  // S6 platform tour (crops in CSS px of 1440-wide screenshots)
  const VPW = 1700, VPH = 800, AR = VPW / VPH;
  const SHOTS = { runs: 'Runs', map: 'Map and coverage', queue: 'Review queue', crack_detail: 'Crack detail and review', audit: 'Miss audit' };
  const imgs = {};
  for (const k in SHOTS) { const im = document.createElement('img'); im.src = `assets/ui_${k}.png`; im.style.width = '1440px'; $('s6-vp').appendChild(im); imgs[k] = im; }
  const K6 = [
    { c: 0, img: 'runs', x: 0, y: 0, w: 1440 },
    { c: 'The map', img: 'map', x: 0, y: 0, w: 1440 },
    { c: 'circle', img: 'map', x: 250, y: 170, w: 900 },
    { c: 'not seen', img: 'map', x: 0, y: 560, w: 1440 },
    { c: 'review queue', img: 'queue', x: 0, y: 40, w: 1440 },
    { c: 'where a width', img: 'queue', x: 560, y: 240, w: 880 },
    { c: 'doubts', img: 'queue', x: 360, y: 620, w: 1080 },
    { c: 'A reviewer', img: 'crack_detail', x: 0, y: 0, w: 1440 },
    { c: 'miss audit', img: 'audit', x: 0, y: 0, w: 1440 },
    { c: 'count the cracks', img: 'audit', x: 0, y: 150, w: 1150 },
  ].map((k) => ({ ...k, at: k.c === 0 ? 0 : cue('S6', k.c) - 0.3 }));
  function place(img, crop, o) {
    const s = VPW / crop.w;
    img.style.transform = `translate(${-crop.x * s}px, ${-crop.y * s}px) scale(${s})`;
    img.style.opacity = o;
  }

  // ---------------------------------------------------------------- render
  const sceneEls = TL.scenes.map((s) => ({ s, node: $(s.id) }));
  const tt = $('tt');
  const cap = document.querySelector('#caption span');

  window.render = function (t) {
    let cur = TL.scenes[0];
    for (const { s, node } of sceneEls) {
      const o = Math.min(fade(t, s.start - 0.25, 0.5), 1 - fade(t, s.end - 0.25, 0.5));
      node.style.opacity = clamp(o);
      node.style.display = o > 0.001 ? 'block' : 'none';
      if (t >= s.start && t < s.end) cur = s;
    }
    const hud = !(cur.id === 'TITLE' || cur.id === 'END');
    $('hud-label').textContent = cur.label;
    $('hud-label').style.opacity = hud ? 1 : 0;
    $('hud-badge').style.opacity = hud ? 1 : 0;
    const c = TL.captions.find((x) => t >= x.start && t < x.end);
    cap.textContent = c ? c.text : '';

    // TITLE
    { const lt = t; show(document.querySelector('#TITLE .title-wrap'), fade(lt, 0.2, 0.8), 30); }

    // S1
    { const s = S.S1, lt = t - s.start;
      const keys = [[0, 290, 610, 380], [cue('S1', 'spalling') - 1.2, 300, 600, 380], [cue('S1', 'spalling') + 0.2, 1480, 380, 400],
        [cue('S1', 'located'), 880, 210, 430], [cue('S1', 'one-kilometre'), 960, 470, 300], [cue('S1', 'Satellite'), 960, 470, 220], [s.end - s.start, 600, 560, 200]];
      let k = 0; while (k < keys.length - 2 && lt >= keys[k + 1][0]) k++;
      const a = keys[k], b = keys[k + 1], f = ease((lt - a[0]) / Math.max(0.01, Math.min(1.6, b[0] - a[0])));
      beam.setAttribute('cx', lerp(a[1], b[1], f)); beam.setAttribute('cy', lerp(a[2], b[2], f));
      const r = lerp(a[3], b[3], f); beam.setAttribute('rx', r * 1.15); beam.setAttribute('ry', r);
      show($('s1-crack'), fade(lt, 1.0) * (1 - fade(lt, cue('S1', 'spalling') - 0.6)));
      show($('s1-spall'), fade(lt, cue('S1', 'spalling')) * (1 - fade(lt, cue('S1', 'located') + 1.0)));
      document.querySelectorAll('#s1-list > div').forEach((d) => show(d, fade(lt, cue('S1', d.dataset.cue))));
      document.querySelectorAll('#s1-facts > div').forEach((d, i) => show(d, fade(lt, cue('S1', d.dataset.cue) + i * 0.25)));
    }

    // S2
    { const s = S.S2, lt = t - s.start;
      if (tt.contentWindow && tt.contentWindow.setAngle && t > s.start - 0.3 && t < s.end + 0.3) tt.contentWindow.setAngle(-30 + 360 * lt / (s.end - s.start));
      show(document.querySelector('.concept-list h2'), fade(lt, 0.2));
      document.querySelectorAll('.concept-list > div').forEach((d) => show(d, fade(lt, cue('S2', d.dataset.cue) - 0.2)));
    }

    // S3
    { const s = S.S3, lt = t - s.start, c0 = cue('S3', 'small printed plates'), c1 = cue('S3', 'reference points'), c2 = cue('S3', 'stated error');
      show($('s3-plate'), fade(lt, c0 - 0.5), 30);
      show($('s3-text'), fade(lt, c0), 20);
      s3.plates.forEach((p, i) => p.node.setAttribute('opacity', fade(lt, c0 + 0.4 + (p.m / 100) * 0.12, 0.3)));
      pulses.forEach((p, i) => { const ph = clamp((lt - c1 - (s3.plates[i].m / 100) * 0.08) / 1.2); p.setAttribute('r', 10 + 26 * ph); p.setAttribute('opacity', ph > 0 && ph < 1 ? 1 - ph : 0); });
      s3crack.setAttribute('opacity', fade(lt, c2 - 0.3));
    }

    // S4
    { const s = S.S4, lt = t - s.start;
      const cStart = cue('S4', 'starts at the plate'), cTurn = cue('S4', 'turns the camera head'), cFar = cue('S4', 'walks to the far end');
      const cCrack = cue('S4', 'When a crack'), cSecond = cue('S4', 'second alert');
      const p1a = cFar, p1b = cFar + 4.0, p2a = p1b + 0.4, p2b = p2a + 4.0;
      let m = 0, pass = 1;
      if (lt < p1a) m = 0; else if (lt < p1b) m = 1000 * ease((lt - p1a) / 4.0) ; else if (lt < p2a) m = 1000; else { pass = 2; m = 1000 * (1 - ease((lt - p2a) / 4.0)); }
      walker.setAttribute('transform', `translate(${xm(m)}, ${(YT + YB) / 2}) rotate(${pass === 1 ? 0 : 180})`);
      walker.setAttribute('opacity', fade(lt, cStart - 0.3));
      const y0 = (YT + YB) / 2, ty = pass === 1 ? YB - 4 : YT + 4, spread = 70;
      cone.setAttribute('d', `M ${xm(m)} ${y0} L ${xm(m) - spread} ${ty} L ${xm(m) + spread} ${ty} Z`);
      cone.setAttribute('opacity', fade(lt, cTurn) * (1 - fade(lt, p2b + 0.6)));
      const doneR = lt < p1a ? 0 : (lt < p1b ? m : 1000);
      COV_R.forEach((iv, i) => { const e = Math.min(iv[1], doneR); covR[i].setAttribute('x', xm(iv[0])); covR[i].setAttribute('width', Math.max(0, xm(e) - xm(iv[0]))); });
      const doneL = lt < p2a ? 1000 : m;
      COV_L.forEach((iv, i) => { const b0 = Math.max(iv[0], doneL); covL[i].setAttribute('x', xm(b0)); covL[i].setAttribute('width', Math.max(0, xm(iv[1]) - xm(b0))); });
      show($('s4-legend'), fade(lt, cTurn), 0);
      show($('s4-passes'), fade(lt, cue('S4', 'Two passes')));
      show($('s4-ex1'), fade(lt, cCrack));
      show($('s4-ex2'), fade(lt, cSecond));
      show($('s4-net'), fade(lt, cue('S4', 'No network')));
      const ph = Math.max(0, lt - cCrack) % 1.2 / 1.2;
      ping.setAttribute('r', 10 + 30 * ph); ping.setAttribute('opacity', lt > cCrack ? (1 - ph) : 0);
      pingDot.setAttribute('opacity', fade(lt, cCrack, 0.3));
      const ph4 = $('s4-phone');
      show(ph4, fade(lt, cStart - 0.4), 40);
      ph4.querySelector('[data-k=precheck]').style.opacity = 1 - fade(lt, cCrack - 0.2, 0.4);
      ph4.querySelector('[data-k=run]').style.opacity = fade(lt, cCrack - 0.2, 0.4) * (1 - fade(lt, cSecond - 0.2, 0.4));
      ph4.querySelector('[data-k=alert]').style.opacity = fade(lt, cSecond - 0.2, 0.4);
      const shake = lt > cCrack && lt < cCrack + 0.9 ? Math.sin(lt * 70) * 6 : (lt > cSecond && lt < cSecond + 0.9 ? Math.sin(lt * 70) * 6 : 0);
      ph4.style.transform += ` translateX(${shake}px)`;
    }

    // S5
    { const s = S.S5, lt = t - s.start, cEst = cue('S5', 'The platform estimates');
      show($('s5-phone'), fade(lt, 0.1), 40);
      document.querySelectorAll('#s5-steps > div').forEach((d) => show(d, fade(lt, cue('S5', d.dataset.cue) - 0.2)));
      show($('s5-runs'), fade(lt, cEst - 0.5), 30);
      const hc = $('s5-hl-cov'), ht = $('s5-hl-tel');
      Object.assign(hc.style, { left: '388px', top: '150px', width: '180px', height: '250px', opacity: fade(lt, cEst + 0.5) * (1 - fade(lt, cue('S5', 'temperature') - 0.2)) });
      Object.assign(ht.style, { left: '752px', top: '150px', width: '226px', height: '250px', opacity: fade(lt, cue('S5', 'temperature')) });
    }

    // S6
    { const s = S.S6, lt = t - s.start;
      let k = 0; while (k < K6.length - 1 && lt >= K6[k + 1].at) k++;
      const kf = K6[k], prev = K6[k - 1];
      for (const name in imgs) imgs[name].style.opacity = 0;
      let crop = kf;
      if (prev && prev.img === kf.img) {
        const f = ease((lt - kf.at) / 1.4);
        crop = { x: lerp(prev.x, kf.x, f), y: lerp(prev.y, kf.y, f), w: lerp(prev.w, kf.w, f) };
      }
      const xf = prev && prev.img !== kf.img ? fade(lt, kf.at, 0.5) : 1;
      if (xf < 1) place(imgs[prev.img], prev, 1);
      place(imgs[kf.img], crop, xf);
      $('s6-cap').textContent = SHOTS[kf.img] + ' · sample data';
    }

    // S7
    { const s = S.S7, lt = t - s.start;
      const times = [0.2, 0.5, cue('S7', 'Every review'), cue('S7', 'Every review') + 0.5, cue('S7', 'train the next'), cue('S7', 'train the next') + 0.5,
        cue('S7', 'tested on archived'), cue('S7', 'tested on archived') + 0.6];
      nodes.forEach((n, i) => n.setAttribute('opacity', fade(lt, times[i])));
      edges.forEach((e, i) => e.setAttribute('opacity', i === NODES.length - 1 ? fade(lt, cue('S7', 'Phones download')) : fade(lt, times[i + 1])));
      dl.setAttribute('opacity', fade(lt, cue('S7', 'Phones download')));
      centre.setAttribute('opacity', fade(lt, cue('S7', 'every record keeps')));
      planned.setAttribute('opacity', fade(lt, 0.3));
      show($('s7-phone'), fade(lt, cue('S7', 'Phones download') - 0.3), 40);
    }

    // S8
    { const s = S.S8, lt = t - s.start;
      document.querySelectorAll('.status .card').forEach((d) => show(d, fade(lt, cue('S8', d.dataset.cue) - 0.2), 30));
    }

    // END
    { const s = S.END, lt = t - s.start; show(document.querySelector('#END .title-wrap'), fade(lt, 0.3, 0.8), 30); }
    return true;
  };

  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })));
  await new Promise((r) => { const w = () => (tt.contentWindow && tt.contentWindow.turntableReady ? r() : setTimeout(w, 100)); w(); });
  window.render(0);
  window.stageReady = { total: TL.total, frames: TL.frames, fps: TL.fps };
})();
