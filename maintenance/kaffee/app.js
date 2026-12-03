/* Kaffee-Seite: gewählter Kaffee → PayPal.Me-Link mit Betrag. Nur eigene Dateien, keine Cookies, kein Tracking.
   Der PayPal-Link steht an genau einer Stelle: im href des Buttons id="cta" (index.html).
   Ohne JavaScript führt der Button trotzdem zu PayPal – dann gibt man den Betrag dort ein. */
(function () {
  'use strict';
  var cta = document.getElementById('cta');
  var amt = document.getElementById('cta-amt');
  var nf = new Intl.NumberFormat('de-DE');

  // Erlaubt: https://paypal.me/NAME, paypal.me/NAME, https://www.paypal.com/paypalme/NAME (mit/ohne / am Ende)
  var m = /^(?:https?:\/\/)?(?:www\.)?(?:paypal\.me|paypal\.com\/paypalme)\/([A-Za-z0-9._-]{1,64})\/?$/i
    .exec((cta.getAttribute('href') || '').trim());
  var base = m ? 'https://paypal.me/' + m[1] : '';

  if (!base) {
    // Vorschau: kein gültiger PayPal.Me-Link eingetragen → Button zeigt nur den Hinweis
    cta.setAttribute('href', '#paypal-vorschau');
    cta.removeAttribute('target');
    document.getElementById('demo').hidden = false;
  } else {
    // Dankeschön: PayPal öffnet sich im neuen Tab, hier erscheint der Dank.
    // Die Adresse bekommt #danke – so ist er auch nach Zurück oder Neuladen sichtbar (ohne Speicher, ohne Cookies).
    var thanks = document.getElementById('danke');
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cta.addEventListener('click', function () {
      thanks.classList.add('show');
      try { history.replaceState(null, '', '#danke'); } catch (e) { /* ältere Browser: nur anzeigen */ }
      setTimeout(function () { thanks.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }, 150);
    });
  }

  function update() {
    var checked = document.querySelector('input[name="kaffee"]:checked');
    var eur = checked && checked.value ? parseInt(checked.value, 10) : 0; // 0 = eigener Betrag
    if (base) cta.href = eur ? base + '/' + eur + 'EUR' : base;
    amt.hidden = !eur;
    if (eur) amt.textContent = nf.format(eur) + ' €';
  }

  var radios = document.querySelectorAll('input[name="kaffee"]');
  for (var i = 0; i < radios.length; i++) radios[i].addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
})();
