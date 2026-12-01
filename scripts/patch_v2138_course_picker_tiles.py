#!/usr/bin/env python3
"""v2138 (Tyler 12/01): "anything we can do here to give it the more modern look we've been chasing?"
The Course card on round setup. Tyler's picks: mockup A (picked course on top as a tile with Preview
and Change, list rows as tiles with the miles big, the three links as chips), fold the list away once a
course is picked, and tag rows with Home and "Played N×"."""
import sys

EDITS = []
def E(old, new, name): EDITS.append((old, new, name))

ICO = {
 'flag': '<path d="M5 21V4"/><path d="M5 4l12 4-12 5"/><path d="M3 21h6"/>',
 'eye': '<path d="M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0"/><path d="M21 12c-2.4 4-5.4 6-9 6s-6.6-2-9-6c2.4-4 5.4-6 9-6s6.6 2 9 6"/>',
 'swap': '<path d="M16 3l4 4-4 4"/><path d="M10 7h10"/><path d="M8 13l-4 4 4 4"/><path d="M4 17h9"/>',
 'plus': '<path d="M12 5v14M5 12h14"/>',
 'mail': '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/><path d="M3 7l9 6 9-6"/>',
 'tool': '<path d="M7 10h3V7L6.5 3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1-3 3l-6-6a6 6 0 0 1-8-8L7 10"/>',
}
def svg(k, cls='bg-sct-svg'):
    return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'

# ---------------- markup ----------------
E("""          <div class="setup-sel-row">
            <div id="setup-selected-course" class="bg-valline" style="display:none;margin:0 0 12px"></div>
            <button class="bg-btn bg-btn--sm" type="button" id="setup-preview-course" style="display:none">👀 Preview</button>
          </div>""",
"""          <!-- v2138 (Tyler 12/01): the picked course is a tile with Preview and Change; the search list folds away under it. -->
          <div class="setup-sel-row bg-sct">
            <div class="bg-sct-top"><span class="bg-sct-ico">""" + svg('flag') + """</span><div id="setup-selected-course" style="display:none"></div></div>
            <div class="bg-sct-acts">
              <button class="bg-btn bg-btn--sm" type="button" id="setup-preview-course" style="display:none">""" + svg('eye') + """Preview</button>
              <button class="bg-btn bg-btn--sm" type="button" id="setup-change-course" style="display:none" onclick="try{setupShowCoursePicker()}catch(e){}">""" + svg('swap') + """Change</button>
            </div>
          </div>""", "tile markup")
E("""          <button class="bg-btn bg-btn--full" type="button" id="setup-change-course" style="display:none;margin:0 0 12px;width:100%" onclick="try{setupShowCoursePicker()}catch(e){}">📋 Change course</button>
""", "", "old change button")
E('<input type="text" id="course-search" placeholder="Search by course name or state…" autocomplete="off">', '<input type="text" id="course-search" placeholder="Search courses or state" autocomplete="off">', "placeholder")
E("""            <label for="course-search">Pick from library</label>""", """            <label for="course-search">Find a course</label>""", "label")
E("""                <button class="bg-btn bg-btn--ghost bg-textlink" id="btn-add-new-course" type="button">＋ New course</button>
                <button class="bg-btn bg-btn--ghost bg-textlink" type="button" onclick="openCourseRequestModal('new')">📩 Request a new course</button>
                <button class="bg-btn bg-btn--ghost bg-textlink" type="button" onclick="openCourseRequestModal('remap')">🛠 Report a course needing a re-map</button>""",
"""                <button class="bg-btn bg-btn--ghost bg-textlink" id="btn-add-new-course" type="button">""" + svg('plus') + """New course</button>
                <button class="bg-btn bg-btn--ghost bg-textlink" type="button" onclick="openCourseRequestModal('new')">""" + svg('mail') + """Request a course</button>
                <button class="bg-btn bg-btn--ghost bg-textlink" type="button" onclick="openCourseRequestModal('remap')">""" + svg('tool') + """Report a re-map</button>""", "links")

