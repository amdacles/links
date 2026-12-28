/*! Desk Clock © 2027 Anthony Dacles. All rights reserved. Nothing is sent anywhere: the only thing saved is your own choice, on this device. */
(function () {
'use strict';
var D = document, W = window, $ = function (q, r) { return (r || D).querySelector(q); };
var LOOKS = ['big', 'flip', 'dial', 'words', 'dots'], KEY = 'desk-clock';
var CALM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- what this device chose last time ---------- */
var set = { look: 'big', h24: null, sec: { big: false, flip: false, dial: true, words: false, dots: false }, met: false };
try {
  var old = JSON.parse(W.localStorage.getItem(KEY) || '{}');
  if (LOOKS.indexOf(old.look) > -1) set.look = old.look;
  if (typeof old.h24 === 'boolean') set.h24 = old.h24;
  if (old.sec) LOOKS.forEach(function (l) { if (typeof old.sec[l] === 'boolean') set.sec[l] = old.sec[l]; });
  set.met = !!old.met;
} catch (e) {}
function save() { if (!q.look && !q.t) try { W.localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) {} }

/* for testing: ?t=2027-03-14T01:59:50 starts the clock there, ?look=flip&h=24&s=1&ui=1 open it that way (nothing is saved then) */
var q = {};
W.location.search.slice(1).split('&').forEach(function (p) { p = p.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || '1'); });
if (LOOKS.indexOf(q.look) > -1) set.look = q.look;
if (q.h) set.h24 = q.h === '24';
if (q.s) set.sec[set.look] = q.s === '1';
var skew = q.t ? (/^\d+$/.test(q.t) ? +q.t : new Date(q.t).getTime()) - Date.now() : 0;
function now() { return Date.now() + skew; }

var LANG = (navigator.language || 'en').slice(0, 2) === 'en' ? navigator.language : 'en-GB';
if (set.h24 === null) {
  try { set.h24 = !new Intl.DateTimeFormat(navigator.language, { hour: 'numeric' }).resolvedOptions().hour12; } catch (e) { set.h24 = false; }
}
function part(d, o) { try { return d.toLocaleDateString(LANG, o); } catch (e) { return d.toLocaleDateString('en-GB', o); } }
function two(n) { return (n < 10 ? '0' : '') + n; }
function clamp(a, x, b) { return Math.max(a, Math.min(x, b)); }

function read(ms) {
  var d = new Date(ms), H = d.getHours(), h = set.h24 ? H : (H % 12 || 12);
  return { ms: ms, d: d, H: H, M: d.getMinutes(), S: d.getSeconds(), f: ((ms % 1000) + 1000) % 1000,
    hh: set.h24 ? two(h) : '' + h, mm: two(d.getMinutes()), ss: two(d.getSeconds()), pm: set.h24 ? '' : (H < 12 ? 'AM' : 'PM'),
    day: part(d, { weekday: 'long' }), date: part(d, { month: room && room.w / room.meta < 18.5 ? 'short' : 'long', day: 'numeric' }), sec: set.sec[set.look] };
}

/* ---------- small helpers ---------- */
function el(cls, parent, tag) { var e = D.createElement(tag || 'div'); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
function box(e, x, y, w, h) { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; }
function turn(e, t) { e.style.webkitTransform = t; e.style.transform = t; }
function text(e, t) { if (e.textContent !== t) e.textContent = t; }
function meta(parent) { var m = el('meta', parent); var o = { e: m, l: el('l', m, 'span'), m: el('m', m, 'span'), r: el('r', m, 'span') }; o.c = el('', o.m, 'b'); o.s = el('n', o.m, 'b'); o.p = el('', o.m, 'b'); return o; }
function metaText(m, v) { text(m.l, v.day); text(m.r, v.date); text(m.c, v.sec ? ':' : ''); text(m.s, v.sec ? v.ss : ''); text(m.p, (v.sec && v.pm ? '\u00a0' : '') + v.pm); }
var pen = D.createElement('canvas').getContext('2d');
function wide(t, font) { pen.font = '100px ' + font; return pen.measureText(t).width / 100; }

/* ---------- 1. big numbers ---------- */
var WD = [62, 75, 87.5, 100, 112.5, 125];
var ADV = { 0: [.427, .495, .56, .625, .706, .786], 1: [.361, .452, .539, .625, .664, .703], 2: [.417, .489, .557, .625, .704, .783], 3: [.424, .493, .559, .625, .707, .789], 4: [.414, .487, .556, .626, .704, .781], 5: [.426, .494, .56, .625, .707, .789], 6: [.427, .495, .56, .625, .708, .791], 7: [.38, .464, .545, .625, .676, .726], 8: [.415, .487, .556, .625, .714, .803], 9: [.427, .495, .56, .625, .708, .791], ':': [.221, .26, .297, .334, .339, .344] };
/* the empty edge left and right of each digit, in em, so the ink itself starts and ends on the same margin at every minute */
var LEFT = { 0: [.026, .032, .039, .045, .046, .047], 1: [.024, .051, .076, .101, .087, .072], 2: [.028, .035, .043, .05, .051, .051], 3: [.019, .027, .035, .043, .043, .044], 4: [.01, .015, .021, .027, .025, .024], 5: [.025, .031, .037, .042, .043, .044], 6: [.026, .033, .039, .046, .046, .047], 7: [.004, .018, .032, .046, .033, .02], 8: [.017, .026, .034, .042, .043, .044], 9: [.024, .029, .034, .039, .04, .042] };
var RIGHT = { 0: [.026, .033, .039, .045, .046, .046], 1: [.007, .019, .03, .04, .031, .022], 2: [.025, .034, .04, .047, .049, .052], 3: [.024, .031, .037, .044, .046, .047], 4: [.011, .017, .023, .03, .028, .025], 5: [.025, .032, .039, .045, .046, .046], 6: [.025, .03, .034, .038, .04, .041], 7: [.006, .018, .03, .041, .027, .013], 8: [.017, .026, .034, .042, .043, .043], 9: [.026, .033, .039, .045, .046, .046] };
function at(a, w) { var i = 0; while (i < 4 && w > WD[i + 1]) i++; return a[i] + (a[i + 1] - a[i]) * (w - WD[i]) / (WD[i + 1] - WD[i]); }
function adv(c, w) { return at(ADV[c], w); }
function sum(s, w) { var t = 0; for (var i = 0; i < s.length; i++) t += adv(s[i], w); return t; }
function ink(s, w) { return sum(s, w) - at(LEFT[s[0]], w) - at(RIGHT[s[s.length - 1]], w); }
function fill(s, em) { if (ink(s, 62) >= em) return 62; if (ink(s, 125) <= em) return 125; var a = 62, b = 125; for (var i = 0; i < 18; i++) { var c = (a + b) / 2; if (ink(s, c) < em) a = c; else b = c; } return a; }
/* the empty edge of a word's first and last letter, in em */
function side(t, font, end) { pen.font = font.replace('1em', '100px'); var m = pen.measureText(end ? t.slice(-1) : t.charAt(0)); return m.actualBoundingBoxLeft === undefined ? 0 : (end ? m.width - m.actualBoundingBoxRight : -m.actualBoundingBoxLeft) / 100; }
/* the background follows the hour of the day; cream text on every one of them is 7 to 1 or more */
var SKY = [[0, 20, 28, 63], [4, 30, 26, 69], [5.500, 61, 30, 78], [6.500, 106, 35, 68], [7.500, 134, 48, 31], [9, 108, 66, 18], [11, 31, 81, 64], [13, 11, 81, 97], [15.500, 18, 74, 122], [17, 91, 53, 96], [18, 138, 47, 38], [20, 122, 34, 51], [21.500, 85, 31, 72], [23, 42, 31, 80], [24, 20, 28, 63]];
function sky(v) { var h = v.H + v.M / 60, i = 0; while (h >= SKY[i + 1][0]) i++; var a = SKY[i], b = SKY[i + 1], k = (h - a[0]) / (b[0] - a[0]); return 'rgb(' + [1, 2, 3].map(function (n) { return Math.round(a[n] + (b[n] - a[n]) * k); }).join(',') + ')'; }

var big = {
  build: function (e) { this.e = e; this.row = el('', e); this.row.style.position = 'absolute'; this.cells = []; this.meta = meta(e); },
  size: function (b) { this.b = b; this.now = null; },
  draw: function (v, move) {
    var b = this.b, me = this, tall = b.h > b.w * 1.15, rows = tall ? [v.hh, v.mm] : [v.hh + ':' + v.mm], sig = (tall ? 't' : 'w') + v.hh.length;
    metaText(this.meta, v);
    var key = rows.join('|'); if (key === this.now && this.sig === sig) return; this.now = key;
    var mf = b.meta, gap = mf * (tall ? .9 : .8), room = b.h - mf * 1.2 - gap, rg = tall ? b.h * .028 : 0;
    var worst = tall ? '00' : (v.hh.length === 2 ? '00:00' : '0:00');
    var fs = Math.min((room - rg * (rows.length - 1)) / rows.length / .72, b.w / (sum(worst, 62) - .02));
    var hgt = fs * .72, total = hgt * rows.length + rg * (rows.length - 1) + gap + mf * 1.2, y0 = b.y + (b.h - total) / 2, em = b.w / fs;
    if (this.sig !== sig) { this.row.innerHTML = ''; this.cells = []; move = false; }
    this.sig = sig; this.row.style.fontSize = fs + 'px';
    var n = 0, count = rows.join('').length, left = 1e9, right = 0;
    rows.forEach(function (s, r) {
      var w = fill(s, em), iw = ink(s, w) * fs, x = b.x + (b.w - iw) / 2, y = y0 + r * (hgt + rg);
      left = Math.min(left, x); right = Math.max(right, x + iw); x -= at(LEFT[s[0]], w) * fs;
      for (var i = 0; i < s.length; i++, n++) {
        var c = me.cells[n], cw = adv(s[i], w) * fs;
        if (!c) { c = me.cells[n] = { e: el('cell' + (s[i] === ':' ? ' colon' : ''), me.row) }; }
        c.e.style.width = cw + 'px'; turn(c.e, 'translate(' + x + 'px,' + y + 'px)');
        if (c.t !== s[i]) me.roll(c, s[i], w, move, (count - n - 1) * 70); else me.wdth(c.d, w);
        x += cw;
      }
    });
    /* date and seconds sit under the digits, from edge to edge */
    var mw = Math.max(right - left, Math.min(b.w, mf * 15)), mx = b.x + (b.w - mw) / 2, F = '500 1em Schibsted', a = side(v.day, F) * mf, z = side(v.date, F, 1) * mf; mx -= a; mw += a + z;
    this.meta.e.style.fontSize = mf + 'px'; box(this.meta.e, mx, y0 + total - mf * 1.2, mw);
  },
  wdth: function (d, w) { d.style.fontVariationSettings = '"wdth" ' + w.toFixed(2); d.style.fontStretch = w.toFixed(2) + '%'; },
  roll: function (c, t, w, move, wait) {
    var was = c.d, d = el('d', c.e, 'span'); d.textContent = t; this.wdth(d, w); c.d = d; c.t = t;
    if (was && move) {
      d.style.transitionDelay = was.style.transitionDelay = wait + 'ms';
      turn(d, 'translateY(.74em)'); void d.offsetWidth; turn(d, 'none'); turn(was, 'translateY(-.74em)');
      setTimeout(function () { if (was.parentNode) was.parentNode.removeChild(was); d.style.transitionDelay = '0s'; }, 1000 + wait);
    } else if (was) c.e.removeChild(was);
  },
  ground: sky
};

/* ---------- 2. flip ---------- */
var flip = {
  build: function (e) { this.e = e; this.cards = []; this.meta = meta(e); },
  card: function () {
    var c = { e: el('card', this.e) }, me = this;
    function half(k, p) { var h = el('half ' + k, p), b = el('', h, 'b'); el('', h, 'i'); return { e: h, b: b }; }
    c.t = half('t', c.e); c.b = half('b', c.e); c.flap = el('flap', c.e); c.ft = half('t', c.flap); c.fb = half('b', c.flap);
    c.gap = el('gap', c.e); c.p1 = el('pin', c.e); c.p2 = el('pin', c.e); c.am = el('', c.e, 'em'); return c;
  },
  size: function (b) { this.b = b; this.sig = ''; },
  lay: function (n) {
    var b = this.b, me = this, tall = b.h > b.w * 1.15, mf = b.meta, gm = mf * 1.05, room = b.h - mf * 1.2 - gm, g = Math.min(b.w, b.h) * .028;
    while (this.cards.length < n) this.cards.push(this.card());
    this.cards.forEach(function (c, i) { c.e.style.display = i < n ? '' : 'none'; });
    var cw, ch;
    if (tall) { cw = b.w; ch = (room - g * (n - 1)) / n; ch = Math.min(ch, cw * .92); cw = Math.min(cw, ch * 1.45); }
    else { cw = (b.w - g * (n - 1)) / n; ch = Math.min(room, cw * 1.12); cw = Math.min(cw, ch * 1.3); }
    var tw = tall ? cw : cw * n + g * (n - 1), th = tall ? ch * n + g * (n - 1) : ch, x0 = b.x + (b.w - tw) / 2, y0 = b.y + (b.h - th - gm - mf * 1.2) / 2;
    var fs = Math.min(ch * .74 / .81, cw * .8 / 1.075), r = Math.min(cw, ch) * .055, line = Math.max(2, Math.round(ch * .009)), pw = Math.max(4, Math.round(cw * .018)), ph = Math.round(ch * .1);
    this.cards.forEach(function (c, i) {
      box(c.e, tall ? x0 : x0 + i * (cw + g), tall ? y0 + i * (ch + g) : y0, cw, ch);
      c.e.style.fontSize = fs + 'px'; c.e.style.webkitPerspective = c.e.style.perspective = Math.round(ch * 3.2) + 'px';
      [c.t, c.b, c.ft, c.fb].forEach(function (h) { h.b.style.lineHeight = h.b.style.height = ch + 'px'; turn(h.b, 'translateY(' + (-.047 * fs) + 'px)'); });
      [c.t.e, c.ft.e].forEach(function (h) { h.style.borderRadius = r + 'px ' + r + 'px 0 0'; });
      [c.b.e, c.fb.e].forEach(function (h) { h.style.borderRadius = '0 0 ' + r + 'px ' + r + 'px'; });
      c.gap.style.height = line + 'px'; c.gap.style.marginTop = -line / 2 + 'px';
      [c.p1, c.p2].forEach(function (p, k) { p.style.width = pw + 'px'; p.style.height = ph + 'px'; p.style.marginTop = -ph / 2 + 'px'; p.style[k ? 'right' : 'left'] = '0'; p.style.borderRadius = k ? pw + 'px 0 0 ' + pw + 'px' : '0 ' + pw + 'px ' + pw + 'px 0'; });
      var am = Math.min(mf * .8, ch * .085); c.am.style.fontSize = am + 'px'; c.am.style.left = c.am.style.top = Math.max(r * .8, am * .6) + 'px';
    });
    this.meta.e.style.fontSize = mf + 'px'; var mw = Math.max(tw, Math.min(b.w, mf * 15)); box(this.meta.e, b.x + (b.w - mw) / 2, y0 + th + gm, mw);
  },
  draw: function (v, move) {
    var vals = v.sec ? [v.hh, v.mm, v.ss] : [v.hh, v.mm], me = this, sig = vals.length + '';
    if (sig !== this.sig) { this.lay(vals.length); this.sig = sig; move = false; }
    text(this.meta.l, v.day); text(this.meta.r, v.date); text(this.cards[0].am, v.pm);
    vals.forEach(function (t, i) {
      var c = me.cards[i]; if (c.now === t) return;
      var was = c.now; c.now = t; clearTimeout(c.timer); c.e.classList.remove('fall');
      if (!move || was == null || CALM) { [c.t, c.b, c.ft, c.fb].forEach(function (h) { h.b.textContent = t; }); return; }
      c.t.b.textContent = t; c.b.b.textContent = was; c.ft.b.textContent = was; c.fb.b.textContent = t;
      void c.e.offsetWidth; c.e.classList.add('fall');
      c.timer = setTimeout(function () { c.b.b.textContent = c.ft.b.textContent = t; c.e.classList.remove('fall'); }, 760);
    });
  },
  ground: function () { return '#0D0C0B'; }
};

/* ---------- 3. dial ---------- */
var dial = {
  build: function (e) {
    var s = '', i, a, x, y;
    for (i = 0; i < 60; i++) s += '<path transform="rotate(' + i * 6 + ')" d="M0-100V' + (i % 5 ? '-95.500' : '-88') + '" stroke-width="' + (i % 5 ? '.8' : '2.600') + '"/>';
    for (i = 1; i < 13; i++) { a = i * Math.PI / 6; x = Math.sin(a) * 74.500; y = -Math.cos(a) * 74.500; s += '<text x="' + x.toFixed(2) + '" y="' + (y + 5.300).toFixed(2) + '">' + i + '</text>'; }
    this.e = e; e.innerHTML = '<svg viewBox="-101 -101 202 202"><g stroke="#1B1A18" fill="#1B1A18" stroke-linecap="butt" style="font:500 15px Schibsted" text-anchor="middle">' + s.replace(/<text/g, '<text stroke="none"') + '</g></svg>';
    this.svg = $('svg', e); this.meta = meta(e); this.h = {};
    ['h', 'm', 's'].forEach(function (k) { this.h[k + 'x'] = el('hand sh', e); }, this);
    ['h', 'm', 's'].forEach(function (k) { this.h[k] = el('hand', e); }, this);
    this.cap = el('hand', e); this.dot = el('hand', e);
  },
  size: function (b) {
    var tall = b.w < b.h * 1.25, mf = b.meta, room = tall ? b.h - mf * 3 : b.h, R = Math.min(b.w, room) / 2, cx = b.x + b.w / 2, cy = b.y + (tall ? (b.h - mf * 3) / 2 : b.h / 2), me = this;
    if (tall) cy = b.y + (b.h - (2 * R + mf * 3)) / 2 + R;
    this.R = R; box(this.svg, cx - R * 1.01, cy - R * 1.01, R * 2.02, R * 2.02); this.svg.setAttribute('width', R * 2.02); this.svg.setAttribute('height', R * 2.02);
    var parts = { h: [.053, .52, .13, '#1B1A18', .012], m: [.036, .84, .13, '#1B1A18', .012], s: [.0125, .9, .22, '#D9481C', .006] };
    Object.keys(parts).forEach(function (k) {
      var p = parts[k]; [k, k + 'x'].forEach(function (n) {
        var e = me.h[n], w = p[0] * R, off = n === k ? 0 : (k === 's' ? .03 : k === 'm' ? .022 : .014) * R; e.innerHTML = ''; var i = el('', e, 'i');
        box(i, -w / 2, -p[1] * R, w, (p[1] + p[2]) * R); i.style.background = p[3]; i.style.borderRadius = p[4] * R + 'px';
        box(e, cx + off * .5, cy + off); e.style.willChange = k === 's' ? 'transform' : 'auto';
      });
    });
    [[this.cap, .062, '#1B1A18'], [this.dot, .034, '#D9481C']].forEach(function (c) { c[0].innerHTML = ''; var i = el('', c[0], 'i'), r = c[1] * R; box(i, -r, -r, 2 * r, 2 * r); i.style.borderRadius = '50%'; i.style.background = c[2]; box(c[0], cx, cy); });
    this.meta.e.style.fontSize = mf + 'px'; box(this.meta.e, b.x, b.y + b.h - mf * 1.2, b.w);
    if (tall) { var mw = Math.min(b.w, Math.max(2 * R * .9, mf * 13)); box(this.meta.e, cx - mw / 2, cy + R + mf * 1.8, mw); }
  },
  draw: function (v) {
    text(this.meta.l, v.day); text(this.meta.r, v.date);
    var s = v.S + (CALM ? 0 : Math.floor(v.f / 125) / 8), h = this.h, set1 = function (k, a) { a = 'rotate(' + a.toFixed(3) + 'deg)'; if (h[k].a !== a) { h[k].a = a; turn(h[k], a); turn(h[k + 'x'], a); } };
    set1('m', v.M * 6 + Math.floor(v.S / 5) * .5); set1('h', (v.H % 12) * 30 + v.M * .5);
    h.s.style.visibility = h.sx.style.visibility = this.dot.style.visibility = v.sec ? '' : 'hidden';
    if (v.sec) set1('s', s * 6);
  },
  ground: function () { return '#D9D4CA'; }
};

/* ---------- 4. words ---------- */
var ONE = 'twelve one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
function say(n) { return n < 20 ? (n ? ONE[n] : 'zero') : TEN[Math.floor(n / 10)] + (n % 10 ? '-' + ONE[n % 10] : ''); }
var words = {
  build: function (e) { this.e = e; this.lines = [0, 1, 2, 3].map(function (i) { var l = el('line' + (i === 3 ? ' soft' : ''), e); return { e: l }; }); this.s = el('line soft', e); this.m = el('line soft day', e); },
  size: function (b) { this.b = b; this.sig = ''; },
  lay: function (v) {
    var b = this.b, tall = b.h > b.w * 1.25, F = 'Caprasimo', mf = b.meta * 1.06; this.tall = tall;
    var longest = Math.max.apply(0, (tall ? ['seventeen', 'fourteen', 'nineteen'] : ['thirty-seven', 'twenty-seven', 'thirty-eight']).map(function (t) { return wide(t, F); }));
    var n = tall ? 3 : 2, soft = .46, lead = .98, extra = v.sec ? soft * 1.25 : 0, room = b.h - mf * 2.2;
    var S = Math.min(b.w / longest, room / (n * lead + soft * 1.45 + extra), b.w / wide(v.sec ? 'and thirty-seven seconds' : 'in the afternoon', F) / soft);
    var th = S * (n * lead + soft * 1.45 + extra), y = b.y + (room - th) / 2, me = this;
    if (tall) y = b.y + (b.h - th - mf * 2.6) / 2;
    this.S = S; this.soft = soft;
    this.lines.forEach(function (l, i) { var small = i === 3; l.e.style.display = !small && i >= n ? 'none' : ''; l.e.style.fontSize = S * (small ? soft : 1) + 'px'; l.e.style.height = S * (small ? soft : 1) + 'px'; if (!small && i < n) l.y = y + i * S * lead; });
    this.y2 = y + n * S * lead + S * soft * .3;
    box(this.lines[3].e, 0, this.y2 + S * extra); this.s.style.fontSize = this.s.style.height = S * soft + 'px'; box(this.s, 0, this.y2); this.s.style.display = v.sec ? '' : 'none';
    this.lines.forEach(function (l, i) { if (i < n) box(l.e, 0, l.y); });
    this.m.style.fontSize = this.m.style.height = mf + 'px'; box(this.m, 0, b.y + b.h - mf * 1.2);
  },
  put: function (l, t, move) {
    if (l.t === t) return; var was = l.now, s = el('', l.e, 'span'), S = this.S; l.t = t; l.now = s; s.style.width = '100%';
    t.split('').forEach(function (c, i) { var u = el('', s, 'u'); u.textContent = c; u.style.transitionDelay = move && was ? 250 + i * 20 + 'ms' : '0s'; if (move && was) turn(u, 'translateY(1.320em)'); });
    if (was && move) {
      void s.offsetWidth; [].forEach.call(s.children, function (u) { turn(u, 'none'); });
      [].forEach.call(was.children, function (u, i) { u.className = 'out'; u.style.transitionDelay = i * 12 + 'ms'; turn(u, 'translateY(-1.320em)'); });
      setTimeout(function () { if (was.parentNode) was.parentNode.removeChild(was); }, 1100);
    } else if (was) l.e.removeChild(was);
  },
  draw: function (v, move) {
    var sig = (v.sec ? 's' : '') + 'x'; if (sig !== this.sig) { this.lay(v); this.sig = sig; }
    var h = say(v.H % 12 || 12), m = v.M === 0 ? 'o’clock' : v.M < 10 ? 'oh ' + say(v.M) : say(v.M), a = [h].concat(this.tall && v.M > 20 && v.M % 10 ? [m.split('-')[0], m.split('-')[1]] : this.tall ? [m, ''] : [m]);
    var p = v.M === 0 && v.H === 12 ? 'at noon' : v.M === 0 && v.H === 0 ? 'at midnight' : v.H < 5 || v.H > 20 ? 'at night' : v.H < 12 ? 'in the morning' : v.H < 17 ? 'in the afternoon' : 'in the evening';
    a.forEach(function (t, i) { this.put(this.lines[i], t, move); }, this); this.put(this.lines[3], p, move);
    /* three lines when the screen is upright: two words sit in the middle of the space for three */
    if (this.tall) { var dy = a[2] ? 0 : this.S * .49; this.lines[0].e.style.marginTop = this.lines[1].e.style.marginTop = dy + 'px'; this.lines[3].e.style.marginTop = this.s.style.marginTop = -dy + 'px'; }
    if (v.sec) text(this.s, v.S === 0 ? 'exactly' : 'and ' + say(v.S) + (v.S === 1 ? ' second' : ' seconds'));
    text(this.m, v.day + ', ' + v.date);
  },
  ground: function () { return '#331430'; }
};

/* ---------- 5. dots ---------- */
var F5 = { 0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '01110100010000100110000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100' };
var F3 = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
var dots = {
  build: function (e) { this.e = e; this.f = el('', e); this.a = el('txt', e); this.c = el('txt', e); },
  size: function (b) { this.b = b; this.sig = ''; },
  lay: function (v) {
    /* big dots tell the time, small dots are the days of the month. A week of small dots is exactly as wide as one digit, and so are the seconds */
    var b = this.b, asp = b.w / b.h, k = asp < .9 ? 'tall' : asp > 2.3 ? 'long' : 'wide', one = v.hh.length < 2, mf = b.meta, me = this, i;
    var days = new Date(v.d.getFullYear(), v.d.getMonth() + 1, 0).getDate(), first = (new Date(v.d.getFullYear(), v.d.getMonth(), 1).getDay() + 6) % 7, weeks = Math.ceil((first + days) / 7);
    var q = 4.8 / 6.8, mon = (weeks - .2) * q, secs = 4.8 * q, cols, rows, th = 0, tw = one ? 18.8 : 24.8;      /* tw: the time with its two colon dots; without the empty grid before a one-digit hour */
    this.k = k; this.f.innerHTML = ''; this.g = {}; this.days = []; this.v = {};
    if (k === 'wide') { cols = tw; rows = 6.8 + 1.8 + mon; }
    else if (k === 'long') { cols = tw + 2.4 + 4.8 + (v.sec ? 7.2 : 0); rows = 6.8; }
    else { cols = 10.8; rows = 15.8 + (one ? 0 : 1.6 + 1.8 * 10.8 / 15.8) + (v.sec ? 1.6 + secs : 0); th = one ? 0 : mf * 2; }
    var p = Math.min(b.w / cols, (b.h - th) / rows), x0 = b.x + (b.w - p * cols) / 2, y0 = b.y + (b.h - th - p * rows) / 2, tx, ty, tr, tf; this.p = p;
    function put(x, y, cx, cy, z) { var d = el('dot', me.f); box(d, x0 + (x + cx * z) * p, y0 + (y + cy * z) * p, p * .8 * z, p * .8 * z); return { e: d, x: Math.round(x) + cx, y: Math.round(y) + cy }; }
    function digit(name, x, y, w, h, z) { var a = me.g[name] = []; for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) { var o = put(x, y, c, r, z); if (h === 5) o.e.className = 'dot snap'; a.push(o); } }
    function time(y) { var x = 0; if (!one) { digit('a', 0, y, 5, 7, 1); x = 6; } digit('b', x, y, 5, 7, 1); [2, 4].forEach(function (r) { put(x + 6, y, 0, r, 1).e.className = 'dot on'; }); digit('c', x + 8, y, 5, 7, 1); digit('d', x + 14, y, 5, 7, 1); }
    function month(x, y) { for (i = 0; i < days; i++) me.days.push(put(x, y, (first + i) % 7, Math.floor((first + i) / 7), q)); }
    function seconds(x, y) { if (v.sec) { digit('e', x, y, 3, 5, q); digit('f', x + 4 * q, y, 3, 5, q); } }
    if (k === 'wide') {
      time(0); month(0, 8.6); seconds(cols - 4.8, 8.6);
      tx = 6.4; tr = cols - (v.sec ? 6.4 : 0); ty = 8.6; tf = Math.min(mf * 1.15, p * (one && v.sec ? .62 : .9));
    } else if (k === 'long') {
      time(0); month(tw + 2.4, 6.8 - mon); seconds(cols - 4.8, 6.8 - secs);
      tx = tw + 2.4; tr = cols; ty = 0; tf = Math.min(mf, p * (v.sec ? .85 : v.pm ? .56 : .72));
    } else {
      if (one) { digit('b', 0, 0, 5, 7, 1); month(6, 6.8 - mon); tx = 6; tr = 10.8; ty = 0; tf = Math.min(mf, p * .56); }
      else {
        digit('a', 0, 0, 5, 7, 1); digit('b', 6, 0, 5, 7, 1); var z = 10.8 / 15.8, y2 = 15.8 + (v.sec ? 1.6 + secs : 0) + 1.6;
        for (i = 0; i < days; i++) me.days.push(put(0, y2, i % 16, Math.floor(i / 16), z));
      }
      digit('c', 0, 9, 5, 7, 1); digit('d', 6, 9, 5, 7, 1); seconds(3, 17.4);
    }
    var two = k !== 'tall' || one, right = k === 'wide', A = this.a.style, C = this.c.style;
    if (two) { var f = tf, top = y0 + ty * p - f * .22; box(this.a, x0 + tx * p, top, (tr - tx) * p); box(this.c, x0 + tx * p, top + f * 1.25, (tr - tx) * p); A.fontSize = C.fontSize = f + 'px'; }
    else { var mw = p * 10.8, y3 = y0 + p * rows + mf * .8; box(this.a, b.x + (b.w - mw) / 2, y3, mw); box(this.c, b.x + (b.w - mw) / 2, y3, mw); A.fontSize = C.fontSize = Math.min(mf, p * 2, mw / 17) + 'px'; }      /* the date is as wide as the dots; the longest date fits */
    A.textAlign = right ? 'right' : 'left'; C.textAlign = two && !right ? 'left' : 'right';
  },
  show: function (name, t, move) {
    if (this.v[name] === t) return; this.v[name] = t; var a = this.g[name], m = a.length === 35 ? F5[t] : F3[t];
    a.forEach(function (o, i) { o.e.style.transitionDelay = move ? (o.y % 9 + o.x % 6) * 24 + 'ms' : '0s'; o.e.classList.toggle('on', !!m && m[i] === '1'); });
  },
  draw: function (v, move) {
    var sig = v.d.getFullYear() + '-' + v.d.getMonth() + (v.sec ? 's' : '') + v.hh.length, hh = v.hh.length < 2 ? ' ' + v.hh : v.hh, n = v.d.getDate();
    if (sig !== this.sig) { this.lay(v); this.sig = sig; this.day = 0; move = false; }
    ['a', 'b', 'c', 'd'].forEach(function (k, i) { if (this.g[k]) this.show(k, (hh + v.mm)[i], move); }, this);
    if (v.sec) { this.show('e', v.ss[0], move); this.show('f', v.ss[1], move); }
    if (this.day !== n) { this.day = n; this.days.forEach(function (o, i) { o.e.className = 'dot' + (i + 1 < n ? ' on' : i + 1 === n ? ' today' : ' next'); o.e.style.transitionDelay = move ? Math.abs(i + 1 - n) * 20 + 'ms' : '0s'; }); }
    this.days[n - 1].e.style.setProperty('--rest', Math.min(84, 100 - (v.H * 60 + v.M) / 14.400).toFixed(1) + '%');      /* today's dot fills from midnight to midnight (never quite empty, so you can find it) */
    text(this.a, v.day); text(this.c, v.date + (v.pm ? ', ' + v.pm : ''));
  },
  ground: function () { return '#15247C'; }
};

/* ---------- the clock itself ---------- */
var L = { big: big, flip: flip, dial: dial, words: words, dots: dots }, stage = $('#stage'), bar = $('#bar'), sr = $('#sr'), theme = $('meta[name=theme-color]');
LOOKS.forEach(function (k) { L[k].build($('.' + k, stage)); L[k].e = $('.' + k, stage); });
var timer, last = null, room;

function shift(ms) {                                   /* a new spot every minute, never further than R pixels from the middle */
  var m = Math.floor(ms / 6e4), R = room.R;
  return [Math.round(R * Math.sin(m * 2 * Math.PI / 12)), Math.round(R * Math.sin(m * 2 * Math.PI / 25 + 1))];
}
function measure() {
  var cs = W.getComputedStyle(D.body), t = parseFloat(cs.paddingTop) || 0, r = parseFloat(cs.paddingRight) || 0, b = parseFloat(cs.paddingBottom) || 0, l = parseFloat(cs.paddingLeft) || 0;
  var w = D.documentElement.clientWidth, h = W.innerHeight, s = Math.min(w, h), m = Math.max(22, s * .062), R = Math.round(clamp(4, s * .008, 12));
  l = r = Math.max(l, r); t = b = Math.max(t, b);           /* same gap on both sides, also beside a camera cutout */
  room = { x: l + m, y: t + m, w: w - l - r - 2 * m, h: h - t - b - 2 * m, meta: clamp(16, s * .043, 64), R: R };
}
function draw(move) {
  var v = read(now()), k = L[set.look], p = shift(v.ms);
  k.draw(v, move && !CALM);
  var g = k.ground(v); if (draw.g !== g) { draw.g = g; D.body.style.backgroundColor = g; D.documentElement.style.backgroundColor = g; theme.setAttribute('content', g); }
  p = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; if (draw.p !== p) { draw.p = p; turn(stage, p); }
  var t = v.hh + ':' + v.mm + (v.pm ? ' ' + v.pm : ''); if (sr.textContent !== t) sr.textContent = t;
  return v;
}
function step() { return set.look === 'dial' ? (set.sec.dial ? (CALM ? 1000 : 125) : 5000) : set.sec[set.look] ? 1000 : 60000; }
function tick() {
  var n = now(), s = step(), far = last === null || n - last > s * 2.5 || n < last;      /* woke up, or the time was changed: jump, don't roll */
  if (far) still(); draw(!far); last = n; clearTimeout(timer);
  if (!D.hidden) timer = setTimeout(tick, s - (now() % s) + 4);
}
function still() { D.body.classList.add('still'); W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { D.body.classList.remove('still'); }); }); }
function fresh() { last = null; tick(); }

