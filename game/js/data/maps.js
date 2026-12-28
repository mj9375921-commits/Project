// =====================================================================================
// A Chama de Lumen — MAPAS (tiles + entidades). Contrato: game/SPEC.md, seções 2 e 5.
// Verificação obrigatória depois de qualquer mudança:  node game/tools/validate.js
//
// ESTIMATIVA DE TEMPO (jogador de primeira viagem; heroína a 5 tiles/s; ~3 s por fala).
// Calculada por validate.js a partir da partida simulada: caminho ótimo x2,2 (exploração e
// idas e voltas), falas e textos de itens lidos, combates por tipo de inimigo (+30% de
// renascimento ao recarregar mapas), puzzles por grupo (placas: 30 s + 4 s por empurrão).
//
//   Área                     Mapas (tamanho)                               Tempo
//   Prólogo — Vila Orvalho   tereza_house 14x10, village 44x34,            ~ 7 min
//                            bento_forge 12x9 (+ voltas à vila entre capítulos: verdade da Vó, barco)
//   Bosque dos Sussurros     forest 48x44, forest_shrine 22x16             ~ 8 min
//   Gruta do Eco             cave_1 40x32, cave_2 36x28 (escuras)          ~ 8,5 min
//   Ruínas de Solara         ruins_outer 44x36, ruins_temple 40x32         ~ 10 min
//   Farol Antigo             lighthouse_1 24x16, lighthouse_2 24x16        ~ 4,5 min
//   Chefe (Vesper)           lighthouse_top 20x12                          ~ 4,5 min
//   TOTAL                                                                  ~ 43 min
//
// Caminho obrigatório (resumo): casa da Vó (lanterna, Pipo) → baú do cemitério (martelo) →
// Bento (espada, abre a porteira) → Bosque: 3 braseiros 'tres_fogos' + chave do Juca + porta →
// Santuário: emboscada + placas 'altar' → Brasa Verde → espinheiro da praia → Gruta: chave do
// baú, porta, placas 'eco', chave, porta, escada; Lago Fundo: placas 'lago', chave, porta →
// Brasa Azul (atalho: orb 'saida' com o raio) → Vó Tereza conta a verdade → barco da Mira →
// Ruínas: orbs+braseiros 'portal' → Templo: orbs 'ponte' (chave), porta, chave do pátio,
// orbs+braseiros 'altar', porta → Brasa Dourada → barco de volta → selo solar abre → Farol:
// 'escada' (braseiros+orb no poço), placas 'luz' (chave), porta, orb 'topo' → arena.
// Opcionais: 3 Corações de Âmbar (bosque 'pedra', gruta R5, templo 'sol') e poções em baús.
//
// Coordenadas em tiles (x coluna, y linha). Linhas comentadas com o número da linha.
// =====================================================================================