# ---------------- CSS ----------------
E("""  .setup-sel-row #setup-selected-course { flex: 1 1 auto; min-width: 0; }
  #setup-preview-course { flex: 0 0 auto; margin: 0 0 12px; white-space: nowrap; }""",
"""  .setup-sel-row #setup-selected-course { flex: 1 1 auto; min-width: 0; }
  #setup-preview-course { flex: 0 0 auto; margin: 0 0 12px; white-space: nowrap; }
  /* v2138 (Tyler 12/01): Course card in the tile look */
  .setup-sel-row.bg-sct { display: none; }
  .setup-sel-row.bg-sct.is-set { display: flex; flex-direction: column; align-items: stretch; gap: 10px; margin: 0 0 12px; padding: 12px; background: var(--bg-surface); border: 1.5px solid #5b9be0; border-radius: 14px; box-shadow: 0 1px 3px rgba(0,0,0,.08); container-type: inline-size; }
  .bg-sct-top { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .bg-sct-ico { flex: 0 0 auto; width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: #cdeedb; color: #166534; }
  :root[data-theme="dark"] .bg-sct-ico { background: #1b4a2f; color: #86efac; }
  .bg-sct-ico .bg-sct-svg { width: 22px; height: 22px; }
  .bg-sct #setup-selected-course { font-size: 16px; }
  .bg-sct-nm { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 16px; font-weight: 700; color: var(--bg-text); line-height: 1.25; overflow-wrap: normal; word-break: normal; }
  .bg-sct-sub { display: block; font-size: 13px; font-weight: 400; color: var(--bg-text-muted); margin-top: 2px; }
  .bg-sct-acts { display: flex; gap: 8px; }
  .bg-sct-acts:not(:has(.bg-btn:not([style*="none"]))) { display: none; }
  html .bg-sct-acts .bg-btn#setup-preview-course, html .bg-sct-acts .bg-btn#setup-change-course, html[data-btnsys="on"] .bg-sct-acts .bg-btn#setup-preview-course, html[data-btnsys="on"] .bg-sct-acts .bg-btn#setup-change-course { flex: 1 1 0; min-width: 0; width: auto; margin: 0 !important; height: 40px; min-height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 10px !important; font-size: 14px !important; font-weight: 700 !important; }
  .bg-sct-svg { width: 17px; height: 17px; flex: 0 0 auto; }
  #setup-course-picker-field #course-search { padding-left: 38px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a8f98' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='10' cy='10' r='7'/%3E%3Cpath d='M21 21l-6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: 12px center; background-size: 18px 18px; border-radius: 12px; }
  #course-list.course-list { border: none; background: none; border-radius: 0; max-height: 360px; padding: 0 2px 4px; }
  #course-list .course-list-group-label { background: none; border: none; text-transform: none; letter-spacing: 0; font-size: 12px; font-weight: 700; padding: 10px 2px 0; }
  #course-list .course-list-row, #course-list .course-list-row:first-child { margin-top: 8px; padding: 10px 12px; min-height: 52px; border: 1px solid var(--bg-border); border-radius: 12px; background: var(--bg-surface); box-shadow: 0 1px 2px rgba(0,0,0,.06); }
  #course-list .course-list-row.selected { border: 1.5px solid #5b9be0; background: var(--bg-brand-tint); }
  #course-list .course-list-row .row-name { font-size: 15px; font-weight: 700; color: var(--bg-text); white-space: normal; overflow: visible; overflow-wrap: normal; word-break: normal; line-height: 1.25; }
  #course-list .course-list-row .row-city { font-size: 12.5px; white-space: normal; overflow: visible; margin-top: 1px; }
  #course-list .course-list-row .row-dist { display: flex; flex-direction: column; align-items: flex-end; line-height: 1; margin-left: 4px; }
  #course-list .course-list-row .row-dist b { font-size: 18px; font-weight: 800; color: var(--bg-text); font-variant-numeric: tabular-nums; }
  #course-list .course-list-row .row-dist small { font-size: 11px; font-weight: 600; margin-top: 2px; }
  #course-list .bg-crt { display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; background: #cdeedb; color: #166534; margin-left: 4px; vertical-align: 1px; }
  :root[data-theme="dark"] #course-list .bg-crt { background: #1b4a2f; color: #86efac; }
  #setup-course-picker-field .bg-course-actions { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 6px; padding-top: 10px; }
  html #setup-course-picker-field .bg-course-actions .bg-btn.bg-textlink, html[data-btnsys="on"] #setup-course-picker-field .bg-course-actions .bg-btn.bg-textlink { display: inline-flex; align-items: center; gap: 5px; height: 34px; min-height: 34px; padding: 0 12px !important; border: 1px solid var(--bg-border) !important; border-radius: 999px !important; background: var(--bg-surface) !important; font-size: 13px !important; font-weight: 600 !important; text-decoration: none !important; }
  #setup-course-picker-field .bg-course-actions .bg-sct-svg { width: 15px; height: 15px; }""",
"css")

