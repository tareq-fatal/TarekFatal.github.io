/* Kaffee-Seite für Muharema Habibovic.
   Sprache (BS/DE/EN/AR, automatisch nach Handy-Sprache, per Tipp oder ?l=…), gewählter Kaffee → PayPal.Me-Link
   mit Betrag, Dankeschön, Dallah-Animation. Nur eigene Dateien, keine Cookies, kein Speicher, kein Tracking.
   Fremde Anhängsel am Link (fbclid von Facebook, utm_… usw.) werden aus der Adresszeile entfernt.
   Kurzadressen wie /kahva/ (eigene index.html, erzeugt mit tools/kaffee-alias) legen ihre Sprache per <html data-lang> fest.
   Alle Texte werden ausschließlich per textContent gesetzt (kein HTML aus Daten). */
(function () {
  'use strict';

  var TEXTE = {
    bs: {
      langs: 'Jezik', demoLabel: 'Pregled', demo: '– PayPal će biti povezan čim se unese PayPal link.',
      tagline: 'Kći Bosne, a život ispisan pod nebesima arapskog svijeta',
      h1: 'Počasti me kahvom',
      lead: 'Ako ti se sviđaju moje objave, obradovat ćeš me jednom kahvom. Hvala ti što podržavaš moj rad.',
      legend: 'Koja kahva da bude?',
      o1: 'Jedna kahva', o2: 'Super kahva', o3: 'Mega kahva', o4: '5 džezvi kahve', o5: 'Drugi iznos', o5sub: 'Upisuješ ga na PayPalu',
      cta: 'Plati putem PayPala',
      demoHint: 'Na gotovoj stranici ovdje se otvara PayPal s odabranim iznosom.',
      note: 'Plaćaš direktno na PayPalu (otvara se u novoj kartici). Ova stranica ne čuva nikakve podatke i ne koristi kolačiće.',
      translit: 'Džezakumullahu hajren', thx: 'Hvala ti od srca – Allah te nagradio svakim dobrom.'
    },
    de: {
      langs: 'Sprache', demoLabel: 'Vorschau', demo: '– PayPal wird verknüpft, sobald der PayPal-Link eingetragen ist.',
      tagline: 'Tochter Bosniens – ein Leben, geschrieben unter dem Himmel der arabischen Welt',
      h1: 'Kauf mir einen Kaffee',
      lead: 'Wenn dir meine Beiträge gefallen, freue ich mich über einen Kaffee. Danke, dass du meine Arbeit unterstützt.',
      legend: 'Welcher Kaffee darf es sein?',
      o1: 'Ein Kaffee', o2: 'Super-Kaffee', o3: 'Mega-Kaffee', o4: '5 Kaffeekannen', o5: 'Eigener Betrag', o5sub: 'Du gibst ihn bei PayPal ein',
      cta: 'Mit PayPal bezahlen',
      demoHint: 'In der fertigen Seite öffnet sich hier PayPal mit dem gewählten Betrag.',
      note: 'Du bezahlst direkt bei PayPal (öffnet sich in einem neuen Tab). Diese Seite speichert keine Daten und setzt keine Cookies.',
      translit: 'Jazakumullahu khayran', thx: 'Danke dir von Herzen – möge Allah dich mit Gutem belohnen.'
    },
    en: {
      langs: 'Language', demoLabel: 'Preview', demo: '– PayPal will be connected once the PayPal link is added.',
      tagline: 'Daughter of Bosnia – a life written beneath the skies of the Arab world',
      h1: 'Treat me to a coffee',
      lead: 'If you enjoy my posts, a coffee would make my day. Thank you for supporting my work.',
      legend: 'Which coffee will it be?',
      o1: 'One coffee', o2: 'Super coffee', o3: 'Mega coffee', o4: '5 coffee pots', o5: 'Custom amount', o5sub: 'You enter it on PayPal',
      cta: 'Pay with PayPal',
      demoHint: 'On the finished page, PayPal opens here with the selected amount.',
      note: 'You pay directly on PayPal (opens in a new tab). This page stores no data and uses no cookies.',
      translit: 'Jazakumullahu khayran', thx: 'Thank you from the heart – may Allah reward you with goodness.'
    },
    ar: {
      langs: 'اللغة', demoLabel: 'معاينة', demo: '– سيتم ربط PayPal بمجرد إضافة رابط PayPal.',
      tagline: 'ابنة البوسنة، وحياةٌ كُتبت تحت سماء العالم العربي',
      h1: 'اشترِ لي فنجان قهوة',
      lead: 'إن أعجبتك منشوراتي، فسيسعدني فنجان قهوة منك. شكرًا لدعمك عملي.',
      legend: 'أيّ قهوة تختار؟',
      o1: 'فنجان قهوة', o2: 'قهوة مميّزة', o3: 'قهوة كبيرة', o4: '٥ دلال قهوة', o5: 'مبلغ آخر', o5sub: 'تُدخله في PayPal',
      cta: 'ادفع عبر PayPal',
      demoHint: 'في الصفحة النهائية يُفتح PayPal هنا بالمبلغ المختار.',
      note: 'تدفع مباشرةً عبر PayPal (يُفتح في تبويب جديد). هذه الصفحة لا تحفظ أي بيانات ولا تستخدم ملفات تعريف الارتباط.',
      translit: '', thx: 'شكرًا لك من القلب.'
    }
  };
  var LOCALE = { bs: 'bs-BA', de: 'de-DE', en: 'en-IE', ar: 'ar-SY' };

  var root = document.documentElement;
  var cta = document.getElementById('cta');
  var amt = document.getElementById('cta-amt');
  var badge = document.querySelector('.badge');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = 'bs';
  var each = function (sel, fn) { var els = document.querySelectorAll(sel); for (var i = 0; i < els.length; i++) fn(els[i]); };
  // Ordner dieser Datei: von hier kommt dallah3d.js – auch wenn die Seite unter einer Kurzadresse (z. B. /kahva/) läuft
  var here = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/]*$/, '') : '';
  // Feste Sprache einer Kurzadresse (<html data-lang="bs">); auf /kaffee/ leer
  var fixed = root.getAttribute('data-lang') || '';
  if (!/^(bs|de|en|ar)$/.test(fixed)) fixed = '';

  // PayPal.Me-Link steht nur im href des Buttons. Erlaubt: paypal.me/NAME, www.paypal.me/NAME, paypal.com/paypalme/NAME
  var m = /^(?:https?:\/\/)?(?:www\.)?(?:paypal\.me|paypal\.com\/paypalme)\/([A-Za-z0-9._-]{1,64})\/?$/i
    .exec((cta.getAttribute('href') || '').trim());
  var base = m ? 'https://paypal.me/' + m[1] : '';

  // Sprachwahl aus der Adresse (?l=…) und die Adresse dieser Seite zu einer Sprache –
  // ohne ?l=…, wenn es ohnehin die feste Sprache der Kurzadresse ist
  function urlLang() {
    var q = /[?&]l=(bs|de|en|ar)(?:&|$)/.exec(location.search);
    return q ? q[1] : '';
  }
  function addr(l) { return location.pathname + (l && l !== fixed ? '?l=' + l : '') + location.hash; }

  // Sprache: ?l=… > feste Sprache der Kurzadresse > Handy-Sprache > Englisch
  function pickLang() {
    var q = urlLang();
    if (q) return q;
    if (fixed) return fixed;
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < prefs.length; i++) {
      var p = String(prefs[i]).toLowerCase().slice(0, 2);
      if (p === 'bs' || p === 'hr' || p === 'sr' || p === 'sh') return 'bs';
      if (p === 'de' || p === 'en' || p === 'ar') return p;
    }
    return 'en';
  }

  function money(eur) {
    if (lang === 'ar') return new Intl.NumberFormat('ar-SY').format(eur) + ' يورو';
    if (lang === 'bs') return eur + ' €'; // fest „5 €“ – manche Browser kennen das bosnische Format nicht und zeigen „€ 5“
    return new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(eur);
  }

  function update() {
    var checked = document.querySelector('input[name="kaffee"]:checked');
    var eur = checked && checked.value ? parseInt(checked.value, 10) : 0; // 0 = eigener Betrag
    if (base) cta.href = eur ? base + '/' + eur + 'EUR' : base;
    amt.hidden = !eur;
    if (eur) amt.textContent = money(eur);
  }

  function apply(l) {
    lang = l;
    var t = TEXTE[l];
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = 'Muharema Habibovic – ' + t.h1;
    each('[data-i18n]', function (el) { var k = el.getAttribute('data-i18n'); if (typeof t[k] === 'string') el.textContent = t[k]; });
    each('[data-i18n-aria]', function (el) { el.setAttribute('aria-label', t[el.getAttribute('data-i18n-aria')]); });
    each('[data-eur]', function (el) { el.textContent = money(parseInt(el.getAttribute('data-eur'), 10)); });
    each('#langs button', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    document.querySelector('.translit').hidden = !t.translit;
    update();
  }

  // Dallah gießt Kaffee in den Finjan – beim Öffnen einmal, per Tipp nochmal.
  // Zuerst echtes 3D (dallah3d.js, eigene Datei, nur bei WebGL 2 und ohne Datensparmodus);
  // kommt es nicht binnen 3,5 s oder scheitert es, gießt die SVG-Zeichnung.
  function pour() {
    if (calm || !badge || badge.classList.contains('is-3d')) return;
    badge.classList.remove('go');
    void badge.offsetWidth;
    badge.classList.add('go');
  }
  function scene() {
    if (!badge) return;
    badge.addEventListener('click', pour);
    var net = navigator.connection || {};
    if (net.saveData || /2g$/.test(net.effectiveType || '') || !window.WebGL2RenderingContext) { pour(); return; }
    var done = false;
    var fallback = function () {
      if (done) return;
      done = true;
      badge.setAttribute('data-fallback', '1');
      badge.classList.remove('wait');
      pour();
    };
    badge.addEventListener('dallah3d-ready', function () { done = true; badge.classList.remove('wait'); });
    badge.addEventListener('dallah3d-fail', fallback);
    badge.classList.add('wait'); // Teller bleibt leer, bis das 3D-Bild da ist oder die Zeichnung einspringt
    var s = document.createElement('script');
    s.src = here + 'dallah3d.js';
    s.async = true;
    s.onerror = fallback;
    document.head.appendChild(s);
    setTimeout(fallback, 3500);
  }

  // Start
  apply(pickLang());
  // Adresszeile aufräumen: Es bleibt nur die eigene Sprachwahl. Alles Fremde (z. B. das fbclid=…, das Facebook an
  // jeden angetippten Link hängt) fällt weg, damit ein aus der Adresszeile kopierter Link kurz und sauber ist.
  (function () {
    var clean = addr(urlLang());
    if (clean === location.pathname + location.search + location.hash) return;
    try { history.replaceState(history.state, '', clean); } catch (e) { /* Adresse bleibt, die Seite läuft trotzdem */ }
  })();
  document.getElementById('langs').hidden = false;
  each('#langs button', function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      if (!TEXTE[l]) return;
      apply(l);
      try { history.replaceState(null, '', addr(l)); } catch (e) { /* egal */ }
    });
  });
  var radios = document.querySelectorAll('input[name="kaffee"]');
  for (var i = 0; i < radios.length; i++) radios[i].addEventListener('change', update);
  window.addEventListener('pageshow', update);

  if (window.top !== window.self) {
    // Seite steckt in einem fremden Rahmen (mögliche Klick-Falle): kein PayPal-Link, der Button öffnet die echte Seite
    base = '';
    cta.href = location.pathname + location.search;
    cta.target = '_top';
  } else if (!base) {
    // Vorschau: kein gültiger PayPal.Me-Link → Button zeigt nur den Hinweis
    cta.setAttribute('href', '#paypal-vorschau');
    cta.removeAttribute('target');
    document.getElementById('demo').hidden = false;
  } else {
    // Dankeschön: PayPal öffnet sich im neuen Tab, hier erscheint der Dank; #danke hält ihn bei Zurück/Neuladen
    var thanks = document.getElementById('danke');
    cta.addEventListener('click', function () {
      thanks.classList.add('show');
      try { history.replaceState(null, '', location.pathname + location.search + '#danke'); } catch (e) { /* nur anzeigen */ }
      setTimeout(function () { thanks.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }, 150);
    });
  }

  root.classList.remove('pending');
  scene();
})();
