# Kurzadressen der Kaffee-Seite

| Adresse | Sprache |
| --- | --- |
| https://tarekfatal.com/kaffee/ | nach Handy-Sprache (Bosnisch, Deutsch, Englisch, Arabisch) |
| https://tarekfatal.com/kahva/ | immer Bosnisch („kahva“ = Kaffee) |

`maintenance/kahva/index.html` wird aus `maintenance/kaffee/index.html` **erzeugt** – nicht von Hand ändern.
Alles andere (style.css, app.js, 3D, Schriften, Vorschaubild) lädt die Kurzadresse aus `/kaffee/`.

Nach jeder Änderung an `maintenance/kaffee/index.html`:

```bash
node tools/kaffee-alias/sync.mjs           # Kurzadressen neu schreiben
node tools/kaffee-alias/sync.mjs --check   # nur prüfen, ob sie aktuell sind
```

Weitere Kurzadresse anlegen: in `sync.mjs` bei `ALIASES` eine Zeile ergänzen (Ordnername + Sprache) und das Skript ausführen.

Dieser Ordner wird nicht veröffentlicht – der Workflow lädt nur `maintenance/` hoch.
