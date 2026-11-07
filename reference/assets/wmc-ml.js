(function () {
  if (window.WMC_ML) return;
  var D = {};
  var orig = new WeakMap(), origAttr = new WeakMap();
  var SCOPE = '[data-ml-scope]';
  var ATTRS = ['placeholder', 'aria-label', 'title'];
  var RULES = [
    [/^Source: (.+)$/, function (m) { return 'ഉറവിടം: ' + tr(m[1]); }],
    [/^Source, (.+)$/, function (m) { return 'ഉറവിടം, ' + tr(m[1]); }],
    [/^(\d+) (provinces?|projects?|people|person|items?|questions?|photos?)$/, function (m) { return m[1] + ' ' + ({ province: 'പ്രവിശ്യ', provinces: 'പ്രവിശ്യകൾ', project: 'പദ്ധതി', projects: 'പദ്ധതികൾ', people: 'പേർ', person: 'പേർ', item: 'ഇനം', items: 'ഇനങ്ങൾ', question: 'ചോദ്യം', questions: 'ചോദ്യങ്ങൾ', photo: 'ചിത്രം', photos: 'ചിത്രങ്ങൾ' })[m[2]]; }],
    [/^(\d+) of (\d+) (projects|items)$/, function (m) { return m[2] + '-ൽ ' + m[1] + ' ' + (m[3] === 'projects' ? 'പദ്ധതികൾ' : 'ഇനങ്ങൾ'); }],
    [/^(.+) · (.+)$/, function (m) { var a = tr(m[1]), b = tr(m[2]); return (a !== m[1] || b !== m[2]) ? a + ' · ' + b : null; }],
    [/^Souvenir 2026 (p.+)$/, function (m) { return 'സുവനീർ 2026 ' + m[1].replace(/^p/, 'പേ. '); }],
    [/^2026 Souvenir (p.+)$/, function (m) { return '2026 സുവനീർ ' + m[1].replace(/^p/, 'പേ. '); }],
    [/^Souvenir (p.+)$/, function (m) { return 'സുവനീർ ' + m[1].replace(/^p/, 'പേ. '); }]
  ];
  var MON = { January: 'ജനുവരി', February: 'ഫെബ്രുവരി', March: 'മാർച്ച്', April: 'ഏപ്രിൽ', May: 'മേയ്', June: 'ജൂൺ', July: 'ജൂലൈ', August: 'ഓഗസ്റ്റ്', September: 'സെപ്റ്റംബർ', October: 'ഒക്ടോബർ', November: 'നവംബർ', December: 'ഡിസംബർ' };
  function tr(s) {
    var k = s.replace(/\s+/g, ' ').trim(); if (!k) return s;
    if (D[k] != null) return D[k];
    var dm = k.match(/^(\d{1,2} )?(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})$/);
    if (dm) return (dm[1] || '') + MON[dm[2]] + ' ' + dm[3];
    for (var i = 0; i < RULES.length; i++) { var m = k.match(RULES[i][0]); if (m) { var r = RULES[i][1](m); if (r) return r; } }
    return s;
  }
  function lang() { try { return window.WMC_LANG || localStorage.getItem('wmc.lang') || 'en'; } catch (e) { return 'en'; } }
  var busy = false;
  function doNode(n, ml) {
    if (n.nodeType === 3) {
      var cur = n.nodeValue;
      if (ml) {
        var base = orig.has(n) && D[orig.get(n).trim()] === cur.trim() ? orig.get(n) : cur;
        if (/[\u0D00-\u0D7F]/.test(cur) && orig.has(n)) return;
        var t = tr(base);
        if (t !== base) { orig.set(n, base); var lead = base.match(/^\s*/)[0], trail = base.match(/\s*$/)[0]; n.nodeValue = lead + t.trim() + trail; }
      } else if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); }
      return;
    }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    ATTRS.forEach(function (a) {
      if (!n.hasAttribute(a)) return;
      var store = origAttr.get(n) || {};
      if (ml) { var v = store[a] || n.getAttribute(a), t = tr(v); if (t !== v) { store[a] = v; origAttr.set(n, store); n.setAttribute(a, t); } }
      else if (store[a]) { n.setAttribute(a, store[a]); delete store[a]; }
    });
    for (var c = n.firstChild; c; c = c.nextSibling) doNode(c, ml);
  }
  function apply() {
    if (busy) return; busy = true;
    var ml = lang() === 'ml';
    document.querySelectorAll(SCOPE).forEach(function (el) { doNode(el, ml); el.setAttribute('lang', ml ? 'ml' : 'en'); });
    busy = false;
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; apply(); }); }
  function start() {
    new MutationObserver(function () { if (!busy) schedule(); }).observe(document.body, { subtree: true, childList: true, characterData: true });
    window.addEventListener('wmc-lang', function (e) { window.WMC_LANG = e.detail; schedule(); });
    schedule();
  }
  window.WMC_ML = { add: function (o) { for (var k in o) D[k.replace(/\s+/g, ' ').trim()] = o[k]; schedule(); }, apply: schedule, tr: tr, dict: D };
  (window.WMC_ML_PENDING || []).forEach(function (o) { window.WMC_ML.add(o); }); window.WMC_ML_PENDING = [];
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

(function () {
  if (window.__wmcNeedRed) return; window.__wmcNeedRed = true;
  var RE = /need data from wmc|WMC-യിൽ നിന്ന് വിവരം ആവശ്യമാണ്/gi;
  var HL = !!(window.CSS && CSS.highlights && window.Highlight), last = -1;
  function run() {
    if (!document.body) return;
    if (!document.getElementById('wmc-need-css')) { var s = document.createElement('style'); s.id = 'wmc-need-css'; s.textContent = '::highlight(wmc-need){color:#C62828}'; document.head.appendChild(s); }
    if (!HL) return;
    var hl = new Highlight(), count = 0, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, x;
    while ((n = w.nextNode())) { var v = n.nodeValue; if (!v || v.length < 18 || v.toLowerCase().indexOf('wmc') < 0) continue; var pe = n.parentElement; if (!pe || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(pe.tagName) || pe.closest('[data-wmc-nored]')) continue; RE.lastIndex = 0;
      while ((x = RE.exec(v))) { var r = new Range(); r.setStart(n, x.index); r.setEnd(n, x.index + x[0].length); hl.add(r); count++; } }
    CSS.highlights.set('wmc-need', hl); last = count;
  }
  function later() { [400, 1500, 4000].forEach(function (t) { setTimeout(function () { try { run(); } catch (e) {} }, t); }); }
  window.addEventListener('hashchange', later);
  window.addEventListener('wmc-lang', later);
  document.addEventListener('click', function () { setTimeout(function () { try { run(); } catch (e) {} }, 600); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('load', later);
})();