# ---------------- helpers ----------------
E("""async function renderCourseList(query) {""",
r"""/* v2138 (Tyler 12/01): the picked course as a tile, and Home / Played N× tags on the setup list.
   Played counts come from my recent rounds (the same list Recent reads; it keeps the last 50). */
function bgCourseCountsGet() {
  try {
    const c = window._bgCourseCounts;
    if (c && (Date.now() - c.at) < 120000) return c.map;
    if (!window._bgCourseCountsP) {
      window._bgCourseCountsP = (async () => {
        const map = {};
        try {
          const rows = await bgRecentMine();
          (rows || []).forEach(r => {
            if (!r) return;
            let id = r.courseId || '';
            if (!id && r.course) { try { const l = bgLibByName(String(r.course).trim().toLowerCase()); if (l) id = l.id; } catch (e) {} }
            id = bgCourseBaseId(id); if (id) map[id] = (map[id] || 0) + 1;
          });
        } catch (e) {}
        window._bgCourseCounts = { at: Date.now(), map };
        window._bgCourseCountsP = null;
        try { const l = document.getElementById('course-list'); if (l) bgCourseRowTags(l); } catch (e) {}
        try { bgSetupCourseTilePaint(); } catch (e) {}
        return map;
      })();
    }
    return c ? c.map : null;
  } catch (e) { return null; }
}
function bgCourseTagsFor(id) {
  const out = [];
  try {
    const b = bgCourseBaseId(id); if (!b) return out;
    const hc = getMyHomeCourse(); if (hc && hc.id && bgCourseBaseId(hc.id) === b) out.push('Home');
    const m = bgCourseCountsGet(); const n = m && m[b];
    if (n) out.push('Played ' + n + '×');
  } catch (e) {}
  return out;
}
function bgCourseRowTags(list) {
  try {
    list.querySelectorAll('.course-list-group-label').forEach(l => { const t = l.textContent.replace(/^[^A-Za-z0-9]+\s*/, ''); if (t !== l.textContent) l.textContent = t; });
    list.querySelectorAll('.course-list-row').forEach(row => {
      const d = row.querySelector('.row-dist');
      if (d && !d.querySelector('b')) { const m = String(d.textContent).trim().match(/^([\d.,]+)\s*mi$/); if (m) d.innerHTML = '<b>' + m[1] + '</b><small>mi</small>'; }
      const id = row.dataset.courseId; if (!id) return;
      const tags = bgCourseTagsFor(id); const key = tags.join('|');
      if (row.dataset.tags === key) return; row.dataset.tags = key;
      const old = row.querySelectorAll('.bg-crt'); old.forEach(x => x.remove());
      if (!tags.length) return;
      let city = row.querySelector('.row-city');
      if (!city) { const main = row.querySelector('.row-main'); if (!main) return; city = document.createElement('span'); city.className = 'row-city'; main.appendChild(city); }
      tags.forEach(t => { const s = document.createElement('span'); s.className = 'bg-crt'; s.textContent = t; city.appendChild(s); });
    });
  } catch (e) {}
}
function bgSetupCourseTilePaint() {
  try {
    const el = document.getElementById('setup-selected-course'); if (!el || el.style.display === 'none') return;
    const nm = el.dataset.nm || ''; if (!nm) return;
    const cn = document.getElementById('course-name'); const id = (cn && cn.dataset && cn.dataset.courseId) || '';
    let city = '';
    try { const meta = (typeof bgCourseMetaForId === 'function') ? bgCourseMetaForId(id) : null; if (meta) city = [meta.city, meta.st].filter(Boolean).join(', '); } catch (e) {}
    const parts = []; if (city) parts.push(escapeHtml(city));
    bgCourseTagsFor(id).forEach(t => parts.push(escapeHtml(t === 'Home' ? 'Home course' : t)));
    let chip = ''; try { if (id && typeof window.bgRRChipFor === 'function') chip = window.bgRRChipFor(id); } catch (e) {}
    el.innerHTML = '<span class="bg-sct-nm">' + escapeHtml(nm) + chip + '</span>' + (parts.length ? '<span class="bg-sct-sub">' + parts.join(' · ') + '</span>' : '');
  } catch (e) {}
}
async function renderCourseList(query) {""",
"helpers")

