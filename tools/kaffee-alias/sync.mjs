#!/usr/bin/env node
// Kurzadressen der Kaffee-Seite, z. B. https://tarekfatal.com/kahva/ (öffnet direkt auf Bosnisch).
//
// Jede Kurzadresse ist ein eigener Ordner in maintenance/ mit genau einer Datei: index.html.
// Sie wird aus maintenance/kaffee/index.html erzeugt und unterscheidet sich nur in drei Dingen:
//   1. feste Sprache:   <html … data-lang="bs">  (app.js nimmt sie, solange kein ?l=… in der Adresse steht)
//   2. eigene Adresse:  canonical und og:url zeigen auf die Kurzadresse (so öffnet auch die Facebook-Karte sie)
//   3. Dateien:         style.css, app.js, Schrift und Icons kommen aus ../kaffee/ – nichts liegt doppelt
//
// Nach JEDER Änderung an maintenance/kaffee/index.html ausführen:
//   node tools/kaffee-alias/sync.mjs            schreibt die Kurzadressen neu
//   node tools/kaffee-alias/sync.mjs --check    prüft nur, ob sie aktuell sind (Fehlercode 1, wenn nicht)
//
// Keine Abhängigkeiten, kein Netzwerk. Dieser Ordner wird nicht veröffentlicht.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'maintenance');
const SITE = 'https://tarekfatal.com/';
const SOURCE = 'kaffee';
const ALIASES = [
  { dir: 'kahva', lang: 'bs' }, // „kahva“ = Kaffee auf Bosnisch
];
const LANGS = ['bs', 'de', 'en', 'ar'];

const src = readFileSync(join(ROOT, SOURCE, 'index.html'), 'utf8');

// Jede Ersetzung muss genau einmal treffen – sonst hat sich die Vorlage geändert und das Skript bricht ab,
// statt eine halb umgeschriebene Seite zu erzeugen.
function swap(html, from, to) {
  const hits = html.split(from).length - 1;
  if (hits !== 1) throw new Error(`„${from}“ ${hits}× gefunden (erwartet: 1×) – Vorlage geändert? sync.mjs anpassen.`);
  return html.replace(from, () => to);
}

function build({ dir, lang }) {
  if (!/^[a-z0-9-]+$/.test(dir) || dir === SOURCE) throw new Error(`Ungültiger Ordnername: ${dir}`);
  if (!LANGS.includes(lang)) throw new Error(`Unbekannte Sprache: ${lang}`);
  const up = `../${SOURCE}/`;
  let h = src;
  h = swap(h, '<!doctype html>\n<html lang="bs" class="pending">',
    `<!doctype html>\n<!-- ERZEUGT aus ../${SOURCE}/index.html mit tools/kaffee-alias/sync.mjs – nicht von Hand ändern. -->\n` +
    `<html lang="bs" class="pending" data-lang="${lang}">`);
  h = swap(h, `<link rel="canonical" href="${SITE}${SOURCE}/">`, `<link rel="canonical" href="${SITE}${dir}/">`);
  h = swap(h, `<meta property="og:url" content="${SITE}${SOURCE}/">`, `<meta property="og:url" content="${SITE}${dir}/">`);
  h = swap(h, '<link rel="icon" href="favicon.svg"', `<link rel="icon" href="${up}favicon.svg"`);
  h = swap(h, '<link rel="apple-touch-icon" href="apple-touch-icon.png">', `<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">`);
  h = swap(h, '<link rel="preload" href="fonts/plex-sans-latin.woff2"', `<link rel="preload" href="${up}fonts/plex-sans-latin.woff2"`);
  h = swap(h, '<link rel="stylesheet" href="style.css">', `<link rel="stylesheet" href="${up}style.css">`);
  h = swap(h, '<script src="app.js" defer></script>', `<script src="${up}app.js" defer></script>`);

  // Sicherheitsnetz: Kommt in der Vorlage später eine weitere eigene Datei dazu (Bild, Skript …), würde sie unter
  // der Kurzadresse fehlen. Erlaubt sind nur Sprungmarken (#…), ../kaffee/… und vollständige https-Adressen.
  const markup = h.replace(/<!--[\s\S]*?-->/g, '');
  for (const m of markup.matchAll(/\s(?:href|src|srcset|poster|action)="([^"]*)"/g)) {
    const u = m[1];
    if (u.startsWith('#') || u.startsWith(up) || u.startsWith('https://')) continue;
    throw new Error(`Verweis „${u}“ würde unter /${dir}/ ins Leere zeigen – in sync.mjs auf ${up} umschreiben.`);
  }
  return h;
}

const check = process.argv.includes('--check');
let stale = 0;
for (const a of ALIASES) {
  const file = join(ROOT, a.dir, 'index.html');
  const html = build(a);
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (current === html) { console.log(`aktuell:    maintenance/${a.dir}/index.html`); continue; }
  if (check) { console.error(`VERALTET:   maintenance/${a.dir}/index.html – „node tools/kaffee-alias/sync.mjs“ ausführen`); stale++; continue; }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`geschrieben: maintenance/${a.dir}/index.html`);
}
process.exit(stale ? 1 : 0);
