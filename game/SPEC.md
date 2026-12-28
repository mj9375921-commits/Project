# A Chama de Lumen — contrato técnico (leia inteiro antes de começar)

Jogo de aventura top-down em pixel art (estilo Zelda de 16 bits), HTML5 Canvas puro, sem bibliotecas,
sem build: abre com duplo-clique em `game/index.html` (file://) e também servido por HTTP.
Todo texto do jogo é em **português do Brasil**. Duração alvo: **~40 minutos** para um jogador de primeira viagem.
**Exatamente 1 chefe** (Vesper, no topo do Farol). Não existem mini-chefes.

Equipes (cada uma só escreve nos SEUS arquivos):
- ARTE  → `game/assets/*.png`, `game/js/art.js`, `game/tools/art/**`
- MÚSICA → `game/js/audio.js`, `game/tools/music/**`
- HISTÓRIA/FASES → `game/js/data/story.js`, `game/js/data/maps.js`, `game/tools/validate.js`
- MOTOR (coordenador) → `game/index.html`, `game/js/engine.js`
Ninguém usa código de terceiros baixado. Tudo é escrito do zero por nós.
Ordem de carregamento no index.html (scripts clássicos, globais, sem módulos):
`art.js`, `audio.js`, `data/story.js`, `data/maps.js`, `engine.js`.

## 1. Resolução e grade
- Tela interna 320×180, escalada em inteiros, `imageSmoothingEnabled=false`.
- Tile 16×16. Mapas maiores que a tela; câmera segue a heroína.
- Posição de entidade em mapas = coordenada de TILE (x coluna, y linha, inteiros, origem 0 no canto sup. esq.).
- Sprites são desenhados com o **centro da base** no centro-inferior do tile da entidade (sprite 16×16 cobre o tile exato; sprites maiores crescem para cima e para os lados).

## 2. Legenda de tiles (caractere → nome de tile em `ART.tiles.defs`)
| char | nome | sólido | | char | nome | sólido |
|---|---|---|---|---|---|---|
| `.` | grass | não | | `o` | wood_floor | não |
| `,` | grass_flowers | não | | `O` | wood_wall | sim |
| `d` | forest_floor | não | | `q` | shelf | sim |
| `=` | path | não | | `C` | cave_floor | não |
| `s` | sand | não | | `c` | cave_wall | sim |
| `T` | tree | sim | | `P` | ruin_floor | não |
| `b` | bush | sim | | `p` | ruin_wall | sim |
| `r` | rock | sim | | `K` | tower_floor | não |
| `F` | fence | sim | | `k` | tower_wall | sim |
| `~` | water (animado) | sim | | `S` | stairs | não |
| `B` | bridge | não | | `x` | void (abismo) | sim |
| `H` | house_wall | sim | | `_` | carpet | não |
| `R` | roof | sim | | `m` | mushrooms | não |
| `W` | house_window | sim | | `g` | grave | sim |
| `D` | house_door | não | | `l` | lava_crack (brilho, só decoração, animado) | sim |
| `w` | shallow_water (animado) | não | | `u` | cliff (penhasco) | sim |
Nenhum outro caractere é permitido nos mapas.

## 3. ARTE — `game/js/art.js`
```js
window.ART = {
  tiles: { src: 'assets/tiles.png', size: 16, cols: <colunas da folha>,
           defs: { grass: [0, 1, 2],              // array = variações estáticas (motor escolhe por hash da posição)
                   water: { anim: [10, 11, 12], fps: 3 }, ... } },  // objeto anim = animado
  sprites: { hero: { src: 'assets/hero.png', w: 16, h: 16, cols: 4,
                     anims: { walk_down: { f: [0,1,2,3], fps: 8 }, ... } }, ... },
  font: { src: 'assets/font.png', cw: 6, ch: 8, cols: 16, chars: '<string com todos os glifos na ordem da folha>' },
  images: { title: 'assets/title.png', ending: 'assets/ending.png' }
};
```
Índice de frame `i` → coluna `i % cols`, linha `floor(i / cols)`. Fundo transparente (PNG RGBA).
Animações da direita (`*_right`) são espelhadas pelo motor para a esquerda: não desenhe `_left`.

Sprites e animações OBRIGATÓRIOS (nomes exatos):
- `hero` 16×16 (Lia, aprendiz de faroleira, 15 anos, capa azul-petróleo, cabelo ruivo curto, lanterna de latão na cintura):
  `idle_down idle_up idle_right walk_down walk_up walk_right` (walk = 4 frames),
  `attack_down attack_up attack_right` (3 frames, lâmina curta visível), `hurt` (1), `item_get` (1, segurando algo acima da cabeça), `fall`? não.
- `pipo` 8×8 (vagalume espírito, brilho amarelo-esverdeado): `idle` (4 frames, pulsando).
- NPCs 16×16, cada um com `idle_down` (2 frames, respiração sutil), `idle_up`, `idle_right` (1 frame cada) e `walk_down walk_up walk_right` (2–4 frames):
  `tereza` (avó, faroleira aposentada, xale vermelho, bengala), `bento` (ferreiro grande, avental de couro, barba preta),
  `mira` (pescadora de 12 anos, chapéu de palha, macacão amarelo), `juca` (eremita do bosque, manto verde-musgo, cajado com cogumelo),
  `nino` (menino de 8 anos, camisa listrada, sempre correndo), `vesper_human` (homem pálido de capa roxa e cabelo prateado, olhos dourados),
  `villager` (aldeão genérico, 2 variações de cor como dois sprites: `villager_a`, `villager_b`).
- Inimigos 16×16: `slime` (`idle` 2, `hop` 4), `bat` (`fly` 4), `crab` (`walk` 4), `scarab` (`walk` 2, `charge` 2), `wisp` (`float` 4, `shoot` 2), `shade` (cavaleiro de sombra: `walk_down walk_up walk_right` 4 cada, `idle_down` 1).
- Chefe `vesper_boss` 48×48 (Vesper transformado: corpo de sombra, coroa de cacos de vidro do farol, olhos dourados, mãos de fumaça):
  `idle` 4, `cast` 4, `hurt` 2, `teleport` 6 (some em fumaça), `shielded` 4 (com escudo de cristal escuro), `death` 8.
- Objetos 16×16: `chest` (`closed` 1, `open` 1), `block` (`idle` 1), `plate` (`up` 1, `down` 1), `brazier` (`unlit` 1, `lit` 4),
  `bramble` (`idle` 1, `burn` 4), `door` (`locked` 1), `gate` (`closed` 1), `seal` (selo solar dourado, `closed` 1, `open` 4),
  `save_crystal` (`idle` 4), `heart_container` (`idle` 2), `ember_green` / `ember_blue` / `ember_gold` (`idle` 4 cada),
  `key` (`idle` 1), `potion` (`idle` 1), `sign` (`idle` 1), `orb` (`off` 1, `on` 2), `lighthouse_lens` (32×32, `idle` 4, decoração do topo).
- Projéteis 8×8: `shadow_orb` (`idle` 2), `light_bolt` (`idle` 2).
- Efeitos: `slash_down slash_up slash_right` 16×16 3 frames cada (num sprite `slash`), `poof` 16×16 5 frames, `spark` 8×8 3 frames, `shadow_beam_warn`/`shadow_beam` (sprite `beam` 16×16 tileável vertical: anims `warn` 2, `fire` 3).
- UI 8×8 (sprite `ui`): anims de 1 frame `heart_full heart_half heart_empty key ember_green ember_blue ember_gold potion lantern sword`.
- Retratos 32×32 (sprite `portraits`): anims de 1 frame `hero pipo tereza bento mira juca nino vesper villager`.
- Imagens 320×180: `title` (o farol no penhasco à noite, mar, estrelas, vila pequena abaixo; SEM texto, o motor escreve o título) e `ending` (o farol aceso ao amanhecer, mar dourado).
- Fonte bitmap monoespaçada 6×8 (glifo dentro de 5×7, 1px de respiro), branca (#fff) sobre transparente.
  Deve conter: ASCII 32–126 e `ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç…—♥` (o motor troca qualquer glifo ausente por `?`).

Regras de estilo (vêm da pesquisa de técnicas de pixel art — obrigatórias):
1. Uma paleta única para o jogo inteiro (32–40 cores), feita de rampas com **mudança de matiz**: tons escuros puxam para azul/roxo, claros para amarelo/laranja, saturação maior no meio. Nada de rampa que só muda luminosidade.
2. Luz vem sempre de cima-esquerda.
3. Gradientes = faixas de cor chapadas com **dither só numa faixa fina onde duas cores se encontram**. Nunca dither na área inteira, nunca gradiente suave.
4. Personagens pequenos e legíveis em 1×: silhueta clara, contorno seletivo (cor clara da própria rampa do lado da luz, cor mais escura da rampa nos outros lados; nunca preto puro), sem pixels soltos, sem "pillow shading".
5. Linhas de 1px pixel-perfect (sem degrau em L nas diagonais).
6. Tiles do chão têm baixo contraste (para personagens se destacarem); sólidos têm contraste maior e sombra embaixo.
7. Nenhum ruído aleatório pixel a pixel. Textura vem de estrutura (folhas, tijolos, rachaduras).
8. Animação com easing (aceleração/desaceleração), movimentos pequenos ficam pequenos.
Gere tudo por código (Node, PNG escrito por um codificador próprio com `zlib`), e **olhe cada folha** (Read no PNG ampliado) antes de entregar.

## 4. MÚSICA — `game/js/audio.js`
Toda música é **composta por nós** (original, nada copiado de jogos existentes) e tocada por um sintetizador chiptune próprio em Web Audio
(2 pulsos com duty 12,5/25/50%, triângulo, ruído; envelopes, vibrato, arpejos, eco falso).
```js
window.AudioSys = {
  init(),                    // chamado no 1º gesto do usuário; idempotente
  playMusic(id, opts),       // opts: { fade: segundos (padrão 1) }; mesma música já tocando = não reinicia
  stopMusic(fade),           // fade em segundos
  sfx(id),
  setMusicVolume(v), setSfxVolume(v),   // 0..1
  toggleMute(), isMuted()
};
```
Faixas (ids exatos; todas em loop sem emenda audível, exceto as marcadas "uma vez"):
`title` (tema principal, melancólico e esperançoso), `village` (calorosa, pastoral), `forest` (misteriosa, leve),
`cave` (fria, ecoante, lenta), `ruins` (exótica, modo frígio/harmônica menor, percussão), `tower` (tensa, ascendente),
`boss` (épica, rápida, 2 seções que alternam; use o tema principal transformado), `sad` (cenas tristes/lembranças),
`ending` (tema principal triunfante + créditos, ≥ 2 min, uma vez), `gameover` (jingle, uma vez), `fanfare` (pegar item importante, ~3s, uma vez; a música atual volta depois sozinha).
Cada loop de exploração deve durar ≥ 60 s (o jogador fica vários minutos em cada área).
SFX (ids exatos): `sword hit hurt enemy_die pickup heart key door chest text menu_move menu_select push plate fire ember boss_roar boss_hit boss_teleport beam_warn beam explosion save error lantern bolt`.
`text` é o "blip" das letras do diálogo (curto, suave). Tudo precisa funcionar se `AudioContext` não existir (vira no-op).

## 5. HISTÓRIA E FASES — `game/js/data/story.js` e `game/js/data/maps.js`
```js
window.STORY = {
  START: { map: 'village', x: 10, y: 8, dir: 'down', script: 'intro' },
  CHARACTERS: { tereza: { name: 'Vó Tereza', portrait: 'tereza' }, hero: { name: 'Lia', portrait: 'hero' }, ... },
  ITEMS: { lantern: { name, desc, icon }, sword, potion, key, heart_container, ember_green, ember_blue, ember_gold },
  SCRIPTS: { intro: [ ...ops ], ... },
  CREDITS: [ 'linhas', ... ],
  AREA_NAMES: { village: 'Vila Orvalho', ... }   // opcional; o motor também usa map.name
};
window.MAPS = { village: { ... }, ... };
```
Mapa:
```js
{ id: 'village', name: 'Vila Orvalho', music: 'village', dark: false, dungeon: null /* ou 'forest' etc: espaço de chaves */,
  tiles: [ 'TTTT....', ... ],   // todas as linhas com o mesmo comprimento, só caracteres da legenda
  entities: [ ... ],
  enter: [ { req: ['flag'], not: ['flag2'], script: 'id' } ]   // opcional, roda o 1º que bater ao entrar no mapa
}
```
Entidades (x, y em tiles; toda entidade aceita `showIf: 'flag'` e `hideIf: 'flag'`, reavaliados após cada script):
- `{type:'npc', id, sprite, x, y, dir:'down', wander:false, talk:[{req:[], not:[], script:'id'}]}` — o 1º item de `talk` cujas condições batem é usado.
- `{type:'sign', x, y, text:'...'}`
- `{type:'chest', id, x, y, item, script?}` — `id` único no jogo inteiro; abre uma vez (persistente). `script` roda depois de dar o item.
- `{type:'item', id, x, y, item, script?}` — item no chão (coração, brasa, chave), persistente por id.
- `{type:'enemy', kind:'slime|bat|crab|scarab|wisp|shade', x, y}` — renasce quando o mapa recarrega.
- `{type:'block', x, y}` — empurrável 1 tile por vez (andar contra ele 0,3 s). Volta à posição ao recarregar o mapa (a menos que o grupo já esteja resolvido).
- `{type:'plate', x, y, group}`, `{type:'brazier', x, y, group}` (acende com a lanterna, tecla X), `{type:'orb', x, y, group}` (acende com espada ou raio de luz).
- `{type:'gate', x, y, group}` — some quando TODOS os plates/braziers/orbs do mesmo `group` no mapa estão ativos; depois disso o grupo fica resolvido para sempre (salvo). Alternativa: `{type:'gate', x, y, flag:'nome'}` abre quando a flag existe.
- `{type:'door', id, x, y}` — trancada; gasta 1 chave do `dungeon` do mapa; persistente.
- `{type:'bramble', id, x, y}` — espinheiro; queima com a lanterna SÓ depois de ter `ember_green`; persistente.
- `{type:'seal', id, x, y, flag}` — selo solar 1 tile, sólido; abre quando a flag existe (use com `ember_gold`).
- `{type:'warp', x, y, w:1, h:1, to:'mapId', tx, ty, dir}` — pisar teleporta (com fade). Toda saída precisa de um warp de volta coerente.
- `{type:'trigger', x, y, w, h, script, once:'flag'}` — roda quando a heroína entra na área; se `once` existir, o motor seta essa flag e não roda de novo.
- `{type:'save', x, y}` — cristal: tocar com Z salva e cura tudo.
- `{type:'decor', sprite, anim, x, y, solid:true}`
- `{type:'boss', x, y}` — posição inicial do Vesper (só no mapa da arena).
Itens que o motor entende: `lantern` (habilita X), `sword` (habilita ataque Z), `potion` (cura 3 corações, máx 3, usa com C),
`key`, `heart_container` (+1 coração máximo e cura), `ember_green` (lanterna queima espinheiros), `ember_blue` (X dispara raio de luz que ativa orbs à distância e fere inimigos),
`ember_gold` (raio de luz quebra o escudo do chefe; também é exigido pelo selo do Farol).
Heroína começa com 3 corações, sem espada e sem lanterna (ganha no prólogo).

Operações de script (`SCRIPTS.id = [ {op...}, ... ]`):
`{op:'say', who:'tereza'|'hero'|'pipo'|<id de npc no mapa>|null, text:'...'}` (o motor quebra linhas; máx ~150 caracteres por fala; quem fala = nome do CHARACTERS)
`{op:'choice', who, text, options:[{text:'Sim', script:'id'}, {text:'Não', script:'id2'}]}`
`{op:'move', who, path:'UUDDLLRR'}` (1 tile por letra) · `{op:'face', who, dir}` · `{op:'wait', t:0.5}` · `{op:'emote', who, e:'!'|'?'|'...'|'♥'}`
`{op:'sfx', id}` · `{op:'music', id}` (null = silêncio) · `{op:'flag', set:'x'}` / `{op:'flag', clear:'x'}`
`{op:'give', item, n:1}` (mostra a pose `item_get` + `fanfare` + texto do item para itens importantes) · `{op:'take', item, n:1}`
`{op:'fade', out:true|false, t:0.6}` · `{op:'warp', map, x, y, dir}` · `{op:'shake', t:0.5}` · `{op:'flash'}`
`{op:'camera', x, y}` (desliza a câmera até o tile) / `{op:'camera', reset:true}` · `{op:'hide', who}` / `{op:'show', who}`
`{op:'if', flag:'x', then:[...], else:[...]}` · `{op:'heal'}` · `{op:'save'}` · `{op:'banner', text, sub}` (título grande na tela)
`{op:'boss_start'}` · `{op:'credits'}` (rola STORY.CREDITS sobre a imagem `ending` com a música `ending`, depois volta ao título)
Ao derrotar o chefe o motor roda `SCRIPTS.boss_defeated`. Ao morrer, tela de Game Over e volta ao último save.

Controles (motor): setas/WASD mover · Z/J/Espaço = atacar / falar / confirmar · X/K = lanterna · C/L = poção · Enter = pausa/mapa/inventário · M = mudo. Celular: botões na tela.
Velocidade da heroína: 5 tiles/s. Usem isso para calcular o tempo de jogo.
