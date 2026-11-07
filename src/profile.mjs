// Persönliche Startseite (DE / EN / AR): kurz, nutzen-orientiert, nach Zielgruppe gegliedert.
import { P, PROFILE, OFFER_ICONS, EXAMPLE_ICONS } from './content/profil.mjs';
import { PATHS as OFFER_PATHS } from './content/webseite.mjs';

export const PROFILE_LANGS = ['de', 'en', 'ar'];

export function renderProfile(lang, h) {
  const { head, header, footer, icon, esc, up, themeScript, motionScript, LANGS_BY, EMAIL, homePath, alternates, jsonLd } = h;
  const t = P[lang];
  const c = LANGS_BY[lang];
  const path = homePath(c);
  const depth = lang === 'de' ? 0 : 1;
  const r = up(depth);
  const langLinks = ['de', 'en', 'ar'].map((l) => [LANGS_BY[l], r + homePath(LANGS_BY[l])]);
  const ph = (text) => `<span class="ph" title="${esc(t.ph)}">${esc(text)}</span>`;
  const name = PROFILE.name ? esc(PROFILE.name) : ph(t.namePh);
  const photo = PROFILE.photo
    ? `<img class="portrait" src="${r}${esc(PROFILE.photo)}" alt="${esc(PROFILE.name)}" width="320" height="320" fetchpriority="high">`
    : `<div class="portrait-ph" role="img" aria-label="${esc(t.photoPh)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg><span class="ph">${esc(t.photoPh)}</span></div>`;
  const available = PROFILE.availableFrom ? esc(PROFILE.availableFrom) : esc(t.availOnRequest);
  const linkList = Object.entries(PROFILE.links)
    .map(([k, url]) => (url ? `<li><a href="${esc(url)}" rel="me noopener" target="_blank">${esc(t.linkLabels[k])} ${icon('ext')}</a></li>` : `<li><span class="ph">${esc(t.linkLabels[k])}</span></li>`))
    .join('');
  const cv = PROFILE.cv ? ` <a href="${r}${esc(PROFILE.cv)}" download>${esc(t.cv)}</a>` : '';
  const nav = t.nav.map(([l, id]) => [l, `#${id}`]);

  const body = `<main id="main">
<section class="hero profile-hero" aria-labelledby="h1"><div class="wrap">
<div class="profile-grid">
<div class="profile-card card">
${photo}
<p class="pname">${name}</p>
<p class="prole">${esc(t.role)}</p>
<dl class="pfacts"><div><dt>${esc(t.avail)}</dt><dd><span class="dot-live" aria-hidden="true"></span>${available}</dd></div></dl>
<ul class="pchips">${t.chips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
</div>
<div>
<h1 id="h1">${esc(t.h1)}</h1>
<p class="lead">${esc(t.lead)}</p>
<div class="cta-row"><a class="btn btn-primary" href="#kontakt">${icon('mail')} ${esc(t.cta)}</a><a class="btn btn-ghost" href="#angebot">${esc(t.cta2)} ${icon('arrow', 'flip')}</a></div>
</div>
</div></div></section>

<section id="angebot" class="alt" aria-labelledby="offers-h"><div class="wrap">
<div class="section-head reveal"><h2 id="offers-h">${esc(t.offersH)}</h2><p>${esc(t.offersIntro)}</p></div>
<div class="grid grid-2">${t.offers
    .map(
      (o, i) => `<article class="card offer reveal"><div class="offer-top"><div class="card-icon">${icon(OFFER_ICONS[i])}</div><span class="tag">${esc(o.tag)}</span></div>
<h3>${esc(o.title)}</h3><p>${esc(o.text)}</p>
<dl class="sar"><dt>${esc(t.labels.problem)}</dt><dd>${esc(o.problem)}</dd><dt>${esc(t.labels.result)}</dt><dd class="result">${icon('check')}<span>${esc(o.result)}</span></dd></dl>
${o.extra ? `<p class="extra">${esc(o.extra)} · <a href="${r}${OFFER_PATHS[lang]}">${esc(t.extraCta)}</a></p>` : ''}
<div class="offer-cta"><a class="btn btn-ghost btn-sm" href="#kontakt" data-topic="${i}">${esc(t.ask)} ${icon('arrow', 'flip')}</a></div></article>`
    )
    .join('')}</div>
</div></section>

<section id="praxis" aria-labelledby="ex-h"><div class="wrap">
<div class="section-head reveal"><h2 id="ex-h">${esc(t.examplesH)}</h2><p>${esc(t.examplesIntro)}</p></div>
<div class="grid grid-3">${t.examples.map(([tag, a, d], i) => `<article class="card reveal"><div class="card-icon">${icon(EXAMPLE_ICONS[i])}</div><span class="tag">${esc(tag)}</span><h3>${esc(a)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
</div></section>

<section id="ablauf" class="alt" aria-labelledby="steps-h"><div class="wrap">
<div class="section-head reveal"><h2 id="steps-h">${esc(t.stepsH)}</h2></div>
<ol class="steps three">${t.steps.map(([a, d]) => `<li class="card reveal"><h3>${esc(a)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
</div></section>

<section id="kontakt" class="contact" aria-labelledby="contact-h"><div class="wrap contact-grid">
<div><h2 id="contact-h">${esc(t.contactH)}</h2><p class="lead">${esc(t.contactLead)}</p>
<a class="mail" href="mailto:${EMAIL}?subject=${encodeURIComponent(t.form.subject)}">${icon('mail')} ${esc(c.contact.mailText)}</a>
<p class="small recruiter">${esc(t.recruiter)}${cv}</p>
<h3 class="profiles-h">${esc(t.profiles)}</h3><ul class="plinks">${linkList}</ul></div>
<div class="form-card"><form class="form" id="pf" data-subject="${esc(t.form.subject)}" novalidate>
<div class="two"><div class="field"><label for="p-name">${esc(t.form.name)}</label><input id="p-name" name="name" autocomplete="name" required></div>
<div class="field"><label for="p-email">${esc(t.form.email)}</label><input id="p-email" name="email" type="email" autocomplete="email" dir="ltr" required></div></div>
<div class="field"><label for="p-company">${esc(t.form.company)}</label><input id="p-company" name="company" autocomplete="organization"></div>
<fieldset class="field slots topics"><legend>${esc(t.form.topic)}</legend><div class="chips">${t.form.topics.map((m, i) => `<label class="chip-r"><input type="radio" name="topic" value="${esc(m)}"${i === 0 ? ' checked' : ''}><span>${esc(m)}</span></label>`).join('')}</div></fieldset>
<div class="field"><label for="p-msg">${esc(t.form.message)}</label><textarea id="p-msg" name="message" rows="4" required></textarea></div>
<div><button class="btn btn-primary" type="submit">${icon('mail')} ${esc(t.form.submit)}</button></div>
<p class="note">${esc(t.form.note)}</p>
</form></div>
</div></section>
</main>`;

  // „Unverbindlich anfragen“ im Block wählt das passende Thema im Formular vor.
  const L = t.form;
  const script = `var pf=document.getElementById('pf'),tp=pf.querySelectorAll('input[name=topic]');document.querySelectorAll('[data-topic]').forEach(function(a){a.addEventListener('click',function(){var x=tp[+a.dataset.topic];if(x)x.checked=true})});pf.addEventListener('submit',function(e){e.preventDefault();if(!pf.checkValidity()){pf.reportValidity();return}var g=function(n){var x=pf.elements[n];return x?(x.value||'').trim():''},m=(pf.querySelector('input[name=topic]:checked')||{}).value||'';var b=[${JSON.stringify(L.topic)}+' '+m,'',g('message'),'','— '+g('name')+(g('company')?' · '+g('company'):''),g('email')].join('\\n');location.href='mailto:${EMAIL}?subject='+encodeURIComponent(pf.dataset.subject+': '+m)+'&body='+encodeURIComponent(b)});`;

  return `${head({ c, title: t.title, description: t.description, path, depth, alternates, jsonld: jsonLd(c) })}
<body id="top">
${header(c, depth, { anchors: true, langLinks, links: nav, cta: { href: '#kontakt', label: t.cta } })}
${body}
${footer(c, depth)}
<script>${themeScript}${motionScript}${script}</script>
</body>
</html>
`;
}
