# A Chama de Lumen

Aventura top-down em pixel art (~40 min, 1 chefe), HTML5 Canvas puro, sem bibliotecas e sem build.
Para jogar, abra `index.html` no navegador.

Controles: setas/WASD movem · Z ataca/fala · X lanterna · C poção · Enter pausa · M mudo.

- `js/engine.js`: o motor · `js/art.js` + `assets/`: arte · `js/audio.js`: sintetizador chiptune e trilha original
- `js/data/story.js`, `js/data/maps.js`: história e fases · `SPEC.md`: contrato entre as partes

Verificações:
```
node tools/validate.js          # mapas, scripts, progressão sem softlock, estimativa de tempo
node tools/art/check.js         # todos os sprites/tiles/glifos exigidos
node tools/music/analyze.js     # teoria musical e estrutura das faixas
node tools/test/playtest.js     # bot joga o jogo inteiro no Chromium até os créditos
```
Regenerar arte: `node tools/art/build.js` · Renderizar músicas em WAV: `node tools/music/render.js`