E("""  if (_renderSeq !== renderCourseList._seq) return;
  list.innerHTML = html;
  list.style.display = 'block';
""",
"""  if (_renderSeq !== renderCourseList._seq) return;
  list.innerHTML = html;
  list.style.display = 'block';
  try { bgCourseRowTags(list); } catch (e) {}   // v2138: Home / Played N×, miles big, plain group labels
""", "list tags")

# rating chip API on the course-rating module
E("""  window.bgRRDecorate = decorate;""",
"""  window.bgRRDecorate = decorate;
  /* v2138: a chip for one course outside a list row (the picked-course tile on setup). */
  window.bgRRChipFor = function (id) {
    try {
      if (!signedIn()) return '';
      const b = baseId(id); if (!b) return '';
      const c = _sum.get(b); if (!c) { _want.add(b); scheduleFetch(); }
      return '<span class="bg-rr-chip" data-rr="' + b + '" role="button" tabindex="0" onclick="event.stopPropagation();try{window.bgRRDetailSheet(this.dataset.rr)}catch(e){}">' + (c ? chipText(c) : '') + '</span>';
    } catch (e) { return ''; }
  };""", "rr chip api")

# ---------------- mirror + fold ----------------
E("""    if (_disp) { if (courseName) { _disp.textContent = courseName; _disp.style.display = ''; } else { _disp.style.display = 'none'; } }""",
"""    if (_disp) { if (courseName) { _disp.dataset.nm = courseName; _disp.style.display = ''; bgSetupCourseTilePaint(); } else { _disp.dataset.nm = ''; _disp.style.display = 'none'; } }
    /* v2138 (Tyler 12/01): once a course is picked the list folds away under its tile; Change opens it. */
    try {
      const _row = _disp && _disp.closest('.setup-sel-row'); if (_row) _row.classList.toggle('is-set', !!courseName);
      if (!document.body.classList.contains('editing-live')) {
        if (courseName && !window._bgPickOpen) setupHideCoursePicker();
        else if (!courseName) { const _f = document.getElementById('setup-course-picker-field'); if (_f) _f.style.display = ''; const _cb = document.getElementById('setup-change-course'); if (_cb) _cb.style.display = 'none'; }
      }
    } catch (e) {}""",
"mirror")
E("""  window.setupShowCoursePicker = function(){
    try { var f = document.getElementById('setup-course-picker-field'); if (f) f.style.display = ''; var b = document.getElementById('setup-change-course'); if (b) b.style.display = 'none'; } catch(e){}""",
"""  window.setupShowCoursePicker = function(){
    window._bgPickOpen = true;   // v2138: stay open until a course is picked
    try { var f = document.getElementById('setup-course-picker-field'); if (f) f.style.display = ''; var b = document.getElementById('setup-change-course'); if (b) b.style.display = 'none'; } catch(e){}
    try { if (!document.body.classList.contains('editing-live')) { var _cs2 = document.getElementById('course-search'); if (_cs2) { _cs2.value = ''; try { renderCourseList(''); } catch (e3) {} } } } catch(e){}""",
"show picker")
E("""async function selectCourseById(id) {
  const _selSeq = ++_bgCourseSelSeq;""",
"""async function selectCourseById(id) {
  const _selSeq = ++_bgCourseSelSeq;
  if (id) window._bgPickOpen = false;   // v2138: a pick folds the list away again""",
"select resets")
E("""      el.innerHTML = '\\u{1F3E0} Defaulted to your home course — <strong style="color:var(--text)">'""",
"""      el.innerHTML = 'Defaulted to your home course — <strong style="color:var(--text)">'""", "home hint")

E("<!--BGVER=v2026.11.2137-->", "<!--BGVER=v2026.11.2138-->", "bgver")
E("const BG_BUILD = 'v2026.11.2137';", "const BG_BUILD = 'v2026.11.2138';", "build")

for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    for o, n, name in EDITS:
        c = s.count(o)
        assert c == 1, f"{p}: {name}: {c}"
        s = s.replace(o, n)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
