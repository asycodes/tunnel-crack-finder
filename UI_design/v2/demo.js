// v2 demo wiring for the Stitch screens (solution_design_v2.md). Reads window.DEMO_DATA (demo_data.js), derives the
// values each screen shows, renders the screen and links the screens together.
// All values are illustrative sample data (see demo_data.js).
(function () {
  var D = window.DEMO_DATA;
  if (!D) { console.error('demo_data.js not loaded'); return; }

  var PAGES = {
    runs: 'runs_tunnel_crack_monitor.html',
    map: 'map_tunnel_crack_monitor.html',
    queue: 'queue_tunnel_crack_monitor.html',
    health: 'health_tunnel_crack_monitor.html',
    audit: 'audit_tunnel_crack_monitor.html',
    detail: 'crack_detail_tunnel_crack_monitor.html'
  };
  var SURF = { wall_left: 'WL', wall_right: 'WR', ceiling: 'C', floor: 'F' };
  var SURF_NAME = { wall_left: 'wall left', wall_right: 'wall right', ceiling: 'ceiling', floor: 'floor' };
  var SEV_ORDER = ['S1', 'S2', 'S3'];

  // ------------------------------------------------------------------ helpers
  function $(id) { return document.getElementById(id); }
  function setText(id, text) { var el = $(id); if (el) el.textContent = text; }
  function go(url) { window.location.href = url; }
  function store(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} }
  function load(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function pct(x) { return Math.round(x * 100) + ' %'; }
  function fmt(x, d) { return x == null ? '--' : x.toFixed(d); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function runById(id) { return D.runs.filter(function (r) { return r.run_id === id; })[0]; }
  function crackById(id) { return D.cracks.filter(function (c) { return c.crack_id === id; })[0]; }
  function modelOf(runId) {
    var r = runById(runId);
    return D.models.filter(function (m) { return m.model_set === r.model_set; })[0];
  }
  function auditOf(runId) { return D.audit_frames.filter(function (a) { return a.run_id === runId; }); }
  function auditSummary(frames) {
    var done = frames.filter(function (a) { return a.status === 'no_crack' || a.status === 'cracks_marked'; });
    var vis = 0, mat = 0;
    done.forEach(function (a) { vis += a.visible_cracks; mat += a.matched_records; });
    return { total: frames.length, reviewed: done.length, cannot: frames.filter(function (a) { return a.status === 'cannot_judge'; }).length,
      visible: vis, matched: mat, missed: vis - mat };
  }
  function cracksOf(runId) { return D.cracks.filter(function (c) { return c.run_id === runId; }); }

  function ruleSeverity(c) {
    if (c.width_mm == null) return null;
    if (c.width_mm < D.severity_rule.s1_below_mm) return 'S1';
    if (c.width_mm < D.severity_rule.s2_below_mm) return 'S2';
    return 'S3';
  }

  // Derived values for one record: flags, final severity and its source, display severity.
  function derive(c) {
    var rule = ruleSeverity(c);
    var flags = c.flags.slice();
    if (rule && c.vlm_severity && rule !== c.vlm_severity) flags.push('rule_vlm_disagree');
    if (c.width_mm == null) flags.push(c.view_incidence_deg > D.max_incidence_deg ? 'oblique_view' : 'no_scale');
    if (c.width_mm != null && c.width_uncertainty_mm != null &&
        [D.severity_rule.s1_below_mm, D.severity_rule.s2_below_mm].some(function (t) { return Math.abs(c.width_mm - t) <= c.width_uncertainty_mm; })) flags.push('borderline_severity');
    if (c.vlm_class_check && c.vlm_class_check !== 'crack' && c.vlm_class_check !== 'spalling') flags.push('vlm_not_crack');
    if (c.det_confidence < D.low_confidence_below || (c.vlm_confidence != null && c.vlm_confidence < D.low_confidence_below)) flags.push('low_confidence');
    if (c.chainage_m == null) flags.push('position_unknown');
    else if (c.position_error_m > D.position_target_m) flags.push('position_error_gt_target');
    var sev, src;
    if (c.review) { sev = c.review.human_severity; src = 'human'; }
    else if (rule) { sev = rule; src = 'rule'; }
    else { sev = c.vlm_severity; src = 'vlm'; }
    var isCrack = !(c.review && c.review.human_class === 'other');
    // Map marker: human grade if reviewed, else the size rule, else '?' (no scale)
    var mapSev = c.review ? (c.review.human_severity || '?') : (rule || '?');
    return { rule: rule, flags: flags, severity: sev, source: src, isCrack: isCrack, mapSev: mapSev,
      has: function (f) { return flags.indexOf(f) !== -1; } };
  }

  function strata(c, d) {
    var s = ['all'];
    if (d.has('rule_vlm_disagree')) s.push('disagreement');
    if (d.has('low_confidence')) s.push('low confidence');
    if (d.has('no_scale')) s.push('no scale');
    if (d.has('oblique_view')) s.push('oblique view');
    if (d.has('borderline_severity')) s.push('borderline');
    if (d.has('vlm_not_crack')) s.push('vlm not crack');
    if (d.rule === 'S3' || c.vlm_severity === 'S3') s.push('proposed S3');
    if (d.has('random_sample')) s.push('random sample');
    if (d.has('position_unknown')) s.push('position unknown');
    return s;
  }

  function priorityScore(c, d) {
    return (d.has('rule_vlm_disagree') ? 8 : 0) + ((d.rule === 'S3' || c.vlm_severity === 'S3') ? 4 : 0) +
      (d.has('position_unknown') ? 4 : 0) + (d.has('no_scale') || d.has('oblique_view') ? 2 : 0) + (d.has('vlm_not_crack') ? 3 : 0) + (d.has('borderline_severity') ? 2 : 0) + (d.has('low_confidence') ? 1 : 0) +
      (d.has('random_sample') ? 0.5 : 0);
  }

  // Unreviewed records across all runs, highest priority first
  function queueOrder() {
    return D.cracks.filter(function (c) { return !c.review; }).sort(function (a, b) {
      var pa = priorityScore(a, derive(a)), pb = priorityScore(b, derive(b));
      if (pb !== pa) return pb - pa;
      return (a.chainage_m == null ? 1e9 : a.chainage_m) - (b.chainage_m == null ? 1e9 : b.chainage_m);
    });
  }

  function coverageFraction(run) {
    if (!run.coverage || run.sync.state === 'uploading') return null;
    var total = 0;
    Object.keys(run.coverage).forEach(function (k) {
      run.coverage[k].forEach(function (seg) { total += seg[1] - seg[0]; });
    });
    return total / (4 * D.tunnel.length_m);
  }

  function coverageBySurface(run) {
    var out = {};
    Object.keys(run.coverage).forEach(function (k) {
      var t = 0;
      run.coverage[k].forEach(function (seg) { t += seg[1] - seg[0]; });
      out[k] = t / D.tunnel.length_m;
    });
    return out;
  }

  function posText(c) {
    return c.chainage_m == null ? '-- (no position)' : c.chainage_m.toFixed(1) + ' m ±' + c.position_error_m.toFixed(1) + ' m';
  }
  function widthText(c) {
    return c.width_mm == null ? '--' : c.width_mm.toFixed(1) + (c.width_uncertainty_mm != null ? ' ±' + c.width_uncertainty_mm.toFixed(1) : '') + ' mm';
  }
  var CHECK_NAME = { crack: 'crack', spalling: 'spalling', construction_joint: 'construction joint', formwork_line: 'formwork line',
    stain: 'stain', cable_shadow: 'cable shadow', other: 'other' };
  function checkText(c) {
    return c.vlm_class_check ? CHECK_NAME[c.vlm_class_check] + ' (' + pct(c.vlm_class_confidence) + ')' : '--';
  }
  function noWidthReason(c) {
    return c.view_incidence_deg > D.max_incidence_deg ? 'oblique view, ' + c.view_incidence_deg + '°' : 'no scale';
  }
  function latLon(c) {
    if (c.chainage_m == null) return null;
    var p = D.tunnel.portal_start, b = D.tunnel.bearing_deg * Math.PI / 180;
    var lat = p.lat + c.chainage_m * Math.cos(b) / 111320;
    var lon = p.lon + c.chainage_m * Math.sin(b) / (111320 * Math.cos(p.lat * Math.PI / 180));
    return lat.toFixed(6) + ', ' + lon.toFixed(6);
  }

  var BADGE = {
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    error: 'bg-error-container text-on-error-container',
    info: 'bg-primary-tint text-on-primary-tint',
    neutral: 'bg-surface-container-low text-on-surface-variant'
  };
  function badge(kind, icon, text) {
    return '<span role="status" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-outline-variant ' + BADGE[kind] + '">' +
      (icon ? '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">' + icon + '</span>' : '') +
      '<span class="font-label text-label-sm">' + esc(text) + '</span></span>';
  }
  var FLAG_BADGE = {
    rule_vlm_disagree: ['error', 'warning', 'disagree'],
    no_scale: ['warning', 'straighten', 'no scale'],
    oblique_view: ['warning', 'rotate_right', 'oblique'],
    borderline_severity: ['warning', 'swap_vert', 'borderline'],
    vlm_not_crack: ['error', 'block', 'VLM: not a crack'],
    position_unknown: ['error', 'location_off', 'no position'],
    position_error_gt_target: ['warning', 'my_location', 'pos ±>' + D.position_target_m + ' m'],
    low_confidence: ['warning', 'help', 'low conf'],
    low_quality_evidence: ['neutral', 'blur_on', 'poor image'],
    random_sample: ['info', 'shuffle', 'random']
  };
  function flagBadges(d) {
    return d.flags.filter(function (f) { return FLAG_BADGE[f]; }).map(function (f) {
      var b = FLAG_BADGE[f]; return badge(b[0], b[1], b[2]);
    }).join(' ');
  }

  function rowFromTemplate(templateId) {
    return $(templateId).content.firstElementChild.cloneNode(true);
  }
  function cellText(tr, i, text) { tr.children[i].querySelector('span').textContent = text; }

  // ------------------------------------------------------------------ navigation
  // v2: a Miss audit tab is added between Queue and Health on every screen
  (function () {
    var health = $('tab-health');
    if (!health || $('tab-audit')) return;
    var audit = health.cloneNode(true);
    audit.id = 'tab-audit';
    audit.setAttribute('aria-controls', 'panel-audit');
    audit.querySelector('span').textContent = 'Miss audit';
    var offTab = document.querySelector('[role="tab"][aria-selected="false"]');
    audit.className = offTab.className;
    audit.setAttribute('aria-selected', 'false');
    audit.tabIndex = -1;
    health.parentNode.insertBefore(audit, health);
    if (document.body.getAttribute('data-demo-page') === 'audit') {
      var q = $('tab-queue');
      var on = q.className, off = offTab.className;
      q.className = off; q.setAttribute('aria-selected', 'false'); q.tabIndex = -1;
      audit.className = on; audit.setAttribute('aria-selected', 'true'); audit.tabIndex = 0;
    }
  })();
  var tabs = { 'tab-runs': PAGES.runs, 'tab-map': PAGES.map, 'tab-queue': PAGES.queue, 'tab-audit': PAGES.audit, 'tab-health': PAGES.health };
  Object.keys(tabs).forEach(function (id) {
    var tab = $(id);
    if (!tab) return;
    tab.addEventListener('click', function () {
      if (tab.getAttribute('aria-selected') !== 'true' || document.title.indexOf('Crack detail') === 0) go(tabs[id]);
    });
  });
  document.querySelectorAll('a[href$="Queue.html"]').forEach(function (a) { a.href = PAGES.queue; });

  function openCrackPage(id) { store('tcm_selected_crack', id); go(PAGES.detail); }

  var page = document.body.getAttribute('data-demo-page');

  // ------------------------------------------------------------------ Runs
  if (page === 'runs') {
    var tbody = $('runs-tbody');
    var statusEl = $('selection-status');
    var totalUnreviewed = 0;

    // Add Passes and Telemetry columns to the header and the row template
    var headRow = document.querySelector('thead tr');
    var tplRow = $('run-row-template').content.firstElementChild;
    function addColumn(afterIndex, title) {
      var th = headRow.children[1].cloneNode(true);
      th.querySelector('span').textContent = title;
      headRow.insertBefore(th, headRow.children[afterIndex + 1]);
      var td = tplRow.children[1].cloneNode(true);
      tplRow.insertBefore(td, tplRow.children[afterIndex + 1]);
    }
    addColumn(2, 'Passes');          // after Length
    addColumn(6, 'Device telemetry'); // after Unreviewed (index 6 once Passes is in)
    headRow.children[4].querySelector('span').textContent = 'Coverage (est.)';
    headRow.children[2].querySelector('span').textContent = 'Walked (m)';

    var THERMAL = { nominal: 'success', fair: 'info', serious: 'warning', critical: 'error' };
    D.runs.forEach(function (run) {
      var recs = cracksOf(run.run_id);
      var uploading = run.sync.state === 'uploading';
      var cracks = recs.filter(function (c) { return derive(c).isCrack; }).length;
      var unrev = recs.filter(function (c) { return !c.review; }).length;
      totalUnreviewed += unrev;
      var cov = coverageFraction(run);
      var tr = rowFromTemplate('run-row-template');
      tr.setAttribute('data-run-id', run.run_id);
      tr.setAttribute('aria-label', 'Open run ' + run.run_id + ' on Map');
      cellText(tr, 0, run.run_id);
      cellText(tr, 1, run.date);
      cellText(tr, 2, run.walked_m + ' m');
      tr.children[3].innerHTML = run.passes >= D.recommended_passes ? badge('success', 'check', run.passes + ' (recommended)') :
        badge('warning', 'info', run.passes + ' of ' + D.recommended_passes + ' recommended');
      if (cov == null) {
        cellText(tr, 4, '--');
        tr.children[4].title = 'Computed when the upload is complete';
      } else {
        var per = coverageBySurface(run);
        tr.children[4].innerHTML = '<div class="flex flex-col items-end"><span class="font-mono text-mono-md">≈' + pct(cov) + '</span>' +
          '<span class="font-mono text-mono-sm text-on-surface-variant">' +
          ['wall_left', 'wall_right', 'ceiling', 'floor'].map(function (s) { return SURF[s] + ' ' + Math.round(per[s] * 100); }).join(' · ') +
          '</span></div>';
        tr.children[4].title = 'Estimated from camera pose and the cross-section model: ' + run.coverage_model +
          (run.sync.state === 'partial' ? ' (uploaded passes only)' : '');
      }
      cellText(tr, 5, uploading ? '--' : cracks + (cracks === 1 ? ' crack' : ' cracks'));
      cellText(tr, 6, uploading ? '--' : unrev + ' unreviewed');
      var t = run.telemetry;
      if (!t) tr.children[7].innerHTML = '<span class="font-mono text-mono-sm text-on-surface-variant">--</span>';
      else {
        tr.children[7].innerHTML = '<div class="flex flex-col items-start gap-gutter-xs">' + badge(THERMAL[t.thermal_peak], 'device_thermostat', 'peak ' + t.thermal_peak) +
          '<span class="font-mono text-mono-sm text-on-surface-variant">' + t.fps_median + ' fps (min ' + t.fps_min + ') · battery ' +
          t.battery_start_pct + '→' + t.battery_end_pct + ' %</span></div>';
        tr.children[7].title = 'Measured on the phone: frames dropped ' + t.frames_dropped_pct + ' %, VLM latency median ' + t.vlm_latency_median_s +
          ' s (p95 ' + t.vlm_latency_p95_s + ' s), VLM queue max ' + t.vlm_queue_max + ', LED battery at end ' + t.led_battery_end_pct + ' %' +
          (t.thermal_serious_from_m != null ? ', thermal state serious or worse from ' + t.thermal_serious_from_m + ' m walked' : '');
      }
      var sync;
      if (run.sync.state === 'complete') sync = badge('success', 'check_circle', 'Sync complete');
      else if (run.sync.state === 'uploading') sync = badge('info', 'cloud_upload', 'Uploading ' + run.sync.uploaded_pct + ' %');
      else sync = '<span class="flex flex-col items-start gap-gutter-xs">' + badge('warning', 'sync_problem', 'Partial: ' + run.sync.uploaded) +
        '<button type="button" data-resume class="inline-flex items-center px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-primary-tint hover:border-primary font-label text-label-md">Resume</button></span>';
      tr.children[8].innerHTML = '<div class="flex items-center justify-between gap-gutter-md">' + sync +
        '<span class="material-symbols-outlined text-[18px] text-outline" aria-hidden="true">' + (uploading ? 'hourglass_top' : 'chevron_right') + '</span></div>';
      function open(e) {
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        if (uploading) {
          statusEl.textContent = run.run_id + ' is still uploading; records appear when processing finishes.';
          statusEl.classList.remove('hidden');
          return;
        }
        store('tcm_selected_run', run.run_id);
        go(PAGES.map);
      }
      tr.addEventListener('click', open);
      tr.addEventListener('keydown', open);
      var resume = tr.querySelector('[data-resume]');
      if (resume) resume.addEventListener('click', function (e) {
        e.stopPropagation();
        statusEl.textContent = 'Resuming upload for ' + run.run_id + ' (' + run.sync.uploaded + ' uploaded; demo: nothing is sent).';
        statusEl.classList.remove('hidden');
      });
      tbody.appendChild(tr);
    });
    setText('runs-count', D.runs.length + ' runs');
    setText('runs-unreviewed', totalUnreviewed + ' unreviewed total');
  }

  // ------------------------------------------------------------------ Map
  if (page === 'map') {
    var viewable = D.runs.filter(function (r) { return r.coverage; });
    var run = runById(load('tcm_selected_run')) || viewable[0];
    if (!run.coverage) run = viewable[0];
    var recs = cracksOf(run.run_id);
    var cracksShown = recs.filter(function (c) { return derive(c).isCrack; });

    // Run selector
    var label = $('map-run-label');
    var sel = document.createElement('select');
    sel.className = label.className + ' cursor-pointer';
    sel.setAttribute('aria-label', 'Run shown on the map');
    viewable.forEach(function (r) {
      var o = document.createElement('option');
      o.value = r.run_id; o.textContent = r.run_id + ' · ' + r.date;
      if (r.run_id === run.run_id) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { store('tcm_selected_run', sel.value); window.location.reload(); });
    label.parentNode.replaceChild(sel, label);

    var cov = coverageFraction(run);
    setText('map-anchor', 'anchor: ' + run.anchor + ' | position: ' + run.position_method);
    setText('map-summary', '≈' + pct(cov) + ' coverage (estimated) · ' + cracksShown.length + ' cracks · ' + run.passes +
      (run.passes === 1 ? ' pass' : ' passes') + (run.passes < D.recommended_passes ? ' (' + D.recommended_passes + ' recommended)' : ''));

    var sevStyle = {
      'S1': { fill: '#0037B0', halo: 'rgba(0, 55, 176, 0.16)', bg: '#EFF4FF', text: '#0037B0' },
      'S2': { fill: '#9B4500', halo: 'rgba(155, 69, 0, 0.18)', bg: '#FFDBCA', text: '#532200' },
      'S3': { fill: '#B91C1C', halo: 'rgba(185, 28, 28, 0.18)', bg: '#FFDAD6', text: '#690005' },
      '?': { fill: '#64748B', halo: 'rgba(100, 116, 139, 0.20)', bg: '#F1F5F9', text: '#0F172A' }
    };
    var laneY = { ceiling: 26, wall_left: 86, wall_right: 146, floor: 206 };
    var NS = 'http://www.w3.org/2000/svg';
    function svg(tag, attrs, parent) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (parent) parent.appendChild(el);
      return el;
    }
    var L = D.tunnel.length_m;
    function alignmentXY(m) {
      var x = 60 + (m / L) * 1080, y = 112;
      if (m > 380 && m < 740) { var t = (m - 380) / 360; y = 112 - t * t * (3 - 2 * t) * 26; }
      else if (m >= 740) y = 86;
      return { x: x, y: y };
    }

    var lanes = $('lining-lanes');
    Object.keys(laneY).forEach(function (s) {
      svg('rect', { x: 110, y: laneY[s], width: 1020, height: 34, fill: 'url(#not-inspected-hatch)', stroke: '#94A3B8', 'stroke-width': 1 }, lanes);
      (run.coverage[s] || []).forEach(function (seg) {
        svg('rect', { x: 110 + seg[0] / L * 1020, y: laneY[s], width: (seg[1] - seg[0]) / L * 1020, height: 34, fill: '#DCE4EF', stroke: '#64748B', 'stroke-width': 1 }, lanes);
      });
    });
    // Per-surface coverage at the right end of each lane
    var perSurf = coverageBySurface(run);
    Object.keys(laneY).forEach(function (s) {
      var tx = svg('text', { x: 1196, y: laneY[s] + 22, fill: '#475569', 'font-family': "'Red Hat Mono', monospace", 'font-size': 11, 'text-anchor': 'end' }, lanes);
      tx.textContent = '≈' + Math.round(perSurf[s] * 100) + '%';
    });
    if (run.sync.state === 'partial') {
      var t = svg('text', { x: 620, y: 254, fill: '#532200', 'font-family': "'Red Hat Mono', monospace", 'font-size': 11, 'text-anchor': 'middle' }, lanes);
      t.textContent = 'upload partial: ' + run.sync.uploaded + ' uploaded; the other pass is not shown yet';
    }

    // Fiducial plates: on the alignment and at the bottom edge of each wall lane; missed plates in red
    D.plates.forEach(function (p) {
      var missed = run.plates_missed.indexOf(p.plate_id) !== -1;
      var pt = alignmentXY(p.chainage_m);
      var off = p.wall === 'wall_left' ? -9 : 9;
      var r = svg('rect', { x: pt.x - 3.5, y: pt.y + off - 3.5, width: 7, height: 7, fill: missed ? '#FFFFFF' : '#0F172A', stroke: missed ? '#B91C1C' : '#0F172A', 'stroke-width': missed ? 2 : 1 }, $('alignment-cracks'));
      r.appendChild(document.createElementNS(NS, 'title')).textContent = p.plate_id + (missed ? ' (not detected in this run)' : '');
      var lx = 110 + p.chainage_m / L * 1020, ly = laneY[p.wall] + 30;
      var m = svg('rect', { x: lx - 3, y: ly - 3, width: 6, height: 6, fill: missed ? '#FFFFFF' : '#0F172A', stroke: missed ? '#B91C1C' : '#0F172A', 'stroke-width': missed ? 2 : 1 }, lanes);
      m.appendChild(document.createElementNS(NS, 'title')).textContent = p.plate_id + (missed ? ' (not detected in this run)' : '');
    });

    var selectedId = null;
    var panel = $('crack-detail-panel');
    var liningSection = $('lining-section');
    function openDetail(c) {
      var d = derive(c);
      selectedId = c.crack_id;
      setText('detail-crack-id', c.crack_id);
      setText('detail-position', posText(c));
      setText('detail-surface', SURF[c.surface] + ' (' + SURF_NAME[c.surface] + ')');
      setText('detail-width', c.width_mm == null ? '-- (' + noWidthReason(c) + ')' : widthText(c) + ' (' + c.scale_source + ')');
      setText('detail-severity', (d.severity || '--') + ' · ' + d.source + (d.source === 'vlm' && c.vlm_confidence != null ? ' (' + pct(c.vlm_confidence) + ')' : '') +
        ' · VLM check: ' + checkText(c));
      setText('detail-review', c.review ? 'Reviewed: ' + c.review.action : 'Unreviewed');
      liningSection.classList.remove('lg:col-span-12');
      liningSection.classList.add('lg:col-span-8');
      panel.hidden = false;
      document.querySelectorAll('[data-crack-marker]').forEach(function (el) {
        el.setAttribute('stroke-width', el.getAttribute('data-crack-marker') === c.crack_id ? '2.5' : '1.5');
      });
    }
    function clickable(g, c) {
      g.setAttribute('class', 'cursor-pointer');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.addEventListener('click', function () { openDetail(c); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(c); } });
    }

    var unplaced = [];
    cracksShown.forEach(function (c) {
      var d = derive(c);
      if (c.chainage_m == null) { unplaced.push(c); return; }
      var st = sevStyle[d.mapSev];
      var pt = alignmentXY(c.chainage_m);
      var gTop = svg('g', { 'aria-label': c.crack_id + ' at ' + posText(c) + ', ' + d.mapSev + ' (' + SURF[c.surface] + ')' }, $('alignment-cracks'));
      svg('circle', { cx: pt.x, cy: pt.y, r: Math.max(6, c.position_error_m * 12), fill: st.halo, stroke: st.fill, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, gTop);
      svg('circle', { cx: pt.x, cy: pt.y, r: 5, fill: st.fill, stroke: '#FFFFFF', 'stroke-width': 1.5, 'data-crack-marker': c.crack_id }, gTop);
      clickable(gTop, c);

      var lx = 110 + c.chainage_m / L * 1020, ly = laneY[c.surface];
      var gLane = svg('g', { 'aria-label': d.mapSev + ' (' + SURF[c.surface] + ') at ' + c.chainage_m + ' m' }, $('lining-cracks'));
      svg('circle', { cx: lx, cy: ly + 17, r: 5, fill: st.fill, stroke: '#FFFFFF', 'stroke-width': 1.5, 'data-crack-marker': c.crack_id }, gLane);
      var w = d.mapSev.length * 8 + 12;
      svg('rect', { x: lx - w / 2, y: ly - 16, width: w, height: 15, rx: 3, fill: st.bg, stroke: st.fill, 'stroke-width': 0.75 }, gLane);
      var tx = svg('text', { x: lx, y: ly - 5, fill: st.text, 'font-family': "'Red Hat Mono', monospace", 'font-size': 10.5, 'font-weight': 600, 'text-anchor': 'middle' }, gLane);
      tx.textContent = d.mapSev;
      clickable(gLane, c);
    });

    var legendNote = document.createElement('p');
    legendNote.className = 'font-body text-body-sm text-on-surface-variant mt-gutter-sm';
    legendNote.textContent = 'Coverage is estimated from the camera pose on sharp frames and the cross-section model: ' + run.coverage_model +
      '. A stretch counts only where a ' + D.min_crack_width_mm + ' mm crack would be resolvable. Squares are fiducial plates (red outline: not detected in this run); circles show position error, not confidence.';
    liningSection.appendChild(legendNote);
    var missedList = run.plates_missed;
    if (missedList.length) {
      var mn = document.createElement('p');
      mn.className = 'font-body text-body-sm text-on-warning-container bg-warning-container border border-outline-variant rounded px-gutter-md py-gutter-sm mt-gutter-sm';
      mn.textContent = 'Plate ' + missedList.join(', ') + ' was not detected; position error grows to the next detected plate.';
      liningSection.appendChild(mn);
    }

    if (unplaced.length) {
      var note = document.createElement('p');
      note.className = 'font-body text-body-sm text-on-warning-container bg-warning-container border border-outline-variant rounded px-gutter-md py-gutter-sm mt-gutter-md';
      note.textContent = 'Not on the map: ' + unplaced.map(function (c) { return c.crack_id + ' (' + SURF_NAME[c.surface] + ')'; }).join(', ') +
        '. Position left empty because VIO tracking was lost; the record stays in the Queue.';
      liningSection.appendChild(note);
    }

    $('close-detail-btn').addEventListener('click', function () {
      panel.hidden = true;
      liningSection.classList.remove('lg:col-span-8');
      liningSection.classList.add('lg:col-span-12');
    });
    $('open-in-queue-btn').addEventListener('click', function () { if (selectedId) openCrackPage(selectedId); });
  }

  // ------------------------------------------------------------------ Queue
  if (page === 'queue') {
    var order = queueOrder();
    var qbody = $('queue-tbody');
    var rows = [];
    setText('queue-header', 'All runs · ' + order.length + ' unreviewed');

    // Extra stratum button for records without a position
    var lastBtn = document.querySelector('.stratum-btn[data-stratum="random sample"]');
    if (lastBtn) {
      [['borderline', 'Borderline'], ['oblique view', 'Oblique'], ['vlm not crack', 'VLM: not a crack'], ['position unknown', 'No position']].forEach(function (b) {
        var nb = lastBtn.cloneNode(true);
        nb.setAttribute('data-stratum', b[0]);
        nb.querySelector('span').textContent = b[1];
        lastBtn.parentNode.appendChild(nb);
      });
    }

    order.forEach(function (c, i) {
      var d = derive(c);
      var tr = rowFromTemplate('queue-row-template');
      tr.setAttribute('data-crack-id', c.crack_id);
      tr.setAttribute('data-priority', i + 1);
      tr.setAttribute('data-chainage', c.chainage_m == null ? 1e9 : c.chainage_m);
      tr.setAttribute('data-width', c.width_mm == null ? -1 : c.width_mm);
      tr.setAttribute('data-strata', strata(c, d).join(' '));
      tr.setAttribute('aria-label', 'Inspect crack ' + c.crack_id);
      cellText(tr, 0, String(i + 1));
      cellText(tr, 1, c.crack_id);
      cellText(tr, 2, posText(c));
      cellText(tr, 3, SURF[c.surface]);
      cellText(tr, 4, c.class_pred + (c.vlm_class_check && c.vlm_class_check !== c.class_pred ? ' · VLM: ' + CHECK_NAME[c.vlm_class_check] : ''));
      var dis = d.has('rule_vlm_disagree');
      tr.children[5].innerHTML = '<div class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-outline-variant ' +
        (dis ? BADGE.warning : 'bg-surface-container-low text-on-surface') + '">' +
        '<span class="font-mono text-mono-sm">' + (d.rule || '--') + '</span>' +
        (dis ? '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">compare_arrows</span>' : '<span class="font-mono text-mono-sm">/</span>') +
        '<span class="font-mono text-mono-sm">' + (c.vlm_severity || '--') + '</span></div>';
      cellText(tr, 6, widthText(c));
      if (c.width_mm == null) tr.children[6].title = 'Unknown: ' + noWidthReason(c);
      tr.children[7].innerHTML = '<div class="flex items-center justify-between gap-gutter-sm"><span class="flex flex-wrap gap-gutter-xs">' + flagBadges(d) +
        '</span><span class="material-symbols-outlined text-[18px] text-outline" aria-hidden="true">chevron_right</span></div>';
      qbody.appendChild(tr);
      rows.push(tr);
    });

    var countLabel = $('queue-count-label');
    function updateCount(n) { countLabel.textContent = 'Showing ' + n + ' of ' + rows.length + ' queued items'; }
    updateCount(rows.length);

    var stratumBtns = document.querySelectorAll('.stratum-btn');
    stratumBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-stratum');
        stratumBtns.forEach(function (b) {
          var on = b === btn;
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          ['border-primary', 'bg-primary-tint', 'text-primary'].forEach(function (k) { b.classList.toggle(k, on); });
          ['border-outline-variant', 'bg-surface-container-lowest', 'text-on-surface-variant'].forEach(function (k) { b.classList.toggle(k, !on); });
        });
        var n = 0;
        rows.forEach(function (r) {
          var match = target === 'all' || (' ' + r.getAttribute('data-strata') + ' ').indexOf(' ' + target + ' ') !== -1 ||
            r.getAttribute('data-strata').indexOf(target) !== -1;
          r.hidden = !match;
          if (match) n++;
        });
        updateCount(n);
      });
    });

    $('sort-select').addEventListener('change', function () {
      var mode = this.value;
      rows.sort(function (a, b) {
        if (mode === 'chainage') return parseFloat(a.getAttribute('data-chainage')) - parseFloat(b.getAttribute('data-chainage'));
        if (mode === 'width') return parseFloat(b.getAttribute('data-width')) - parseFloat(a.getAttribute('data-width'));
        return parseInt(a.getAttribute('data-priority'), 10) - parseInt(b.getAttribute('data-priority'), 10);
      });
      rows.forEach(function (r) { qbody.appendChild(r); });
    });

    var tableWrap = $('queue-table-wrap');
    var qpanel = $('crack-detail-panel');
    var saveStatus = $('review-save-status');
    var active = null;

    // Link from the side panel to the full crack page
    var closeBtn = $('close-detail-btn');
    var full = document.createElement('button');
    full.type = 'button';
    full.textContent = 'Full page';
    full.className = 'font-label text-label-md text-primary hover:underline mr-gutter-sm';
    full.addEventListener('click', function () { if (active) openCrackPage(active); });
    closeBtn.parentNode.insertBefore(full, closeBtn);

    function openPanel(id) {
      var c = crackById(id), d = derive(c);
      active = id;
      setText('detail-crack-id', id);
      setText('detail-position', posText(c));
      setText('detail-surface-class', SURF[c.surface] + ' · ' + c.class_pred + ' · VLM check: ' + checkText(c));
      setText('detail-width', c.width_mm == null ? '-- (' + noWidthReason(c) + ')' : widthText(c) + ' (' + c.scale_source + ')');
      setText('detail-severities', 'Rule ' + (d.rule || '--') + ' / VLM ' + (c.vlm_severity || '--') +
        (c.vlm_confidence != null ? ' (' + pct(c.vlm_confidence) + ')' : ''));
      $('human-severity-select').value = d.severity || 'Unknown';
      saveStatus.classList.add('hidden');
      tableWrap.classList.remove('lg:col-span-12');
      tableWrap.classList.add('lg:col-span-7');
      qpanel.hidden = false;
      rows.forEach(function (r) { r.classList.toggle('bg-primary-tint', r.getAttribute('data-crack-id') === id); });
    }
    rows.forEach(function (r) {
      r.addEventListener('click', function () { openPanel(r.getAttribute('data-crack-id')); });
      r.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(r.getAttribute('data-crack-id')); }
      });
    });
    closeBtn.addEventListener('click', function () {
      qpanel.hidden = true;
      tableWrap.classList.remove('lg:col-span-7');
      tableWrap.classList.add('lg:col-span-12');
      rows.forEach(function (r) { r.classList.remove('bg-primary-tint'); });
    });
    $('save-review-btn').addEventListener('click', function () {
      if (!active) return;
      saveStatus.textContent = active + ': human ' + $('human-severity-select').value + ' recorded (demo: not saved)';
      saveStatus.classList.remove('hidden');
    });
  }

  // ------------------------------------------------------------------ Crack detail
  if (page === 'detail') {
    var queue = queueOrder();
    var crack = crackById(load('tcm_selected_crack')) || queue[0];
    var d = derive(crack);
    // Previous / next: the queue for unreviewed records, otherwise the run's records by chainage
    var list = crack.review ? cracksOf(crack.run_id).slice().sort(function (a, b) {
      return (a.chainage_m == null ? 1e9 : a.chainage_m) - (b.chainage_m == null ? 1e9 : b.chainage_m);
    }) : queue;
    var idx = list.indexOf(crack);

    document.title = 'Crack detail ' + crack.crack_id + ' — Tunnel Crack Monitor';
    setText('d-title', 'Crack ' + crack.crack_id);
    setText('d-sub', 'Run ' + crack.run_id + ' · ' + (crack.review ? 'reviewed, ' + (idx + 1) + ' of ' + list.length + ' in run' : 'queue ' + (idx + 1) + ' of ' + list.length));
    setText('d-crop-label', 'Crop · frames ' + crack.first_frame + '–' + crack.last_frame);
    setText('d-frame-label', 'Frame #' + crack.first_frame + ' · ' + SURF[crack.surface]);

    var topFlag = d.flags.filter(function (f) { return FLAG_BADGE[f]; })[0];
    var top = $('d-badge-text');
    if (crack.review) top.parentElement.outerHTML = badge('success', 'task_alt', 'reviewed');
    else if (topFlag) top.parentElement.outerHTML = badge(FLAG_BADGE[topFlag][0], FLAG_BADGE[topFlag][1], FLAG_BADGE[topFlag][2]);
    else top.parentElement.outerHTML = badge('neutral', 'pending', 'unreviewed');

    setText('d-seg', crack.class_pred + ', confidence ' + crack.det_confidence.toFixed(2));
    setText('d-surface', SURF_NAME[crack.surface] + ' (' + SURF[crack.surface] + ')');
    setText('d-dims', crack.width_mm == null ? 'Width --, length -- (' + noWidthReason(crack) + ')' :
      'Width ' + widthText(crack) + ' (maximum along the crack), length ' + crack.length_mm + ' mm (scale: ' + crack.scale_source +
      ', view ' + crack.view_incidence_deg + '° from perpendicular)');
    if (!d.has('rule_vlm_disagree')) $('d-sev-badge').style.display = 'none';
    setText('d-rule', d.rule || '-- (no scale)');
    setText('d-vlm', (crack.vlm_severity || '--') + ' (conf ' + fmt(crack.vlm_confidence, 2) + ')');
    if (crack.review) {
      var vlmRow = $('d-vlm').parentElement;
      var humanRow = vlmRow.cloneNode(true);
      humanRow.children[0].textContent = 'Human';
      humanRow.children[1].removeAttribute('id');
      humanRow.children[1].textContent = crack.review.human_severity || ('not a crack (' + crack.review.human_class + ')');
      vlmRow.parentElement.appendChild(humanRow);
    }
    setText('d-vlm-desc', 'Crack check: ' + checkText(crack) + ' · evidence: ' + crack.vlm_evidence.join(', ') + ' · "' + crack.vlm_description + '"');
    setText('d-chainage', crack.chainage_m == null ? 'chainage -- (VIO tracking lost; position left empty)' : 'chainage ' + posText(crack));
    var ll = latLon(crack);
    setText('d-latlon', ll ? 'lat/lon ' + ll + ' (sample, from alignment)' : 'lat/lon --');
    setText('d-source', crack.chainage_m == null ? 'source: none (VIO tracking lost, no plate to recover from)' :
      'source: VIO corrected at plates; nearest plate ' + crack.nearest_plate.id + ', ' + crack.nearest_plate.distance_m + ' m away');
    var poseDd = $('d-source').cloneNode(true);
    poseDd.removeAttribute('id');
    poseDd.textContent = 'pass ' + crack.pass_no + ' · yaw ' + crack.camera_yaw_deg + '° · pitch ' + crack.camera_pitch_deg + '° · roll ' + crack.camera_roll_deg + '°';
    $('d-source').parentNode.appendChild(poseDd);
    var m = modelOf(crack.run_id);
    var modelDd = poseDd.cloneNode(true);
    modelDd.textContent = 'model set ' + m.model_set + ' · segmenter ' + m.segmenter + ' · VLM ' + m.vlm + ' · ' + m.prompt;
    $('d-source').parentNode.appendChild(modelDd);

    // Scale overlay: a 100 mm bar from the depth scale, or nothing when there is no scale
    var scaleOverlay = $('scale-overlay');
    var scaleBtn = $('toggle-scale-btn');
    if (crack.width_mm != null) {
      scaleOverlay.innerHTML =
        '<line x1="250" y1="470" x2="450" y2="470" stroke="#FFFFFF" stroke-width="3"></line>' +
        '<line x1="250" y1="460" x2="250" y2="480" stroke="#FFFFFF" stroke-width="3"></line>' +
        '<line x1="450" y1="460" x2="450" y2="480" stroke="#FFFFFF" stroke-width="3"></line>' +
        '<rect x="285" y="482" width="130" height="22" rx="3" fill="#0F172A" fill-opacity="0.85"></rect>' +
        '<text x="350" y="497" fill="#FFFFFF" font-family="\'Red Hat Mono\', monospace" font-size="12" text-anchor="middle">100 mm (depth)</text>';
      setText('scale-btn-label', 'Scale bar: on');
    } else {
      scaleOverlay.innerHTML = '';
      scaleBtn.disabled = true;
      scaleBtn.classList.add('opacity-50', 'cursor-not-allowed');
      setText('scale-btn-label', 'Scale: none');
    }

    function toggle(btn, overlay, labelId, prefix) {
      var next = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      overlay.style.display = next ? 'inline' : 'none';
      setText(labelId, prefix + (next ? 'on' : 'off'));
      ['border-primary', 'bg-primary-tint', 'text-primary'].forEach(function (k) { btn.classList.toggle(k, next); });
      ['border-outline-variant', 'bg-surface-container-lowest', 'text-on-surface-variant'].forEach(function (k) { btn.classList.toggle(k, !next); });
    }
    $('toggle-mask-btn').addEventListener('click', function () { toggle(this, $('mask-overlay'), 'mask-btn-label', 'Mask: '); });
    scaleBtn.addEventListener('click', function () { if (!this.disabled) toggle(this, scaleOverlay, 'scale-btn-label', 'Scale bar: '); });

    // Review history
    var hist = $('review-history-list');
    function addHistory(title, when, text, prepend) {
      var li = document.createElement('li');
      li.className = 'p-gutter-md rounded bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs';
      li.innerHTML = '<div class="flex items-center justify-between gap-gutter-sm"><span class="font-label text-label-md text-on-surface"></span>' +
        '<span class="font-mono text-mono-sm tabular-nums text-on-surface-variant"></span></div><p class="font-body text-body-sm text-on-surface-variant"></p>';
      li.children[0].children[0].textContent = title;
      li.children[0].children[1].textContent = when;
      li.children[1].textContent = text;
      if (prepend) hist.prepend(li); else hist.appendChild(li);
    }
    var run = runById(crack.run_id);
    var reasons = strata(crack, d).filter(function (s) { return s !== 'all'; });
    addHistory('Uploaded and queued', run.date, 'Automated intake' + (reasons.length ? ': ' + reasons.join(', ') + '.' : '.'));
    if (crack.review) {
      var r = crack.review;
      addHistory(r.action + (r.human_severity ? ' → ' + r.human_severity : '') + ' (' + r.reviewer + ')', r.at,
        r.reason + (r.reference_width_mm != null ? ' Gauge width ' + r.reference_width_mm.toFixed(2) + ' mm.' : ''));
    }

    var feedback = $('form-feedback');
    $('crack-review-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var reason = $('review-reason-input').value.trim();
      if (!reason) { $('review-reason-input').focus(); return; }
      var selected = this.querySelector('input[name="review_action"]:checked');
      var action = selected ? selected.value : 'Confirm';
      if (action === 'Correct severity') action += ' → ' + $('correct-severity-select').value;
      else if (action === 'Reclassify') action += ' → ' + $('reclassify-select').value;
      else if (action === 'Merge with') action += ' ' + ($('merge-id-input').value.trim() || '--');
      else if (action === 'Correct position') action += ' → ' + ($('correct-pos-input').value.trim() || '--') + ' m';
      addHistory(action, 'Just now', reason, true);
      $('review-reason-input').value = '';
      feedback.textContent = 'Review recorded for ' + crack.crack_id + ' (demo: not saved)';
      feedback.classList.remove('hidden');
    });
    function step(delta) {
      var next = list[idx + delta];
      if (next) openCrackPage(next.crack_id);
      else { feedback.textContent = delta < 0 ? 'This is the first item.' : 'This is the last item.'; feedback.classList.remove('hidden'); }
    }
    $('prev-crack-btn').addEventListener('click', function () { step(-1); });
    $('next-crack-btn').addEventListener('click', function () { step(1); });
  }

  // ------------------------------------------------------------------ Health
  if (page === 'health') {
    var reviewed = D.cracks.filter(function (c) { return c.review; });
    var graded = reviewed.filter(function (c) { return c.review.human_severity; });
    var reviewedRuns = [];
    reviewed.forEach(function (c) { if (reviewedRuns.indexOf(c.run_id) === -1) reviewedRuns.push(c.run_id); });
    reviewedRuns.sort();
    setText('h-scope', 'Scope: ' + reviewed.length + ' reviewed records from ' + reviewedRuns.join(', '));

    // Linear-weighted Cohen's kappa over the proposed classes S1 to S3
    function kappa(pairs) {
      var n = pairs.length, k = 3;
      if (n < 2) return null;
      var O = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], row = [0, 0, 0], col = [0, 0, 0];
      pairs.forEach(function (p) {
        var i = SEV_ORDER.indexOf(p[0]), j = SEV_ORDER.indexOf(p[1]);
        O[i][j]++; row[i]++; col[j]++;
      });
      var po = 0, pe = 0;
      for (var i = 0; i < k; i++) for (var j = 0; j < k; j++) {
        var w = 1 - Math.abs(i - j) / (k - 1);
        po += w * O[i][j] / n;
        pe += w * row[i] * col[j] / (n * n);
      }
      return pe >= 1 ? null : (po - pe) / (1 - pe);
    }
    var rulePairs = graded.filter(function (c) { return ruleSeverity(c); }).map(function (c) { return [ruleSeverity(c), c.review.human_severity]; });
    var vlmPairs = graded.filter(function (c) { return c.vlm_severity; }).map(function (c) { return [c.vlm_severity, c.review.human_severity]; });
    setText('h-n-rule', String(rulePairs.length));
    setText('h-k-rule', fmt(kappa(rulePairs), 2));
    setText('h-n-vlm', String(vlmPairs.length));
    setText('h-k-vlm', fmt(kappa(vlmPairs), 2));

    var errs = reviewed.filter(function (c) { return c.width_mm != null && c.review.reference_width_mm != null; })
      .map(function (c) { return Math.abs(c.width_mm - c.review.reference_width_mm); }).sort(function (a, b) { return a - b; });
    function quantile(a, q) {
      if (!a.length) return null;
      return a[Math.min(a.length - 1, Math.ceil(q * a.length) - 1)];
    }
    var median = errs.length ? (errs.length % 2 ? errs[(errs.length - 1) / 2] : (errs[errs.length / 2 - 1] + errs[errs.length / 2]) / 2) : null;
    setText('h-w-med', fmt(median, 2));
    setText('h-w-p95', fmt(quantile(errs, 0.95), 2));
    setText('h-w-unit', 'mm · n = ' + errs.length + ' gauge readings');

    var classes = ['crack', 'spalling', 'other'];
    classes.forEach(function (h) {
      classes.forEach(function (p) {
        var n = reviewed.filter(function (c) { return c.review.human_class === h && c.class_pred === p; }).length;
        setText('h-cm-' + h + '-' + p, String(n));
      });
    });

    var all = D.cracks;
    function share(f) { return pct(all.filter(function (c) { return derive(c).has(f); }).length / all.length); }
    setText('h-f-unit', '% of ' + all.length + ' uploaded records');
    setText('h-f-dis', share('rule_vlm_disagree'));
    setText('h-f-noscale', share('no_scale'));
    setText('h-f-pos', share('position_error_gt_target'));
    setText('h-f-pos', share('position_error_gt_target'));
    var posRow = $('h-f-pos').closest('tr');
    [['Borderline severity', 'borderline_severity'], ['Oblique view (width empty)', 'oblique_view'], ['VLM: not a crack', 'vlm_not_crack']].forEach(function (x) {
      var r = posRow.cloneNode(true);
      r.querySelector('td span').textContent = x[0];
      r.querySelectorAll('span')[1].removeAttribute('id');
      r.querySelectorAll('span')[1].textContent = share(x[1]);
      posRow.parentNode.appendChild(r);
    });
    var unknownRow = posRow.cloneNode(true);
    unknownRow.querySelector('td span').textContent = 'Position unknown (empty)';
    unknownRow.querySelectorAll('span')[1].removeAttribute('id');
    unknownRow.querySelectorAll('span')[1].textContent = share('position_unknown');
    posRow.parentNode.appendChild(unknownRow);
  }

  // Health, v2 additions: VLM crack check against reviewers, and measured device telemetry
  if (page === 'health') {
    var flagsCard = $('h-f-unit').closest('section');
    function newCard(title, unit, rows) {
      var card = flagsCard.cloneNode(true);
      card.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
      card.querySelector('h2').textContent = title;
      card.querySelector('h2').parentNode.querySelector('span').textContent = unit;
      var heads = card.querySelectorAll('thead th span');
      heads[0].textContent = rows.head[0];
      heads[1].textContent = rows.head[1];
      var body = card.querySelector('tbody');
      var tpl = body.querySelector('tr');
      body.innerHTML = '';
      rows.data.forEach(function (rw) {
        var r = tpl.cloneNode(true);
        var spans = r.querySelectorAll('span');
        spans[0].textContent = rw[0];
        spans[spans.length - 1].textContent = rw[1];
        body.appendChild(r);
      });
      flagsCard.parentNode.appendChild(card);
    }
    var withCheck = D.cracks.filter(function (c) { return c.review && c.vlm_class_check; });
    function humanIsCrackish(c) { return c.review.human_class === 'crack' || c.review.human_class === 'spalling'; }
    function vlmIsCrackish(c) { return c.vlm_class_check === 'crack' || c.vlm_class_check === 'spalling'; }
    var agree = withCheck.filter(function (c) { return humanIsCrackish(c) === vlmIsCrackish(c); }).length;
    newCard('VLM crack check vs human', 'n = ' + withCheck.length + ' reviewed', {
      head: ['Outcome', 'Records'],
      data: [
        ['Agrees with the reviewer (crack or not)', agree + ' (' + (withCheck.length ? pct(agree / withCheck.length) : '--') + ')'],
        ['VLM said not a crack; reviewer: crack', String(withCheck.filter(function (c) { return !vlmIsCrackish(c) && humanIsCrackish(c); }).length)],
        ['VLM said crack; reviewer: not a crack', String(withCheck.filter(function (c) { return vlmIsCrackish(c) && !humanIsCrackish(c); }).length)]
      ]
    });
    newCard('Device telemetry per run', 'measured on the phone', {
      head: ['Run', 'Peak thermal state · FPS median (min) · battery · VLM latency median / p95'],
      data: D.runs.filter(function (r) { return r.telemetry; }).map(function (r) {
        var t = r.telemetry;
        return [r.run_id, t.thermal_peak + ' · ' + t.fps_median + ' (' + t.fps_min + ') fps · ' + t.battery_start_pct + '→' + t.battery_end_pct +
          ' % · ' + t.vlm_latency_median_s + ' / ' + t.vlm_latency_p95_s + ' s'];
      })
    });
  }

  // Health, AI additions: figures per model set, and the miss audit
  if (page === 'health') {
    var flagsCard2 = $('h-f-unit').closest('section');
    var mcard = flagsCard2.cloneNode(true);
    mcard.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
    mcard.classList.add('col-span-2');
    mcard.querySelector('h2').textContent = 'By model set';
    mcard.querySelector('h2').parentNode.querySelector('span').textContent = 'segmenter + VLM + prompt, released together';
    var table = mcard.querySelector('table');
    var STATUS_BADGE = { current: ['success', 'check_circle'], previous: ['info', 'history'], 'candidate (shadow)': ['warning', 'science'] };
    var cols = ['Model set', 'Status', 'Training data', 'Runs', 'Reviewed', 'VLM check agrees', 'Audit: seen / missed', 'Release gate'];
    table.querySelector('thead').innerHTML = '<tr>' + cols.map(function (c) {
      return '<th class="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-left">' + c + '</th>'; }).join('') + '</tr>';
    var tb = table.querySelector('tbody');
    tb.innerHTML = '';
    D.models.forEach(function (m) {
      var runs = D.runs.filter(function (r) { return r.model_set === m.model_set; });
      var ids = runs.map(function (r) { return r.run_id; });
      var recs = D.cracks.filter(function (c) { return ids.indexOf(c.run_id) !== -1; });
      var rev = recs.filter(function (c) { return c.review && c.vlm_class_check; });
      var ok = rev.filter(function (c) {
        var h = c.review.human_class === 'crack' || c.review.human_class === 'spalling';
        var v = c.vlm_class_check === 'crack' || c.vlm_class_check === 'spalling';
        return h === v; }).length;
      var au = auditSummary(D.audit_frames.filter(function (a) { return ids.indexOf(a.run_id) !== -1; }));
      var st = STATUS_BADGE[m.status];
      var cells = [
        '<span class="font-mono text-mono-sm">' + m.model_set + '</span><br><span class="font-mono text-mono-sm text-on-surface-variant">' + m.segmenter + ' · ' + m.vlm + ' · ' + m.prompt + '</span>',
        badge(st[0], st[1], m.status),
        '<span class="font-body text-body-sm">' + m.dataset + '</span>',
        '<span class="font-mono text-mono-sm">' + (ids.length ? ids.join(', ') : '-- (not on phones)') + '</span>',
        '<span class="font-mono text-mono-sm">' + (ids.length ? rev.length : '--') + '</span>',
        '<span class="font-mono text-mono-sm">' + (rev.length ? ok + ' / ' + rev.length : '--') + '</span>',
        '<span class="font-mono text-mono-sm">' + (au.reviewed ? au.visible + ' / ' + au.missed + ' (' + au.reviewed + ' frames)' : '--') + '</span>',
        '<span class="font-body text-body-sm">' + m.gate + '</span>'
      ];
      var tr = document.createElement('tr');
      tr.className = 'border-t border-outline-variant';
      tr.innerHTML = cells.map(function (c) { return '<td class="px-gutter-md py-gutter-sm align-top">' + c + '</td>'; }).join('');
      tb.appendChild(tr);
    });
    var note = document.createElement('p');
    note.className = 'font-body text-body-sm text-on-surface-variant mt-gutter-sm';
    note.textContent = 'Counts this small give no reliable comparison between model sets; the release decision uses the validation-section evaluation, not these monitoring figures. A candidate runs in shadow on archived runs and never on phones before it passes the gate.';
    mcard.appendChild(note);
    flagsCard2.parentNode.appendChild(mcard);
  }

  // ------------------------------------------------------------------ Miss audit
  if (page === 'audit') {
    var sel = $('audit-run');
    var runsWithAudit = D.runs.filter(function (r) { return auditOf(r.run_id).length; });
    runsWithAudit.forEach(function (r) {
      var o = document.createElement('option');
      o.value = r.run_id; o.textContent = r.run_id + ' · ' + r.date + ' · model ' + r.model_set;
      sel.appendChild(o);
    });
    var start = load('tcm_selected_run');
    if (start && auditOf(start).length) sel.value = start;
    var STATUS = { unreviewed: ['neutral', 'radio_button_unchecked', 'unreviewed'], no_crack: ['success', 'check', 'no crack'],
      cracks_marked: ['info', 'edit', 'marked'], cannot_judge: ['warning', 'help', 'cannot judge'] };
    function select(a) {
      setText('a-sel-label', a.audit_id);
      setText('a-sel-meta', 'frame #' + a.frame + ' · pass ' + a.pass_no + ' · ' + a.chainage_m.toFixed(1) + ' m · ' + SURF_NAME[a.surface] + ' · full resolution');
      document.querySelectorAll('#audit-tbody tr').forEach(function (tr) {
        tr.classList.toggle('bg-primary-tint', tr.getAttribute('data-audit-id') === a.audit_id); });
    }
    function render() {
      var runId = sel.value;
      store('tcm_selected_run', runId);
      var frames = auditOf(runId);
      var sm = auditSummary(frames);
      setText('a-reviewed', sm.reviewed + ' of ' + sm.total + (sm.cannot ? ' (' + sm.cannot + ' cannot judge)' : ''));
      setText('a-visible', String(sm.visible));
      setText('a-missed', String(sm.missed));
      setText('a-recall', sm.visible ? pct(sm.matched / sm.visible) + ' (n = ' + sm.visible + ')' : '-- (no cracks seen yet)');
      var tbody = $('audit-tbody');
      tbody.innerHTML = '';
      frames.forEach(function (a) {
        var tr = document.createElement('tr');
        tr.setAttribute('data-audit-id', a.audit_id);
        tr.className = 'cursor-pointer hover:bg-surface-container-low';
        var st = STATUS[a.status];
        var counts = a.visible_cracks == null ? '--' : a.visible_cracks + ' / ' + a.matched_records +
          (a.visible_cracks > a.matched_records ? '  (' + (a.visible_cracks - a.matched_records) + ' missed)' : '');
        tr.innerHTML = ['<span class="text-primary">' + a.audit_id + '</span>', String(a.pass_no), a.chainage_m.toFixed(1) + ' m', SURF[a.surface], counts, badge(st[0], st[1], st[2])]
          .map(function (c) { return '<td class="px-gutter-lg py-gutter-md">' + c + '</td>'; }).join('');
        tr.addEventListener('click', function () { select(a); });
        tbody.appendChild(tr);
      });
      if (frames.length) select(frames.filter(function (a) { return a.status === 'unreviewed'; })[0] || frames[0]);
      setText('a-note', 'Frames per run and their timing are set before the run (audit_frames_per_run, ' + D.audit_frames_per_run_provenance +
        '). The recall estimate counts only reviewed frames; with so few cracks seen it carries a wide uncertainty and is not a test result. Runs still uploading have no audit frames yet.');
    }
    sel.addEventListener('change', render);
    document.querySelectorAll('.audit-action').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = $('a-status');
        el.textContent = b.getAttribute('data-audit-action') + ' for ' + $('a-sel-label').textContent + ' (demo: not saved).';
        el.classList.remove('hidden');
      });
    });
    render();
  }
})();
