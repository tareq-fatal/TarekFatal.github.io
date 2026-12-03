# 3D-Dallah der Kaffee-Seite

Quelle der Animation auf https://tarekfatal.com/kaffee/ (Messing-Dallah gießt Kaffee in einen Fildžan).

- `dallah3d.src.js` – die Szene (three.js, keine Netzwerkzugriffe, keine fremden Dateien)
- Ergebnis: `maintenance/kaffee/dallah3d.js` (eine Datei, three.js ist mit eingebunden)

Neu bauen:

```bash
cd tools/kaffee-3d
npm ci
npm run build
```

Versionen sind fest eingetragen (three 0.187.0, esbuild 0.28.2). Dieser Ordner wird nicht veröffentlicht –
der Workflow lädt nur `maintenance/` hoch.

Ohne WebGL 2, im Datensparmodus oder wenn die Datei nicht binnen 3,5 s lädt, zeigt die Seite die
SVG-Zeichnung aus `index.html` (Animation in `style.css`). Bei „Bewegung reduzieren“ erscheint ein Standbild.