function choose(k) {
  set.look = k; LOOKS.forEach(function (n) { L[n].e.classList.toggle('on', n === k); $('[data-look=' + n + ']').setAttribute('aria-pressed', n === k); });
  L[k].size(room); buttons(); fresh();
}
function buttons() {
  b24.hidden = set.look === 'dial' || set.look === 'words'; b24.setAttribute('aria-pressed', set.h24); bsec.setAttribute('aria-pressed', set.sec[set.look]); bfull.setAttribute('aria-pressed', !!full());
}
function resize() { measure(); L[set.look].size(room); still(); draw(false); }

/* ---------- keep the screen on ---------- */
var lock = null, asking = false;
function awake() {
  if (!('wakeLock' in navigator)) { state('no'); return; }
  if (lock || asking || D.hidden) return; asking = true;
  navigator.wakeLock.request('screen').then(function (l) {
    lock = l; asking = false; state('on');
    l.addEventListener('release', function () { if (lock === l) lock = null; if (!D.hidden) state('off'); });
  }, function () { asking = false; state('off'); });
}
var stateNow = '';
function state(s) { stateNow = s; D.body.setAttribute('data-awake', s); if (bar.classList.contains('on')) tell(); }
function tell(t) {
  $('#by').hidden = !set.met;
  text($('#say'), t || (!set.met ? 'Tap the clock again for the next look.' : stateNow === 'on' ? 'The screen should stay on.' : 'Your device may turn this screen off. Change that in its settings: Auto-Lock or screen timeout.'));
}