window.MAPS = {
  tereza_house: {
    name: "Casa da Vó Tereza",
    music: "village",
    dark: false,
    dungeon: null,
    // 14 colunas x 10 linhas
    tiles: [
      'OOOOOOOOOOOOOO', // 0
      'OqqqooooooqqqO', // 1
      'OooooooooooooO', // 2
      'Oo___ooooooooO', // 3
      'Oo___ooooooooO', // 4
      'Oo___oo____ooO', // 5
      'Ooooooo____ooO', // 6
      'Ooooooo____ooO', // 7
      'OqoooooooooooO', // 8
      'OOOOOOoOOOOOOO', // 9
    ],
    entities: [
      { type: "warp", x: 6, y: 9, dir: "down", to: "village", tx: 29, ty: 8 },
      { type: "npc", id: "tereza", sprite: "tereza", x: 8, y: 3, dir: "left", wander: false, talk: [
        { req: ["got_gold"], script: "tereza_gold" },
        { req: ["truth_told"], script: "tereza_after_truth" },
        { req: ["got_blue"], script: "truth" },
        { req: ["got_green"], script: "tereza_green" },
        { req: ["has_sword"], script: "tereza_sword" },
        { script: "tereza_idle" } ] },
      { type: "sign", x: 11, y: 2, text: "Um retrato antigo: Tereza jovem no alto do farol, com dois aprendizes. Um menino sério de cabelo prateado e uma menina rindo." },
      { type: "sign", x: 5, y: 1, text: "Um bilhete na parede: \"Lia, o mingau tá no fogão. Não esquece o casaco. Te amo. — Vó\"" },
      { type: "save", x: 12, y: 7 },
    ],
  },
  village: {
    name: "Vila Orvalho",
    music: "village",
    dark: false,
    dungeon: null,
    // 44 colunas x 34 linhas
    tiles: [
      'TTTTTTTTTTTTTTTTTTTT==TTTTTTTTTTTuuuuuuuuuuu', // 0
      'TTTTTTTTTTTTTTTTTTTT==TTTTTTTTTTT.........uu', // 1
      'TTTTTTTTTTTTTTTTTTTT==TTTTTTTTTTT....kkk..uu', // 2
      'TTTTTTTTTTTTTTTTTTTT==TTTTTTTTTTT.,.kkkkk.uu', // 3
      'TTTTTTTTTTTTTTTTTTTT==TTTTTTTTTTT...kkkkk.uu', // 4
      'TTTTT...............==.....RRRRR....kkkkk.uu', // 5
      'TTTT..b...,...T.,...==..,..RRRRR....kkKkk.uu', // 6
      'TTTT.............,..==...,bHWDWHb..,..=...uu', // 7
      'TT......RRRRRRR.....==.......=........=...uu', // 8
      'T....,..RRRRRRR.....===================.,.uu', // 9
      'T.....,bHWHDHWHr....==....................uu', // 10
      'TT.........=........==...b................uu', // 11
      'TTT..b.....================.,..T...T...,..uu', // 12
      'TT..............=====~~====......,........uu', // 13
      'T.FFFFFFFF..T...=====~~====.............b.uu', // 14
      'T.F......FT...,.===========.........,.T...uu', // 15
      'T.F,.....F......===========......T........uu', // 16
      'T.F.g.g.gF..RRRRR....==....RRRRR..........uu', // 17
      'T.F......F..RRRRR....==,...RRRRR..uuuuuuuuuu', // 18
      'T.F.g.g.gF.bHWHWHb...==...bHWHWHb.uuuuuuuuuu', // 19
      'T.F....,.F...........==.,.........uuuuuuuuuu', // 20
      'T.F......F........b,.==...........uuuuuuuuuu', // 21
      'T.FFF..FFF...,.......==..,....,...uuuuuuuuuu', // 22
      'T....==================...T....b..uuuuuuuuuu', // 23
      'T....................==...........uuuuCuuuuu', // 24
      'rsssssssssssssssssssssssssssssssssssssssss~~', // 25
      'rssssrssssssssssssssssssssssssrsssssssssss~~', // 26
      'rssssssssssssssssssssssssssssssrssssssssss~~', // 27
      '~wwwwwwwwwwwwwwwwwwwwBBwwwwwwwwwwwwwwwwwww~~', // 28
      '~~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~', // 29
      '~~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~', // 30
      '~~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~', // 31
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 32
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 33
    ],
    enter: [
      { script: "village_after_cave", req: ["got_blue"], not: ["cave_return_seen"] },
      { script: "village_after_forest", req: ["got_green"], not: ["green_return_seen"] },
    ],
    entities: [
      // portas e saídas
      { type: "warp", x: 29, y: 7, dir: "up", to: "tereza_house", tx: 6, ty: 8 },
      { type: "warp", x: 11, y: 10, dir: "up", to: "bento_forge", tx: 5, ty: 7 },
      { type: "warp", x: 20, y: 0, w: 2, h: 1, dir: "up", to: "forest", tx: 23, ty: 42 },
      { type: "warp", x: 38, y: 6, dir: "up", to: "lighthouse_1", tx: 11, ty: 14 },
      { type: "warp", x: 38, y: 24, dir: "up", to: "cave_1", tx: 20, ty: 30 },
      // porteira do bosque: abre quando Lia tem a espada
      { type: "gate", x: 20, y: 4, flag: "has_sword" },
      { type: "gate", x: 21, y: 4, flag: "has_sword" },
      { type: "seal", id: "sun_seal", x: 38, y: 7, flag: "got_gold" },
      { type: "bramble", id: "cave_bramble", x: 38, y: 25 },
      { type: "chest", id: "hammer_chest", item: "potion", x: 3, y: 15, script: "found_hammer" },
      { type: "save", x: 17, y: 11 },
      { type: "sign", x: 24, y: 11, text: "VILA ORVALHO — \"Aqui o farol nunca dorme.\" (Alguém riscou o \"nunca\" e escreveu \"quase nunca\".)" },
      { type: "sign", x: 19, y: 6, text: "Trilha do Bosque dos Sussurros. Ao norte. Proibido entrar desarmado. Assinado: Seu Zé." },
      { type: "sign", x: 13, y: 11, text: "FORJA DO BENTO. Conserta-se de tudo: panela, enxada, âncora. Coração partido, só com conversa." },
      { type: "sign", x: 36, y: 8, text: "FAROL ANTIGO. Aceso há cem anos (com uma única noite de exceção, da qual ninguém gosta de falar)." },
      { type: "sign", x: 4, y: 23, text: "Cemitério da Vila. Silêncio, por favor. Os moradores daqui são ótimos ouvintes." },
      { type: "sign", x: 35, y: 26, text: "GRUTA DO ECO. Cuidado: caranguejos mal-humorados. Grite \"olá\" lá dentro, se tiver coragem." },
      { type: "npc", id: "nino", sprite: "nino", x: 18, y: 15, dir: "right", wander: false, talk: [
        { req: ["got_gold"], script: "nino_gold" },
        { req: ["truth_told"], script: "nino_truth" },
        { req: ["got_green"], script: "nino_green" },
        { req: ["has_sword"], script: "nino_sword" },
        { req: ["hammer_found"], script: "nino_found" },
        { req: ["hammer_quest"], script: "nino_hint" },
        { script: "nino_intro" } ] },
      { type: "npc", id: "cida", sprite: "villager_a", x: 14, y: 20, dir: "down", wander: false, talk: [
        { req: ["got_gold"], script: "cida_gold" },
        { req: ["got_blue"], script: "cida_blue" },
        { req: ["has_sword"], script: "cida_sword" },
        { req: ["hammer_quest"], script: "cida_hint" },
        { script: "cida_intro" } ] },
      { type: "npc", id: "ze", sprite: "villager_b", x: 22, y: 5, dir: "left", wander: false, talk: [
        { req: ["got_gold"], script: "ze_gold" },
        { req: ["got_green"], script: "ze_green" },
        { req: ["has_sword"], script: "ze_open" },
        { req: ["hammer_quest"], script: "ze_hint" },
        { script: "ze_intro" } ] },
      { type: "npc", id: "ivo", sprite: "villager_b", x: 12, y: 26, dir: "down", wander: false, talk: [
        { req: ["got_gold"], script: "ivo_gold" },
        { req: ["truth_told"], script: "ivo_truth" },
        { req: ["got_green"], script: "ivo_green" },
        { req: ["hammer_quest"], not: ["hammer_found"], script: "ivo_hint" },
        { script: "ivo_intro" } ] },
      { type: "npc", id: "rosa", sprite: "villager_a", x: 33, y: 10, dir: "up", wander: false, talk: [
        { req: ["got_gold"], script: "rosa_gold" },
        { req: ["got_blue"], script: "rosa_blue" },
        { req: ["got_green"], script: "rosa_green" },
        { script: "rosa_intro" } ] },
      { type: "npc", id: "mira", sprite: "mira", x: 22, y: 31, dir: "left", wander: false, talk: [
        { req: ["truth_told"], script: "mira_boat" },
        { req: ["got_blue"], script: "mira_blue" },
        { req: ["got_green"], script: "mira_green" },
        { req: ["has_sword"], script: "mira_sword" },
        { script: "mira_intro" } ] },
    ],
  },
  bento_forge: {
    name: "Forja do Bento",
    music: "village",
    dark: false,
    dungeon: null,
    // 12 colunas x 9 linhas
    tiles: [
      'OOOOOOOOOOOO', // 0
      'OqqqooollllO', // 1
      'OooooooooooO', // 2
      'OooooooooooO', // 3
      'OooooooooroO', // 4
      'OooooooooooO', // 5
      'OqooooooooqO', // 6
      'OooooooooooO', // 7
      'OOOOOoOOOOOO', // 8
    ],
    entities: [
      { type: "warp", x: 5, y: 8, dir: "down", to: "village", tx: 11, ty: 11 },
      { type: "npc", id: "bento", sprite: "bento", x: 7, y: 4, dir: "down", wander: false, talk: [
        { req: ["got_gold"], script: "bento_gold" },
        { req: ["got_green"], script: "bento_green" },
        { req: ["has_sword"], script: "bento_idle" },
        { req: ["hammer_found"], script: "bento_sword" },
        { req: ["hammer_quest"], script: "bento_wait" },
        { script: "bento_intro" } ] },
      { type: "sign", x: 4, y: 2, text: "Uma espada pela metade descansa na bancada, coberta com um pano bordado: \"Lia — 15 anos\"." },
    ],
  },
  forest: {
    name: "Bosque dos Sussurros",
    music: "forest",
    dark: false,
    dungeon: "forest",
    // 48 colunas x 44 linhas
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTTTTdTTTTTTTTTTTTTTTTTTTTTTT', // 0
      'TTTTTTTTTTTTTTTTTTTTTTTTdTTTTTTTTTTTTTTTTTTTTTTT', // 1
      'TTTTTTTTTTTTTTTTTTTTTTTTdTTTTTTTTTTTTTTdddddTTTT', // 2
      'TTTTTTTTTTTTTTTTTTTTTTTTdTTTTTTTTTTTTTbddddddTTT', // 3
      'TTTTTTTTTTTTTTTTTTTTTTTTddTTTTTTTTTTTTddddddmTTT', // 4
      'TTTTTTTTTTTTTTTTTTTTTTTTddTTTTTTTTTTTTdddddddTTT', // 5
      'TTTTTTTTTTTTTTTTTTTdddddddddddTTTTTTTTTdddddTTTT', // 6
      'TTTTTTTTTTTTTTTTddddbddddddddb~~~~~TTTTTddTTTTTT', // 7
      'TTTTTTTTTTTTTTddddddddddddddd~~~~~~~TTTTddTTTTTT', // 8
      'TTTTTTTTTTTTTddmdddddddddddd~~~ddd~~~TTTddTTTTTT', // 9
      'TTTTTTTTTTTTdddddddddddddddd~~~ddd~~~TTTddTTTTTT', // 10
      'TTTTTTTTTTTTdddddddddddddddd~~~ddd~~~TTTddTTTTTT', // 11
      'TTTTTTTTTTTTddbdddddddddddddd~~~B~~~dTTTddTTTTTT', // 12
      'TTTTTTTTTTTTTdddmddddddddddddd~~B~~dTTTTddTTTTTT', // 13
      'TTTRRRRRTTTTTTdddddddddddddddddddddTbTTTddTTTTTT', // 14
      'TTTRRRRRTTTTTTTTdddddddddddddddddTmTTTTTddTTTTTT', // 15
      'TTTHWHWHTTTTTTTTTTTdddddddddddTTTTTTTTTTddTTTTTT', // 16
      'TTmTdddddmTTTTTTTTTTTTddTTTTTTTTTTTTTTTTddTTTTTT', // 17
      'TTmdddddddTTTTTTTTTTTTddTTTTTTTTTTTTTTTTddTTTTTT', // 18
      'TTddddddddmTTTTTTTTTTTddTTTTTTTTTTTTTTTTddTTTTTT', // 19
      'TTdddddddddTTTTTTTTdddddddTTTTTTTTTTTTTTddTTTTTT', // 20
      'TTdddddddddTTTTTTddbddddddmdTTTTTTTTTTTTddTTTTTT', // 21
      'TTTmdddddddTTTTTdddddddddddddTTTTTTTTTTTddTTTTTT', // 22
      'TTTTmddddddTTTTdddddddddddddddTTTTTTTTTTddTTTTTT', // 23
      'TTTTTTTTTdddddddddddddddddddddddddddddddddTTTTTT', // 24
      'TTTTTTTTTdddddddddddddddddddddddddddddddddTTTTTT', // 25
      'TTTTTTTTTTTTTTTTddmdddddddddmTTTTTTTTTTTddTTTTTT', // 26
      'TTTTTTTTTTTTTTTTTdddddddddddTTTTTTTTTTTTddTTTTTT', // 27
      'TTTTTTTTTTTTTTTTddTddddddbTTTTTTTTrdddddddddddrT', // 28
      'TTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTdddddddddddddT', // 29
      'TTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTddrdddddrddddT', // 30
      'TTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTdddddddddddddT', // 31
      'TTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTdddddddddddddT', // 32
      'TTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTdddddrdddddmdT', // 33
      'TTTTTTTTTTTTTTTTdddddddddTTTTTTTTTdddddddddddddT', // 34
      'TTTTTTTTTTTTTTTTdddddddddTTTTTTTTTdddddddddddddT', // 35
      'TTTTTTTTTTTTTTTTTTTTTTTddTTTTTTTTTrdddddddddddrT', // 36
      'TTTTTTTTTTTTTTTTTTTTTTdddddTTTTTTTTTTTTTdTTTTTTT', // 37
      'TTTTTTTTTTTTTTTTTTTTdddddddmdTTTTTTTTTTdddTTTTTT', // 38
      'TTTTTTTTTTTTTTTTTTTTdddddddddTTTTTTTTTTdddTTTTTT', // 39
      'TTTTTTTTTTTTTTTTTTTTdmdddddddTTTTTTTTTTdddTTTTTT', // 40
      'TTTTTTTTTTTTTTTTTTTTTTdddddTTTTTTTTTTTTTTTTTTTTT', // 41
      'TTTTTTTTTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTTTTTTTT', // 42
      'TTTTTTTTTTTTTTTTTTTTTTTddTTTTTTTTTTTTTTTTTTTTTTT', // 43
    ],
    enter: [
      { script: "forest_enter", not: ["forest_seen"] },
    ],
    entities: [
      // saídas
      { type: "warp", x: 23, y: 43, w: 2, h: 1, dir: "down", to: "village", tx: 20, ty: 1 },
      { type: "warp", x: 24, y: 0, dir: "up", to: "forest_shrine", tx: 11, ty: 14 },
      { type: "save", x: 27, y: 40 },
      { type: "sign", x: 20, y: 39, text: "BOSQUE DOS SUSSURROS. As árvores cochicham. Não responda: elas adoram uma fofoca." },
      // trilha e clareira central
      { type: "enemy", kind: "bat", x: 19, y: 34 },
      { type: "enemy", kind: "slime", x: 19, y: 23 },
      { type: "enemy", kind: "slime", x: 25, y: 22 },
      { type: "enemy", kind: "slime", x: 23, y: 26 },
      { type: "sign", x: 29, y: 23, text: "Leste: Pedras Velhas. Oeste: Cabana do Juca. Norte: Clareira dos Três Fogos." },
      { type: "npc", id: "juca", sprite: "juca", x: 8, y: 19, dir: "down", wander: false, talk: [
        { req: ["got_green"], script: "juca_after" },
        { req: ["juca_key"], script: "juca_idle" },
        { script: "juca_riddle" } ] },
      { type: "enemy", kind: "slime", x: 11, y: 25 },
      // Clareira dos Três Fogos
      { type: "brazier", x: 13, y: 11, group: "tres_fogos" },
      { type: "brazier", x: 32, y: 9, group: "tres_fogos" },
      { type: "brazier", x: 41, y: 3, group: "tres_fogos" },
      { type: "gate", x: 24, y: 5, group: "tres_fogos" },
      { type: "gate", x: 25, y: 5, group: "tres_fogos" },
      { type: "sign", x: 23, y: 6, text: "Na pedra, letras de musgo: \"Três fogos acordam a pedra que dorme. Um no oeste, um na água, um onde o caminho dá a volta.\"" },
      { type: "door", id: "forest_door", x: 24, y: 3 },
      { type: "enemy", kind: "slime", x: 20, y: 13 },
      { type: "enemy", kind: "slime", x: 28, y: 14 },
      { type: "enemy", kind: "bat", x: 17, y: 9 },
      // trilha leste e clareira escondida
      { type: "enemy", kind: "bat", x: 40, y: 15 },
      { type: "enemy", kind: "slime", x: 42, y: 5 },
      { type: "chest", id: "forest_potion", item: "potion", x: 44, y: 3 },
      // Pedras Velhas: duas pedras, duas placas
      { type: "block", x: 37, y: 31, group: "pedra" },
      { type: "plate", x: 37, y: 34, group: "pedra" },
      { type: "block", x: 44, y: 32, group: "pedra" },
      { type: "plate", x: 41, y: 32, group: "pedra" },
      { type: "gate", x: 40, y: 37, group: "pedra" },
      { type: "chest", id: "forest_heart", item: "heart_container", x: 40, y: 39 },
      { type: "sign", x: 35, y: 29, text: "Pedras que rolam não criam musgo. Pedras paradas em cima de placas abrem portões. (Ditado do Juca.)" },
      { type: "enemy", kind: "slime", x: 36, y: 35 },
      { type: "enemy", kind: "slime", x: 45, y: 29 },
      { type: "enemy", kind: "bat", x: 43, y: 35 },
    ],
  },
  forest_shrine: {
    name: "Santuário Verde",
    music: "forest",
    dark: false,
    dungeon: "forest",
    // 22 colunas x 16 linhas
    tiles: [
      'TTTTTTTTTTTTTTTTTTTTTT', // 0
      'TTTppppppppppppppppTTT', // 1
      'TTTpPPPPPPPPPPPPPPpTTT', // 2
      'TTTpPPPPPPPPPPPPPPpTTT', // 3
      'TTTpPPPPPPPPPPPPPPpTTT', // 4
      'TTTppppppppPpppppppTTT', // 5
      'TTbddddddddddddddddbTT', // 6
      'TTddddddddddddddddddTT', // 7
      'TTddddddddddddddddddTT', // 8
      'TTddddddddddddddddddTT', // 9
      'TTdddddddrdddrddddddTT', // 10
      'TTddddddddddddddddddTT', // 11
      'TTdmddddddddddddddmdTT', // 12
      'TTbddddddddddddddddbTT', // 13
      'TTTTTTTTTTdddTTTTTTTTT', // 14
      'TTTTTTTTTTTdTTTTTTTTTT', // 15
    ],
    entities: [
      { type: "warp", x: 11, y: 15, dir: "down", to: "forest", tx: 24, ty: 1 },
      { type: "trigger", x: 2, y: 12, w: 18, h: 2, once: "forest_ambush", script: "shrine_ambush" },
      { type: "block", x: 6, y: 11, group: "altar" },
      { type: "plate", x: 6, y: 8, group: "altar" },
      { type: "block", x: 15, y: 11, group: "altar" },
      { type: "plate", x: 16, y: 8, group: "altar" },
      { type: "gate", x: 11, y: 5, group: "altar" },
      { type: "decor", sprite: "brazier", anim: "lit", x: 5, y: 2, solid: true },
      { type: "decor", sprite: "brazier", anim: "lit", x: 16, y: 2, solid: true },
      { type: "item", id: "ember_green_item", item: "ember_green", x: 11, y: 3, script: "got_green_scene" },
      { type: "enemy", kind: "slime", x: 4, y: 7, showIf: "forest_ambush", hideIf: "got_green" },
      { type: "enemy", kind: "slime", x: 17, y: 7, showIf: "forest_ambush", hideIf: "got_green" },
      { type: "enemy", kind: "slime", x: 11, y: 8, showIf: "forest_ambush", hideIf: "got_green" },
      { type: "enemy", kind: "bat", x: 8, y: 7, showIf: "forest_ambush", hideIf: "got_green" },
      { type: "enemy", kind: "bat", x: 14, y: 9, showIf: "forest_ambush", hideIf: "got_green" },
    ],
  },
  cave_1: {
    name: "Gruta do Eco",
    music: "cave",
    dark: true,
    dungeon: "cave",
    // 40 colunas x 32 linhas
    tiles: [
      'cccccccccccccccccccccccccccccccccccccccc', // 0
      'cccccccccccccccccccccccccccccccccccccccc', // 1
      'cccccccccccccccccccccccccccccccccccccccc', // 2
      'ccccccccccccrCCCCCCCCCCCCCCCrcCCCCCCCCcc', // 3
      'ccccccccccccCCCCCCCCCCCCCCCCCcCCCCCCCCcc', // 4
      'ccccccccccccCCCCCCCCCCCCCCCCCcCCCCCCCCcc', // 5
      'ccccccccccccCCCCCCCCCCCCCCCCCCCCCCCCCCcc', // 6
      'ccccccccccccCCCCCCCCrCCCCCCCCcCCCCCCCCcc', // 7
      'ccccccccccccCCCCCCCCCCCCCCCCCcCCCCCwwwcc', // 8
      'ccccccccccccCwwCCCCCCCCCCCCCCcCCCCCwwwcc', // 9
      'ccCCCCCCccccrwwCCCCCCCCCCCCCCcccccCccccc', // 10
      'ccCCCCCCccccccccccccCcccccccccccccCccccc', // 11
      'ccCCCCCCccrCCCCCCCCCCCCCCCCCCCccccCccccc', // 12
      'ccCCCCCCccCCCCCCCCCCCCCCCCCCCCcCCCCCCrcc', // 13
      'ccCCCCCCCCCCCCCCCCCCCCCCrCCCCCcCCCCCCCcc', // 14
      'ccCCCCCCCCCCCCCCrCCCCCCCCCCCCCcCCCCCCCcc', // 15
      'ccCCC~~~ccCCCCCCCCCCCCCCCCwwwCcCCCCCCCcc', // 16
      'ccCCC~~~ccCCCCCCCCCCCCCCCCwwwrcCCCCCCCcc', // 17
      'ccCCCCCCccccccccccccCCcccccccccCCCCCCCcc', // 18
      'ccrCCCCCccccccccccccCCcccccccccwwCSCCCcc', // 19
      'ccccccccccccccccccccCCcccccccccwwCCCCCcc', // 20
      'ccccccccccccccccccccCCcccccccccccccccccc', // 21
      'ccccccccccccccccccccCCcccccccccccccccccc', // 22
      'ccccccccccccccccccccCCcccccccccccccccccc', // 23
      'cccccccccccccccrCCCCCCCCCrcccccccccccccc', // 24
      'cccccccccccccccCCCCCCCCCCCcccccccccccccc', // 25
      'cccccccccccccccCCCCCCCCCCCcccccccccccccc', // 26
      'cccccccccccccccCCCCCCCCCCCCCCScccccccccc', // 27
      'cccccccccccccccCCCCCCCCCCCcccccccccccccc', // 28
      'cccccccccccccccwwCCCCCCCCCcccccccccccccc', // 29
      'cccccccccccccccwwCCCCCCCCCcccccccccccccc', // 30
      'ccccccccccccccccccccCccccccccccccccccccc', // 31
    ],
    enter: [
      { script: "cave_enter", not: ["cave_seen"] },
    ],
    entities: [
      // saídas
      { type: "warp", x: 20, y: 31, dir: "down", to: "village", tx: 38, ty: 26 },
      { type: "warp", x: 34, y: 19, dir: "down", to: "cave_2", tx: 2, ty: 3 },
      { type: "warp", x: 29, y: 27, dir: "right", to: "cave_2", tx: 9, ty: 4 },
      // atalho: abre depois da brasa azul
      { type: "gate", x: 26, y: 27, flag: "got_blue" },
      { type: "save", x: 17, y: 25 },
      { type: "sign", x: 24, y: 25, text: "Rabiscado na pedra: \"OLÁ!\" Logo abaixo, com outra letra: \"olá... olá... lá...\" E mais abaixo: \"para de me imitar\"." },
      // R1
      { type: "enemy", kind: "crab", x: 18, y: 27 },
      { type: "enemy", kind: "crab", x: 23, y: 29 },
      // R2
      { type: "enemy", kind: "crab", x: 13, y: 14 },
      { type: "enemy", kind: "crab", x: 27, y: 13 },
      { type: "enemy", kind: "bat", x: 20, y: 13 },
      // R3
      { type: "chest", id: "cave_key1", item: "key", x: 3, y: 11 },
      { type: "enemy", kind: "bat", x: 4, y: 14 },
      { type: "enemy", kind: "bat", x: 6, y: 12 },
      { type: "enemy", kind: "crab", x: 3, y: 18 },
      { type: "door", id: "cave_door1", x: 20, y: 11 },
      // R4: duas pedras, duas placas
      { type: "block", x: 16, y: 5, group: "eco" },
      { type: "plate", x: 16, y: 8, group: "eco" },
      { type: "block", x: 24, y: 5, group: "eco" },
      { type: "plate", x: 26, y: 5, group: "eco" },
      { type: "gate", x: 29, y: 6, group: "eco" },
      { type: "sign", x: 18, y: 3, text: "\"O eco devolve tudo o que você diz. A pedra devolve tudo o que você empurra. A gruta é justa.\"" },
      { type: "enemy", kind: "bat", x: 22, y: 9 },
      { type: "enemy", kind: "crab", x: 14, y: 4 },
      // R5
      { type: "chest", id: "cave_heart", item: "heart_container", x: 36, y: 4 },
      { type: "item", id: "cave_key2", item: "key", x: 32, y: 8 },
      { type: "enemy", kind: "crab", x: 33, y: 5 },
      { type: "door", id: "cave_door2", x: 34, y: 11 },
      // R6
      { type: "enemy", kind: "bat", x: 32, y: 15 },
      { type: "enemy", kind: "bat", x: 36, y: 17 },
      { type: "enemy", kind: "crab", x: 35, y: 14 },
    ],
  },
  cave_2: {
    name: "Gruta do Eco — Lago Fundo",
    music: "cave",
    dark: true,
    dungeon: "cave",
    // 36 colunas x 28 linhas
    tiles: [
      'cccccccccccccccccccccccccccccccccccc', // 0
      'cCSCCCrccccccccccccccccccccrCCCCCCrc', // 1
      'cCCCCCCccccccccccccccccccccCCCCCCCCc', // 2
      'cCCCCCCccccccccccccccccccccCCCCCCCCc', // 3
      'cCCCCCCcSCCCCCCCCCCCCCCCCCCCCCCCCCCc', // 4
      'cCCCCCCcccccCCCCCCCCCCCCCCCCCCCCCCCc', // 5
      'ccCCCccccccc~~~~~~~~~~~~~~~~CCCCCCCc', // 6
      'ccCCCccccccc~~~~~~~~~~~~~~~~cccCcccc', // 7
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 8
      'ccCCCccccc~~~~~~~~~~~~rr~~~~ccCCCccc', // 9
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 10
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 11
      'ccCCrccccc~~~~~~~~C~~~~~~~~~ccrCCccc', // 12
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 13
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 14
      'ccCCCccccc~~~~rr~~~~~~~~~~~~ccCCCccc', // 15
      'ccwwCccccc~~~~rr~~~~~~~~~~~~ccCwwccc', // 16
      'ccCCCccccc~~~~~~~~~~~r~~~~~~ccCCCccc', // 17
      'ccCCCccccc~~~~~~~~~~~~~~~~~~ccCCCccc', // 18
      'ccCCCccccc~~~~~~~~~~~~~~~~ccccCCCccc', // 19
      'ccCCCccccc~~~~~~~~~~~~~~~~ccccCCCccc', // 20
      'ccCCCcccccccccccccccccccccccccCCCccc', // 21
      'ccrCCCCCCCCCCCCCCCCCrcCCCCCCCCCCCccc', // 22
      'ccCCCCCCCCCCCCCCCCCCCcCCCCCCCCCCCccc', // 23
      'ccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCccc', // 24
      'ccCCCCCCCCCCCCCCCCCCCcCCCCCCCCCCCccc', // 25
      'ccCCCwwwCCCCCCCCCCCCrcCCCCCCCCCCCccc', // 26
      'cccccccccccccccccccccccccccccccccccc', // 27
    ],
    entities: [
      // saídas
      { type: "warp", x: 2, y: 1, dir: "up", to: "cave_1", tx: 34, ty: 18 },
      { type: "warp", x: 8, y: 4, dir: "left", to: "cave_1", tx: 28, ty: 27 },
      // descida
      { type: "enemy", kind: "bat", x: 5, y: 3 },
      { type: "sign", x: 5, y: 5, text: "Gravado na rocha: \"A. + V. — irmãos para sempre\". Ao lado, um sol desenhado por mão de criança." },
      { type: "enemy", kind: "crab", x: 3, y: 10 },
      { type: "enemy", kind: "bat", x: 3, y: 14 },
      { type: "enemy", kind: "crab", x: 3, y: 19 },
      // duas placas, uma pedra: a heroína segura a outra
      { type: "plate", x: 10, y: 23, group: "lago" },
      { type: "plate", x: 16, y: 23, group: "lago" },
      { type: "block", x: 13, y: 25, group: "lago" },
      { type: "gate", x: 21, y: 24, group: "lago" },
      { type: "sign", x: 8, y: 22, text: "\"Duas placas, uma pedra. Quem fica em cima da outra? Dica: você tem pés.\"" },
      { type: "enemy", kind: "crab", x: 6, y: 24 },
      { type: "enemy", kind: "bat", x: 18, y: 25 },
      { type: "chest", id: "cave_key3", item: "key", x: 32, y: 25 },
      { type: "enemy", kind: "crab", x: 26, y: 24 },
      { type: "enemy", kind: "crab", x: 31, y: 14 },
      { type: "enemy", kind: "bat", x: 31, y: 19 },
      { type: "door", id: "cave_door3", x: 31, y: 7 },
      { type: "item", id: "ember_blue_item", item: "ember_blue", x: 31, y: 2, script: "got_blue_scene" },
      { type: "decor", sprite: "brazier", anim: "lit", x: 28, y: 2, solid: true },
      { type: "decor", sprite: "brazier", anim: "lit", x: 33, y: 2, solid: true },
      // orb na ilha: só o raio de luz alcança
      { type: "orb", x: 18, y: 12, group: "saida" },
      { type: "gate", x: 11, y: 4, group: "saida" },
      { type: "enemy", kind: "bat", x: 22, y: 5, showIf: "got_blue" },
      { type: "enemy", kind: "bat", x: 15, y: 4, showIf: "got_blue" },
    ],
  },
  ruins_outer: {
    name: "Ruínas de Solara",
    music: "ruins",
    dark: false,
    dungeon: "ruins",
    // 44 colunas x 36 linhas
    tiles: [
      'uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu', // 0
      'usssssssssppppppppppppppppppppppppsssssssssu', // 1
      'usssssssssppppppppppppppppppppppppsssssssssu', // 2
      'usssssssssppppppppppppppppppppppppsssssssssu', // 3
      'ussssssssspppppppppppPppppppppppppsssssssssu', // 4
      'ussssssssspppppppppppPppppppppppppsssssssssu', // 5
      'ussssssspPPPPPPPPPPPPPPPPPPPPPPPPPPpsssssssu', // 6
      'usssssssp~~~~~~PPPPPPPPPPPPPP~~~~~~psssssssu', // 7
      'usssssssp~~~~~~PPPPPPPPPPPPPP~~~~~~psssssssu', // 8
      'usssssssp~~P~~~PPPPPPPPPPPPPP~~~P~~psssssssu', // 9
      'usssssssp~~~~~~PPPPPPPPPPPPPP~~~~~~psssssssu', // 10
      'usssssssp~~~~~~PPPPPPPPPPPPPP~~~~~~psssssssu', // 11
      'ussssssspPPPPPPPPPPPPPPPPPPPPPPPPPPpssssrssu', // 12
      'usssssssppppppppppppPPPPppppppppppppsssssssu', // 13
      'usssrssssssssssssssssPPssssssssssssssssssssu', // 14
      'usppppppppsssssssssssPPssssssssssssssssssssu', // 15
      'uspPPPPPPpssssssspsssPPssspsssssssssppppppsu', // 16
      'uspPPPPPPpsssssssssssPPssssssssssssspPPPPpsu', // 17
      'uspPPPPPPPsspssssssssPPssssssssssssspPPPPpsu', // 18
      'uspPPPPPPpsssssssssssPPsssssssspssssPPPPPpsu', // 19
      'uspPPPPPPpsssssssssssPPssssssssssssspPPPPpsu', // 20
      'usppppppppsssssssssssPPsrssssssssssspPPPPpsu', // 21
      'ussssssssssssssssssrsPPsssssssssssssppppppsu', // 22
      'ussssspssssssssssssssPPsssssssssssssspsssssu', // 23
      'ussssssssssssssssssssPPssssssssssssssssssssu', // 24
      'usssssssssssssspsssssPPssssssssssssssssssssu', // 25
      'ussssssssssssssssssssPPssssspssssssssssssssu', // 26
      'ussssssssssssssssssssPPssssssssssssssssssssu', // 27
      'ussssssssssssssssssssPPssssssssssssssssssssu', // 28
      'usssssssspsssssssssssPPsssssssssssspsssssssu', // 29
      'ussssrsssssssssssssssPPsssssssssssssssrssssu', // 30
      'wwwwwwwwwwwwwwwwwwwwBBwwwwwwwwwwwwwwwwwwwwww', // 31
      '~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~~', // 32
      '~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~~', // 33
      '~~~~~~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~~~~~~~~', // 34
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 35
    ],
    entities: [
      // entrada do templo
      { type: "warp", x: 21, y: 4, dir: "up", to: "ruins_temple", tx: 20, ty: 30 },
      { type: "npc", id: "mira", sprite: "mira", x: 21, y: 34, dir: "up", wander: false, talk: [
        { script: "mira_ruins" } ] },
      { type: "save", x: 24, y: 29 },
      { type: "sign", x: 18, y: 29, text: "RUÍNAS DE SOLARA. \"Daqui saiu a primeira chama do farol, trazida por barqueiros que seguiam o sol.\"" },
      // pátio: dois orbs na água (raio de luz) e dois braseiros
      { type: "orb", x: 11, y: 9, group: "portal" },
      { type: "orb", x: 32, y: 9, group: "portal" },
      { type: "brazier", x: 18, y: 8, group: "portal" },
      { type: "brazier", x: 25, y: 8, group: "portal" },
      { type: "gate", x: 21, y: 5, group: "portal" },
      { type: "sign", x: 20, y: 12, text: "\"O portão do sol só abre quando os quatro olhos do pátio se acenderem: dois de fogo, dois de água.\"" },
      // ruína oeste
      { type: "chest", id: "ruins_key1", item: "key", x: 4, y: 17 },
      // ruína leste
      { type: "chest", id: "ruins_potion", item: "potion", x: 39, y: 18 },
      { type: "enemy", kind: "scarab", x: 12, y: 22 },
      { type: "enemy", kind: "scarab", x: 30, y: 23 },
      { type: "enemy", kind: "scarab", x: 34, y: 17 },
      { type: "enemy", kind: "scarab", x: 8, y: 26 },
      { type: "enemy", kind: "scarab", x: 6, y: 18 },
      { type: "enemy", kind: "wisp", x: 15, y: 10 },
      { type: "enemy", kind: "wisp", x: 28, y: 10 },
      { type: "enemy", kind: "scarab", x: 26, y: 28 },
      { type: "enemy", kind: "wisp", x: 38, y: 20 },
    ],
  },
  ruins_temple: {
    name: "Templo do Sol",
    music: "ruins",
    dark: false,
    dungeon: "ruins",
    // 40 colunas x 32 linhas
    tiles: [
      'pppppppppppppppppppppppppppppppppppppppp', // 0
      'ppppppppppppppPPPPPPPPPPPPPppppppppppppp', // 1
      'ppppppppppppppPPPPPPPPPPPPPppppppppppppp', // 2
      'ppppppppppppppPPPPPPPPPPPPPppppppppppppp', // 3
      'ppppppppppppppPPPPPPPPPPPPPppppppppppppp', // 4
      'ppppppppppppppppppppPppppppppppppppppppp', // 5
      'ppppppppppppppppppppPppppppppppppppppppp', // 6
      'ppppppppppppppppppppPppppppppppppppppppp', // 7
      'ppppppppppppPPPPPPPPPPPPPPPPPppppppppppp', // 8
      'ppppppppppppPPPPPPPPPPPPPPPPPppppppppppp', // 9
      'ppppppppppppPPPxxxxxxxxxxxPPPppppppppppp', // 10
      'ppppppppppppPPPxxPxxxxxPxxPPPppppppppppp', // 11
      'ppppPPPPPPPpPPPxxxxxxxxxxxPPPpPPPPPPPppp', // 12
      'ppppPPPPPPPpPPPPPPPPPPPPPPPPPpPPPPPPPppp', // 13
      'ppppPPPPPPPpPPPPPPPPPPPPPPPPPpPPPPPPPppp', // 14
      'ppppPPPPPPPppppppppPPPppppppppPPPPPPPppp', // 15
      'pppppppPpppppppppppPPPpppppppppppPpppppp', // 16
      'ppPPPPPPPPPPPppppppPPPppppppPPPPPPPPPPPp', // 17
      'ppPPPPPPPPPPPppppppPPPppppppPPPPPPPPPpPp', // 18
      'ppPPPxxxxxxPPppppppPPPppppppPPPPPPPPPPPp', // 19
      'ppPPPxxxxxxPPpppppppPpppppppPPPPPPPPPPPp', // 20
      'ppPPPxPxxPxPPppPPPPPPPPPPPppPPPPPPPPPPPp', // 21
      'ppPPPxxxxxxPPpPPPPPPPPPPPPPpPPPPPpPPPPPp', // 22
      'ppPPPxxxxxxPPpPPPPPPPPPPPPPpPPPPPPPPPPPp', // 23
      'ppPPPPPPPPPPPpPPPPPPPPPPPPPpPPPPPPPPPPPp', // 24
      'ppPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPp', // 25
      'ppPPPPPPPPPPPpPPPPPPPPPPPPPpPPPPPPPPPPPp', // 26
      'ppPPPPPPPPPPPpPPPPPPPPPPPPPpPpPPPPPPPPPp', // 27
      'ppPPPPPPPPPPPpPPPPPPPPPPPPPpPPPPPPPPPPPp', // 28
      'ppPPPPPPPPPPPpllPPPPPPPPPllpPPPPPPPPPPPp', // 29
      'ppppppppppppppppppppPppppppppppppppppppp', // 30
      'ppppppppppppppppppppPppppppppppppppppppp', // 31
    ],
    entities: [
      // saída
      { type: "warp", x: 20, y: 31, dir: "down", to: "ruins_outer", tx: 21, ty: 6 },
      { type: "sign", x: 17, y: 22, text: "Mural: um barco seguindo uma estrela sobre o mar. \"Quem se perde no escuro segue a primeira luz que vê.\"" },
      // H1
      { type: "enemy", kind: "wisp", x: 18, y: 25 },
      { type: "enemy", kind: "scarab", x: 23, y: 27 },
      { type: "door", id: "ruins_door1", x: 20, y: 20 },
      // sala oeste: orbs no abismo
      { type: "orb", x: 6, y: 21, group: "ponte" },
      { type: "orb", x: 9, y: 21, group: "ponte" },
      { type: "gate", x: 7, y: 16, group: "ponte" },
      { type: "chest", id: "ruins_key2", item: "key", x: 7, y: 13 },
      { type: "enemy", kind: "wisp", x: 4, y: 27 },
      { type: "enemy", kind: "wisp", x: 11, y: 18 },
      { type: "enemy", kind: "scarab", x: 8, y: 26 },
      // sala leste: duas pedras, duas placas
      { type: "block", x: 31, y: 24, group: "sol" },
      { type: "plate", x: 31, y: 19, group: "sol" },
      { type: "block", x: 34, y: 25, group: "sol" },
      { type: "plate", x: 35, y: 19, group: "sol" },
      { type: "gate", x: 33, y: 16, group: "sol" },
      { type: "chest", id: "ruins_heart", item: "heart_container", x: 33, y: 13 },
      { type: "enemy", kind: "scarab", x: 30, y: 28 },
      { type: "enemy", kind: "scarab", x: 37, y: 28 },
      { type: "enemy", kind: "wisp", x: 36, y: 21 },
      { type: "trigger", x: 19, y: 15, w: 3, h: 2, once: "vesper_ruins_seen", script: "vesper_ruins" },
      { type: "npc", id: "vesper", sprite: "vesper_human", x: 20, y: 9, dir: "down", wander: false, showIf: "vesper_appears", hideIf: "vesper_gone", talk: [] },
      // salão do altar: dois orbs no abismo, dois braseiros
      { type: "orb", x: 17, y: 11, group: "altar" },
      { type: "orb", x: 23, y: 11, group: "altar" },
      { type: "brazier", x: 12, y: 8, group: "altar" },
      { type: "brazier", x: 28, y: 8, group: "altar" },
      { type: "door", id: "ruins_door2", x: 20, y: 7 },
      { type: "gate", x: 20, y: 5, group: "altar" },
      { type: "enemy", kind: "wisp", x: 13, y: 13 },
      { type: "enemy", kind: "wisp", x: 27, y: 13 },
      { type: "decor", sprite: "brazier", anim: "lit", x: 15, y: 1, solid: true },
      { type: "decor", sprite: "brazier", anim: "lit", x: 25, y: 1, solid: true },
      { type: "item", id: "ember_gold_item", item: "ember_gold", x: 20, y: 2, script: "got_gold_scene" },
    ],
  },
  lighthouse_1: {
    name: "Farol Antigo — Térreo",
    music: "tower",
    dark: false,
    dungeon: "tower",
    // 24 colunas x 16 linhas
    tiles: [
      'kkkkkkkkkkkkkkkkkkkkkkkk', // 0
      'kkkKKKKKKKkSkKKKKKKKKkkk', // 1
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 2
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 3
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 4
      'kKKKKKKxxxxxxxxxKKKKKKKk', // 5
      'kKKKKKKxxxxxxxxxKKKKKKKk', // 6
      'kKKKKKKxxxxKxxxxKKKKKKKk', // 7
      'kKKKKKKxxxxxxxxxKKKKKKKk', // 8
      'kKKKKKKxxxxxxxxxKKKKKKKk', // 9
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 10
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 11
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 12
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 13
      'kkKKKKKKKKKKKKKKKKKKKKkk', // 14
      'kkkkkkkkkkkKkkkkkkkkkkkk', // 15
    ],
    enter: [
      { script: "tower_enter", not: ["tower_seen"] },
    ],
    entities: [
      // saídas
      { type: "warp", x: 11, y: 15, dir: "down", to: "village", tx: 38, ty: 8 },
      { type: "warp", x: 11, y: 1, dir: "up", to: "lighthouse_2", tx: 3, ty: 13 },
      { type: "save", x: 14, y: 13 },
      { type: "sign", x: 8, y: 13, text: "Placa de latão: \"Cento e doze degraus até a luz. Faroleiro cansado não sobe correndo.\" — T." },
      // térreo: dois braseiros e um orb sobre o poço
      { type: "brazier", x: 3, y: 2, group: "escada" },
      { type: "brazier", x: 20, y: 2, group: "escada" },
      { type: "orb", x: 11, y: 7, group: "escada" },
      { type: "gate", x: 11, y: 2, group: "escada" },
      { type: "enemy", kind: "shade", x: 4, y: 11 },
      { type: "enemy", kind: "shade", x: 19, y: 11 },
      { type: "enemy", kind: "wisp", x: 11, y: 11 },
      { type: "enemy", kind: "wisp", x: 11, y: 3 },
    ],
  },
  lighthouse_2: {
    name: "Farol Antigo — Escadaria",
    music: "tower",
    dark: true,
    dungeon: "tower",
    // 24 colunas x 16 linhas
    tiles: [
      'kkkkkkkkkkkkkkkkkkkkkkkk', // 0
      'kKKKKkKkKKKKkKKKKKKKkSkk', // 1
      'kKKKKkKkKKKKkKKKKKKKKKKk', // 2
      'kKKKKkKkKKKKkKKKKKKKKKKk', // 3
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 4
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 5
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 6
      'kKKKKKKKKKKKKKKKKKKKKKKk', // 7
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 8
      'kkkkKKKKKKKKkKKxxxxxxKKk', // 9
      'kKKKKKKKKKKKkKKxxKxxxKKk', // 10
      'kKKKKKKKKKKKkKKxxxxxxKKk', // 11
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 12
      'kKKKKKKKKKKKkKKKKKKKKKKk', // 13
      'kKSKKKKKKKKKkKKKKKKKKKKk', // 14
      'kkkkkkkkkkkkkkkkkkkkkkkk', // 15
    ],
    entities: [
      // saídas
      { type: "warp", x: 2, y: 14, dir: "down", to: "lighthouse_1", tx: 11, ty: 3 },
      { type: "warp", x: 21, y: 1, dir: "up", to: "lighthouse_top", tx: 10, ty: 10 },
      // duas placas, uma pedra
      { type: "plate", x: 3, y: 5, group: "luz" },
      { type: "plate", x: 9, y: 5, group: "luz" },
      { type: "block", x: 9, y: 10, group: "luz" },
      { type: "gate", x: 6, y: 3, group: "luz" },
      { type: "chest", id: "tower_key", item: "key", x: 6, y: 1 },
      { type: "door", id: "tower_door", x: 12, y: 7 },
      { type: "enemy", kind: "shade", x: 8, y: 12 },
      { type: "enemy", kind: "wisp", x: 3, y: 11 },
      { type: "enemy", kind: "shade", x: 17, y: 5 },
      { type: "enemy", kind: "shade", x: 19, y: 13 },
      { type: "enemy", kind: "wisp", x: 21, y: 7 },
      // orb sobre o poço: só o raio de luz alcança
      { type: "orb", x: 17, y: 10, group: "topo" },
      { type: "gate", x: 21, y: 2, group: "topo" },
      { type: "save", x: 18, y: 2 },
      { type: "sign", x: 16, y: 2, text: "Riscado na parede, letra trêmula: \"Ela não volta. Nenhuma luz traz ninguém de volta.\" — V." },
    ],
  },
  lighthouse_top: {
    name: "Topo do Farol",
    music: "tower",
    dark: false,
    dungeon: "tower",
    // 20 colunas x 12 linhas
    tiles: [
      'kkkkkkkkkkkkkkkkkkkk', // 0
      'kKKKKKKKKKKKKKKKKKKk', // 1
      'kKKKKKKKKKKKKKKKKKKk', // 2
      'kKKKKKKKKKKKKKKKKKKk', // 3
      'kKKKKKKKKKKKKKKKKKKk', // 4
      'kKKKKKKKKKKKKKKKKKKk', // 5
      'kKKKKKKKKKKKKKKKKKKk', // 6
      'kKKKKKKKKKKKKKKKKKKk', // 7
      'kKKKKKKKKKKKKKKKKKKk', // 8
      'kKKKKKKKKKKKKKKKKKKk', // 9
      'kKKKKKKKKKKKKKKKKKKk', // 10
      'kkkkkkkkkkkkkkkkkkkk', // 11
    ],
    enter: [
      { script: "boss_reenter", req: ["boss_intro"], not: ["boss_defeated"] },
    ],
    entities: [
      { type: "decor", sprite: "lighthouse_lens", anim: "idle", x: 10, y: 2, solid: true },
      { type: "boss", x: 10, y: 4 },
      { type: "npc", id: "vesper", sprite: "vesper_human", x: 10, y: 4, dir: "down", wander: false, showIf: "boss_defeated", talk: [] },
      { type: "brazier", x: 1, y: 1, group: "boss_lights" },
      { type: "brazier", x: 18, y: 1, group: "boss_lights" },
      { type: "brazier", x: 1, y: 10, group: "boss_lights" },
      { type: "brazier", x: 18, y: 10, group: "boss_lights" },
      { type: "trigger", x: 2, y: 9, w: 16, h: 2, once: "boss_intro", script: "boss_intro" },
    ],
  },
};
