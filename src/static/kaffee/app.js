/* Unterstützungs-Seite: gewählter Betrag → PayPal-Link, Danke-Liste („Garten“) aus danke.txt.
   Nur eigene Dateien, keine Cookies, kein Tracking. Ohne JavaScript funktioniert der Button trotzdem (5 €). */
(function () {
  'use strict';
  var MAX_ICONS = 30; // so viele Symbole zeigt der Garten, der Rest als „+N“
  var RECENT = 5; // so viele Einträge zeigt „Zuletzt“
  var SVG = 'http://www.w3.org/2000/svg';
  // Stufen nach Betrag: ab 50 € Baum (je 50 € einer), ab 25 € Bäumchen, ab 15 € Setzling, darunter Kaffee (je 5 € einer)
  var TIERS = [
    { key: 'baum', min: 50, count: function (e) { return Math.floor(e / 50); }, one: 'Baum', many: 'Bäume', icon: 'i-tree', cls: 'plant' },
    { key: 'baeumchen', min: 25, count: function () { return 1; }, one: 'Bäumchen', many: 'Bäumchen', icon: 'i-sapling', cls: 'plant' },
    { key: 'setzling', min: 15, count: function () { return 1; }, one: 'Setzling', many: 'Setzlinge', icon: 'i-sprout', cls: 'plant' },
    { key: 'kaffee', min: 0, count: function (e) { return Math.max(1, Math.round(e / 5)); }, one: 'Kaffee', many: 'Kaffees', icon: 'i-cup', cls: 'cup' },
  ];
  var nf = new Intl.NumberFormat('de-DE');
  var df = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
  var $ = function (id) { return document.getElementById(id); };
  var label = function (t, n) { return nf.format(n) + ' ' + (n === 1 ? t.one : t.many); };

  // 1) Auswahl → Ziel und Betrag des PayPal-Buttons
  var cta = $('cta');
  var amt = $('cta-amt');
  var base = cta.getAttribute('data-base') || ''; // leer = Vorschau-Modus: Button zeigt den Hinweis statt PayPal
  var radios = document.querySelectorAll('input[name="gabe"]');
  function update() {
    var checked = document.querySelector('input[name="gabe"]:checked');
    var eur = checked ? parseInt(checked.value, 10) : 5;
    if (base) cta.href = base + '/' + eur + 'EUR';
    amt.textContent = nf.format(eur) + ' €';
  }
  for (var i = 0; i < radios.length; i++) radios[i].addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();

  // 2) Danke-Liste: eine Zeile pro Zahlung in danke.txt → „TT.MM.JJJJ  Betrag“
  var box = $('thanks');
  function show(state) {
    var parts = box.querySelectorAll('[data-state]');
    for (var j = 0; j < parts.length; j++) parts[j].hidden = parts[j].getAttribute('data-state') !== state;
    box.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
  }
  function tierOf(eur) {
    for (var k = 0; k < TIERS.length; k++) if (eur >= TIERS[k].min) return TIERS[k];
    return TIERS[TIERS.length - 1];
  }
  function parse(text) {
    var list = [];
    text.split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line || line.charAt(0) === '#') return;
      var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,5}(?:[.,]\d{1,2})?)$/.exec(line);
      if (!m) return;
      var d = new Date(+m[3], +m[2] - 1, +m[1]);
      if (d.getFullYear() !== +m[3] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[1]) return;
      var eur = parseFloat(m[4].replace(',', '.'));
      if (!(eur > 0)) return;
      var t = tierOf(eur);
      list.push({ date: d, tier: t, n: t.count(eur) });
    });
    return list.sort(function (a, b) { return b.date - a.date; });
  }
  function icon(t) {
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', t.cls);
    var use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', '#' + t.icon);
    svg.appendChild(use);
    return svg;
  }
  function iso(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function listText(parts) {
    if (window.Intl && Intl.ListFormat) return new Intl.ListFormat('de', { type: 'conjunction' }).format(parts);
    return parts.length < 2 ? parts.join('') : parts.slice(0, -1).join(', ') + ' und ' + parts[parts.length - 1];
  }
  function render(list) {
    var totals = {};
    list.forEach(function (e) { totals[e.tier.key] = (totals[e.tier.key] || 0) + e.n; });
    // Garten: große Pflanzen zuerst, dann die kleinen, zuletzt die Kaffees
    var garden = $('garden'), drawn = 0, all = 0, parts = [];
    TIERS.forEach(function (t) {
      var n = totals[t.key] || 0;
      if (!n) return;
      parts.push(label(t, n));
      all += n;
      for (var k = 0; k < n && drawn < MAX_ICONS; k++, drawn++) {
        var li = document.createElement('li');
        li.className = t.cls;
        li.appendChild(icon(t));
        garden.appendChild(li);
      }
    });
    if (all > drawn) {
      var more = document.createElement('li');
      more.className = 'more';
      more.textContent = '+' + nf.format(all - drawn);
      garden.appendChild(more);
    }
    $('sum').textContent = listText(parts);
    var recent = $('recent');
    list.slice(0, RECENT).forEach(function (e) {
      var li = document.createElement('li');
      var time = document.createElement('time');
      time.dateTime = iso(e.date);
      time.textContent = df.format(e.date);
      var b = document.createElement('b');
      b.appendChild(icon(e.tier));
      b.appendChild(document.createTextNode(label(e.tier, e.n)));
      li.appendChild(time);
      li.appendChild(b);
      recent.appendChild(li);
    });
  }

  box.hidden = false;
  show('loading');
  fetch('danke.txt', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (text) {
      var list = parse(text);
      if (!list.length) return show('empty');
      render(list);
      show('ready');
    })
    .catch(function () { show('error'); });
})();