/* ---------- controls ---------- */
var b24 = $('#b24'), bsec = $('#bsec'), bfull = $('#bfull'), gone;
function full() { return D.fullscreenElement || D.webkitFullscreenElement; }
function canFull() { var e = D.documentElement; return !!(D.fullscreenEnabled || D.webkitFullscreenEnabled) && !!(e.requestFullscreen || e.webkitRequestFullscreen); }
var alone = navigator.standalone === true || (W.matchMedia && (W.matchMedia('(display-mode: standalone)').matches || W.matchMedia('(display-mode: fullscreen)').matches));
if (alone) bfull.hidden = true;
function goFull() {
  var e = D.documentElement;
  if (!canFull()) { tell('To fill the screen: open the browser menu, tap Share, then Add to Home Screen.'); show(9000); return; }
  try { var p = full() ? (D.exitFullscreen || D.webkitExitFullscreen).call(D) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.catch) p.catch(function () {}); } catch (x) {}
}
function show(ms) { bar.classList.add('on'); D.body.classList.remove('quiet'); clearTimeout(gone); if (q.ui !== '1') gone = setTimeout(hide, ms || 5000); }
function byKeys() { try { return bar.contains(D.activeElement) && D.activeElement.matches(':focus-visible'); } catch (e) { return false; } }
function hide() { if (byKeys()) { gone = setTimeout(hide, 5000); return; } bar.classList.remove('on'); D.body.classList.add('quiet'); }
function next(n) { set.met = true; choose(LOOKS[(LOOKS.indexOf(set.look) + n + 5) % 5]); save(); }
function flip24() { set.h24 = !set.h24; L[set.look].size(room); buttons(); fresh(); save(); }
function flipSec() { set.sec[set.look] = !set.sec[set.look]; L[set.look].size(room); buttons(); fresh(); save(); }

var down = null, shown = false;
stage.addEventListener('click', function () { awake(); if (down === 'swipe') { down = null; return; } if (shown) { next(1); tell(); } else tell(); show(); });
W.addEventListener('pointerdown', function (e) { shown = bar.classList.contains('on'); down = [e.clientX, e.clientY]; }, true);
W.addEventListener('pointerup', function (e) { if (!down || bar.contains(e.target)) return; var x = e.clientX - down[0], y = e.clientY - down[1]; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) { next(x < 0 ? 1 : -1); tell(); show(); down = 'swipe'; setTimeout(function () { down = null; }, 60); } }, true);
if (!W.PointerEvent) W.addEventListener('touchstart', function () { shown = bar.classList.contains('on'); }, true);      /* old iPads */
var mx = 0, my = 0;
W.addEventListener('mousemove', function (e) { if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 6) { if (mx || my) { if (!bar.classList.contains('on')) tell(); show(); } mx = e.clientX; my = e.clientY; } });
bar.addEventListener('click', function (e) {
  awake(); show(); var b = e.target; while (b && b !== bar && b.tagName !== 'BUTTON') b = b.parentNode; if (!b || b === bar) return;
  if (b.getAttribute('data-look')) { set.met = true; choose(b.getAttribute('data-look')); save(); tell(); }
  else if (b === b24) flip24(); else if (b === bsec) flipSec(); else if (b === bfull) goFull();
});
W.addEventListener('keydown', function (e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return; var k = e.key; awake();
  if (k === 'Tab') { tell(); show(9000); return; }
  if ((k === 'Enter' || k === ' ') && bar.contains(D.activeElement) && bar.classList.contains('on')) { show(); return; }
  if (k === 'ArrowRight' || k === ' ' || k === 'Enter') next(1); else if (k === 'ArrowLeft') next(-1);
  else if (k >= '1' && k <= '5') { set.met = true; choose(LOOKS[k - 1]); save(); }
  else if (k === 'h' || k === 'H') { if (!b24.hidden) flip24(); } else if (k === 's' || k === 'S') flipSec(); else if (k === 'f' || k === 'F') goFull();
  else if (k === 'Escape') { hide(); return; } else return;
  e.preventDefault(); tell(); show();
});
['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { D.addEventListener(n, function () { buttons(); resize(); awake(); }); });
D.addEventListener('visibilitychange', function () { if (D.hidden) { clearTimeout(timer); last = null; } else { awake(); fresh(); } });
W.addEventListener('focus', function () { awake(); tick(); });
W.addEventListener('pageshow', fresh);
W.addEventListener('resize', resize);
W.addEventListener('orientationchange', function () { setTimeout(resize, 250); });

measure(); choose(set.look); awake();
/* all four fonts now, so every look works later without internet; asked again once the page is drawn, Safari can miss the first call */
function allFonts() { if (D.fonts && D.fonts.load) ['800 20px Archivo', '500 20px Oswald', '20px Caprasimo', '500 20px Schibsted'].forEach(function (f) { try { D.fonts.load(f, '0'); } catch (e) {} }); }
allFonts(); setTimeout(allFonts, 1500);
if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { resize(); D.body.setAttribute('data-ready', '1'); });
if (q.ui !== '0') { tell(!set.met ? 'Tap the clock for the next look.' : ''); show(7000); } else D.body.classList.add('quiet');
})();
