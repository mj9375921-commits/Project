# VÉSPERA: contrato técnico entre os módulos

Este arquivo manda. Se algo aqui estiver errado ou faltar, avise a direção; não invente um formato paralelo.

## 0. Regras de ouro
1. JavaScript puro em módulos ES, sem dependências em tempo de execução, sem TypeScript, sem framework. Funciona em Safari iOS 16+, Chrome Android e navegadores de computador atuais.
2. **Cada arquivo tem um dono** (seção 1). Não edite arquivo alheio; peça a quem é dono ou relate no fim.
3. O motor (`src/engine`) não conhece tela, áudio, `window`, `Date` nem `Math.random`. Todo acaso passa por `rng.js` e fica no estado: mesma semente, mesma partida.
4. O estado é JSON puro (salva e carrega com `JSON.stringify`).
5. Texto visível é PT-BR impecável e entra na tela por `textContent`, nunca por `innerHTML`. SVG gerado pela arte pode usar `innerHTML`, pois não contém dado do jogador.
6. Nada de `alert`, `confirm`, `prompt`, `window.open`, cookies, rede ou fontes externas. O jogo roda numa moldura isolada e também aberto direto do disco como arquivo único.
7. `localStorage` pode não existir ou lançar erro: sempre com `try/catch` e o jogo segue sem ele.
8. Comentário só onde o porquê não é óbvio. Nomes de domínio em português, como neste contrato.
9. Nenhum caractere fora do subconjunto latino nos textos (sem setas, emoji, símbolos). Aspas curvas “ ” em citações, reticências …, travessão com moderação.
10. Não faça commit, não instale pacotes no repositório, não crie arquivos fora da sua área. Rascunhos vão na pasta temporária da sessão.

## 1. Pastas e donos
| Caminho | Dono |
|---|---|
| `src/engine/**`, `src/content/obras.js`, `src/content/regras.js`, `testes/motor*.test.mjs`, `ferramentas/validar.mjs`, `ferramentas/robos.mjs` | mecanicas |
| `src/content/personagens.js`, `src/content/intro.js`, `src/content/eventos/historia.js`, `src/content/conselho.js`, `src/content/finais.js`, `src/content/tutorial.js` | roteiro |
| `src/content/eventos/avulsos.js`, `src/content/eventos/crises.js`, `src/content/navios.js`, `src/content/noticias.js`, `src/content/telefone.js`, `src/content/conquistas.js` | eventos |
| `src/content/almanaque.js`, `docs/PESQUISA.md` | pesquisa |
| `src/arte/cena/**` (exporta por `src/arte/cena/index.js`) | cenario |
| `src/arte/retratos/**` | retratos |
| `src/arte/icones.js`, `src/arte/brasoes.js`, `src/arte/mapa.js`, `src/arte/fundos.js`, `src/arte/logo.js` | grafica |
| `src/audio/musica/**` | musica |
| `src/audio/index.js`, `src/audio/sfx.js`, `src/audio/vozes.js`, `src/audio/ambiente.js` | som |
| `src/ui/base/**`, `src/estilo/base.css`, `src/main.js`, `index.html`, `ferramentas/build.mjs`, `ferramentas/servir.mjs`, `docs/GDD.md`, `docs/DESIGN.md`, `docs/CONTRATO.md` | direção |
| `src/ui/estreito/**`, `src/ui/dialogo.js`, `src/ui/hud.js`, `src/ui/tutorial.js`, `src/estilo/estreito.css`, `src/estilo/dialogo.css` | telas-jogo |
| `src/ui/menus/**`, `src/ui/gabinete/**`, `src/ui/conselho/**`, `src/ui/manha.js`, `src/ui/relatorio.js`, `src/ui/fim.js`, `src/estilo/menus.css`, `src/estilo/gabinete.css`, `src/estilo/conselho.css` | telas-gabinete |

## 2. Comandos (na pasta `vespera/`)
- `node ferramentas/servir.mjs [porta]`: serve a pasta (padrão 5173). Cada agente use uma porta própria.
- `npm run testar` (`node --test "testes/**/*.test.mjs"`; passar só a pasta falha no Node 22): testes do motor e do conteúdo.
- `node ferramentas/jogar.mjs`: robô que joga pela interface de verdade num navegador (precisa do Playwright).
- `node ferramentas/validar.mjs`: confere todo o conteúdo contra este contrato.
- `node ferramentas/robos.mjs [partidas]`: robôs jogam e imprimem estatísticas.
- `node ferramentas/build.mjs`: gera `vespera.html`, o jogo inteiro num arquivo só.
- Playwright já instalado na máquina: `const { chromium } = require('playwright')` funciona de qualquer pasta (em `.mjs`, use `createRequire(import.meta.url)`); `chromium.launch()` sem opções. Não rode `playwright install`.

## 3. Vocabulário (ids fechados)
- Potências: `tal`, `bor`, `mer`. Facções com relação: `tal`, `bor`, `mer`, `liv`, `sem`. Também `ves` em brasões e delegados.
- Bens: `energia`, `comida`, `industria`. No armazém também `armas`.
- Quem precisa de quê: `NECESSIDADES = { tal:['energia','industria'], bor:['comida','industria'], mer:['energia','comida'] }`. Quem exporta: `EXPORTA = { tal:'comida', bor:'energia', mer:'industria' }`.
- Personagens: `iris elias nina otavio lia baltazar cassandra anatol zaira mirta`; delegados `cardume salina pomar vidro coral`; especiais `voce`, `narrador`, `capitao`.
- Humores: `neutro feliz serio bravo triste surpreso`.
- Tipos de navio: `cargueiro petroleiro graneleiro conteineres pesqueiro guerra passageiros pesquisa rebocador veleiro fantasma`.
- Lugares (fundo do diálogo): `gabinete doca radio telefone farol palacio conselho mar noite`.
- Climas: `limpo nublado nevoa chuva tempestade`.
- Dificuldades: `historia diplomata vespera`.
- Cartas: `favor segredo ouro promessa` (`ouro` não é guardada: usa florins).
- Finais: `guerra falencia revolta ocupacao_tal ocupacao_bor ocupacao_mer neutralidade liga protetorado_tal protetorado_bor protetorado_mer porto_livre mar_fechado partilha`.
- Campos da ficha: `registro calado carga valor transponder tripulacao`.
- Mentiras: `bandeira_falsa carga_oculta origem_absurda valor_baixo apagado espiao sem_pista`.

## 4. Estado (`e`)
```js
{
  versao: 1, seed: 12345, rng: 12345,
  dificuldade: 'diplomata', genero: 'm' /* 'm' | 'f' */, nome: '',
  dia: 1, ato: 1,
  pendentes: [ /* fila de passos, ver seção 6 */ ],
  tesouro: 200, povo: 60, tensao: 15,
  rel: { tal: 50, bor: 50, mer: 50, liv: 50, sem: 35 },
  estoque: { tal: { energia: 6, industria: 6 }, bor: { comida: 6, industria: 6 }, mer: { energia: 6, comida: 6 } },
  arsenal: { tal: 3, bor: 3, mer: 3 },
  tarifa: { tal: 10, bor: 10, mer: 10, liv: 10 },
  armazem: { energia: 0, comida: 0, industria: 0, armas: 0 },
  obras: [], cartas: { favor: 0, segredo: 0, promessa: 1 },
  paginas: [], flags: {},
  regras: [ { id: 'registro', ate: null } ],
  agenda: [ { dia: 5, evento: 'x' }, { dia: 5, navio: 'fantasma_1' } ],
  vistos: { eventos: {}, navios: {}, noticias: {}, almanaque: {} },
  dividas: [ { pot: 'mer', valor: 240, dia: 9 } ],
  promessas: [ { pot: 'bor', ate: 8, quebrada: false } ],
  turno: null | { horas, horasMax, inspGratis, fila: [Navio], atual: Navio|null, clima, feitos: [ResumoNavio], guerraHoje: { tal: 0, bor: 0, mer: 0 }, eventosTurno: 0 },
  noite: null | { acoes, acoesMax, ligou: {}, obra: false, festa: false, sussurro: false, extra: false },
  conselho: null | EstadoConselho,
  hoje: { /* acumulados do dia para o relatório */ },
  historico: [ { dia, tesouro, povo, tensao, tal, bor, mer } ],
  estat: { navios, liberados, barrados, inspecionados, comprados, multados, apreendidos, acusacoesCertas, acusacoesErradas,
           infracoes, acertos, subornos, florinsPedagio, florinsLucro, desistiram, ligacoes, obras, resgates },
  conquistas: [], tutorial: { visto: {}, pular: false },
  fim: null | { id, dia }
}
```

## 5. Condições e efeitos (usados por todo o conteúdo)
**Condição** (`quando`, `requer`): objeto; todas as chaves precisam valer.
`dia`, `diaMin`, `diaMax`, `ato` (número ou lista), `flag` / `semFlag` (texto ou lista), `menorRel` / `maiorRel` (id da potência com a pior ou a melhor relação; empate: ordem `tal bor mer`), `min` / `max` (`{ caminho: valor }`), `obra` / `semObra`, `viu` / `naoViu` (id de evento ou lista), `clima`, `dificuldade` (texto ou lista), `chance` (0 a 1, sorteada quando o evento é escolhido), `ou` (lista de condições: basta uma).
**Caminhos** aceitos: `tesouro povo tensao dia paginas` (`paginas` = quantidade), `rel.X`, `estoque.P.bem`, `arsenal.P`, `armazem.bem`, `cartas.X`, `estat.X`.

**Efeitos**: objeto plano. Chaves de caminho somam: `{ tesouro: -50, povo: 3, 'rel.tal': 5, 'estoque.bor.comida': 1, 'cartas.segredo': 1 }`. Chaves especiais:
`flag` / `tiraFlag` (texto ou lista), `pagina: n`, `agenda: [{ evento|navio, em: dias }]`, `regra: { id, pot?, bem?, dias? }`, `tiraRegra: id`, `almanaque: id|lista`, `conquista: id`, `noticia: id`, `horas: n` (só em evento de turno), `fim: id`.
O motor limita tudo a suas faixas (0 a 100; estoque e arsenal 0 a 10; armazém 0 à capacidade) e aplica os multiplicadores de dificuldade, hospital e bateria só às perdas de povo e relação e aos ganhos de tensão.

**Texto** passa por `texto(str, e, ctx)`: `{masculino|feminino}` escolhe pelo gênero; `{nome}` (se vazio, vira `{Guardião|Guardiã}`), `{dia}`, `{faltam}`, `{navio}`. Escreva sempre as duas formas quando falar com quem joga: `{o Guardião|a Guardiã}`, `{sozinho|sozinha}`, `{obrigado|obrigada}`.

## 6. Motor: passos e ações (`src/engine/index.js`)
```js
export function novoJogo({ seed, dificuldade, genero, nome, pularTutorial })  // → estado
export function passo(e)            // → Passo: o que mostrar agora. NÃO muda o estado. Pode ser chamado a qualquer hora (inclusive ao recarregar)
export function agir(e, acao)       // → Resultado: muda o estado
export function validarSalvo(obj)   // → estado migrado ou null
export function visaoMundo(e)       // → VisaoMundo (a mesma do gabinete), para consultar o mapa a qualquer hora
export function ordensDoDia(e)      // → [{ id, titulo, texto, nova }], para consultar as ordens a qualquer hora
export { NECESSIDADES, EXPORTA, POTENCIAS, BENS, precoMercado, valorMercado, situacaoEstoque, texto, avaliar /* condição */ }
```
Ação à parte, aceita em qualquer passo e sem efeito no jogo: `{ tipo:'tutorial', id }` marca a dica como vista; `{ tipo:'tutorial', pular:true }` desliga as dicas.
Ordem da noite nos dias 7 e 14: relatório, cenas da noite, gabinete, votação, e depois as cenas de noite que o resultado destravou. No dia 21: relatório, cena que abre a Conferência, Conferência (sem gabinete).
A tela é uma função do passo: mostra `passo(e)`, a pessoa escolhe, chama `agir`, anima o `Resultado`, mostra `passo(e)` de novo. Os robôs de teste usam a mesma porta.

**Passo** (todo texto já resolvido):
- `{ tipo:'intro' }` → `{tipo:'seguir'}`
- `{ tipo:'evento', id, momento /* 'manha'|'turno'|'noite'|'chamado' resolvido para o momento em que apareceu */, classe:'historia'|'avulso'|'crise', lugar, falas:[Fala], escolhas:[{ indice, texto, disponivel, motivo, previsao:[{ chave, sinal }] }] }` → `{tipo:'escolha', indice}`. `sinal` é `1`, `-1` ou `0` (incerto). Sempre há pelo menos uma escolha disponível. Evento sem escolhas recebe uma escolha padrão "Continuar".
- `{ tipo:'manha', dia, ato, faltam, clima, jornal:{ manchete:{titulo,linha}, notas:[{titulo,linha}] }, ordens:[{ id, titulo, texto, nova }], novidades:[idTutorial] }` → `{tipo:'seguir'}`
- `{ tipo:'navio', navio: NavioVisao, opcoes:[{ acao, rotulo, detalhe, disponivel, motivo }], acusavel: boolean, horas, horasMax, restantes, fila:[{ bandeira, tipo, sussurro }], necessidade: null|{ pot, bem, situacao }, mercado: { energia, comida, industria }, clima }` → `{tipo:'navio', acao, campo?}` ou `{tipo:'chamar', indice}` (traz um navio da fila para a vez; destrava no dia 4)
- `{ tipo:'relatorio', dia, linhas:[{ rotulo, valor }], saldo, tesouro, mundo:[{ pot, bem, de, para, situacao }], notas:[texto], estat:{ navios, acertos, infracoes } }` → `{tipo:'seguir'}`
- `{ tipo:'gabinete', acoes, acoesMax, liberado:{ telefone, mapa, obras, armazem, rua }, telefone:{ [pot]: [{ assunto, rotulo, detalhe, disponivel, motivo }] }, obras:[{ id, nome, area, custo, texto, feita, disponivel, motivo }], armazem:{ capacidade, ocupado, itens:[{ bem, qtd, acoes:[{ rotulo, detalhe, acao, disponivel, motivo }] }] }, rua:[{ id, rotulo, detalhe, disponivel, motivo }], mapa: VisaoMundo, previsao:{ custeio, dividas } }` → `{tipo:'ligar', pot, assunto}`, `{tipo:'obra', id}`, `{tipo:'armazem', ...acao}`, `{tipo:'tarifa', pot, valor}`, `{tipo:'rua', id}`, `{tipo:'dormir'}`
- `{ tipo:'conselho', id, titulo, texto, lado:null|'sim'|'nao', jogadas, delegados:[{ id, nome, pais, posicao, gosta, tocado }], cartas:[{ id, rotulo, qtd, disponivel, detalhe }], placar:{ sim, nao, neutro }, final: boolean, projetos?, projeto?, argumentos?, argumento? }` → `{tipo:'projeto', id}`, `{tipo:'argumento', id}`, `{tipo:'lado', lado}`, `{tipo:'carta', carta, delegado}`, `{tipo:'votar'}`
- `{ tipo:'fim', id, dia }` → fim da partida.

`VisaoMundo` = `{ potencias:[{ id, relacao, rotuloRelacao, arsenal, tarifa, necessidades:[{ bem, estoque, situacao }] }], precos:{...}, livres:{ relacao }, sem:{ relacao }, tensao }`. `situacao` é `'abastecida' | 'apertada' | 'falta'`.

**Extras do motor** (aditivos): `navio`: `podeChamar`, `fila[].passe`; `conselho`: `jogadasMax`, `delegados[].retrato/frase/move`, `argumentos[].forca`; `gabinete`: `armazem.livre`, `obras[].exige`, `tarifas:[5,10,20]`; `evento`: `capitao` (quando a cena veio de um navio). Alerta com `campo:null` é da ficha inteira (radar, sussurro). Acolher gente é a ação `apreender` com rótulo “Acolher”. `navio.visual.cor` é a cor hexadecimal do casco; `visual.antenas` é 0 ou 3.

**Resultado**:
```js
{ ok: true, erro: '',                       // ok:false não muda nada e traz erro em PT-BR
  deltas: [{ chave:'tesouro', de:200, para:224 }],   // só o que mudou de verdade, já limitado
  falas: [Fala],                            // resposta do evento, reação do capitão, conversa ao telefone
  avisos: [{ tipo:'infracao'|'bom'|'ruim'|'info', titulo, texto }],
  navio: NavioVisao|null,                   // ficha atualizada depois de revelar
  animacao: null|'passa'|'volta'|'inspeciona'|'compra'|'apreende'|'multa',
  votos: null|[{ delegado, voto:'sim'|'nao'|'neutro' }], aprovado: null|boolean,
  conquistas: [id], almanaque: [id] }
```

**NavioVisao** (nunca traz a verdade antes da hora):
```js
{ id, nome, tipo, bandeira, registro, origem, destino, carga: 'comida'|…|'lastro'|'passageiros'|'pescado'|'militar'|'pesquisa', cargaTexto,
  qtd, valor, calado, transponder, tripulacao, capitao:{ nome, retrato }, fala, passe: null|'diplomatico'|'urgente',   // calado, transponder e tripulacao vêm null enquanto não foram ensinados
  campos: ['registro','calado',…],          // campos já ensinados, na ordem de exibição
  visual: { cor, chamineTorta, antenas }, alertas: [{ campo, texto }],  // régua, radar, sussurro, dificuldade História
  revelado: boolean, achados: [{ campo, texto, grave }], conteudo: null|'armas'|'mercadoria'|'pessoas'|'nada', suborno: 0, especial: null|id }
```
`Fala` = `{ quem, humor, texto }`. Em `quem:'capitao'` a tela usa `navio.capitao`.

## 7. Conteúdo: formatos
**Evento** (`export const EVENTOS_HISTORIA = [...]`, `EVENTOS_AVULSOS`, `EVENTOS_CRISE`):
```js
{ id:'iris_acorda', momento:'manha'|'turno'|'noite'|'chamado', prioridade: 100, peso: 1, repete: false, quando:{ dia: 1 }, lugar:'gabinete',
  falas:[ { quem:'iris', humor:'serio', texto:'…' } ],
  escolhas:[ { texto:'…', requer:{…}, efeitos:{…}, resposta:[Fala], proximo:'outro_id',
               aposta:{ chance:0.5, sucesso:{ efeitos, resposta }, falha:{ efeitos, resposta } } } ] }
```
`momento:'chamado'` nunca é sorteado: só entra por `agenda`, `proximo` ou por um navio especial. Opcionais: `quando` em cada **Fala** (some se a condição não vale; vale também para respostas) e em cada **escolha** (some se não vale, ao contrário de `requer`, que a mostra desativada com `motivo`, texto opcional do conteúdo). Nessas condições `chance` é proibido, porque `passo(e)` não sorteia. Sobrando zero escolhas, entra a padrão “Continuar”.
Seleção: história primeiro (maior `prioridade`; todas as que valem no momento entram, até 2 por momento), depois crises, depois no máximo 1 avulso por momento, sorteado por `peso`, nunca repetindo sem `repete`. De manhã, um avulso só aparece se não houver história. Eventos chamados por `agenda` ou `proximo` ignoram o sorteio, mas respeitam `quando` se houver.
Limites: fala até 220 caracteres, até 5 falas antes das escolhas; escolha até 70 caracteres; resposta até 3 falas.

**Personagens** `PERSONAGENS = { iris:{ nome, cargo, faccao, bio } , … }` (inclui delegados).
**Intro** `INTRO = [{ id, cena, titulo, texto }]` (4 a 5 quadros; `cena`: `mares triangulo tratado torre cracha`).
**Conselho** `DELEGADOS = [{ id, nome, pais, pot, retrato, gosta, frase }]` (ordem do plenário; ids `tal bor mer cardume salina pomar vidro coral ves`), `RESOLUCOES = { tonelagem:{ dia, titulo, texto, vies:{…}, sim:{ efeitos, falas }, nao:{ efeitos, falas } }, forca_paz:{…} }`, `PROJETOS = { neutralidade:{ titulo, texto, vies, … }, … }`, opcionais em `RESOLUCOES` e `PROJETOS`: `ajustes: [{ quando, delegado, soma }]` (muda a posição inicial do delegado conforme o estado); em `PROJETOS`: `exige` (Condição) e `bloqueio` (texto mostrado enquanto não destravou), `ARGUMENTOS = [{ id:'medo'|'interesse'|'principio', titulo, texto, forte, fraco }]`, `FALAS_VOTO = { [delegado]:{ sim:[…], nao:[…], neutro:[…] } }`.
**Finais** `FINAIS = { guerra:{ titulo, subtitulo, tipo:'derrota'|'vitoria'|'amargo', texto:[parágrafos], epilogos:[{ quando, texto }] }, … }`, `EPILOGOS_GERAIS = [{ quando, texto }]`.
**Tutorial** `TUTORIAL = [{ id, gatilho, quando, alvo, texto }]`. Gatilhos: `navio_chegou apos_decisao manha noite obras mapa armazem telefone rua conselho revelado`. Alvos: valores de `data-tut`: `ficha bandeira registro rota carga calado valor transponder tripulacao liberar inspecionar barrar comprar horas tesouro povo tensao relacoes fila regras telefone mapa obras armazem rua dormir delegados cartas placar`.
**Navios** `NOMES = { tal:[…], bor, mer, liv, sem }`, `CAPITAES = { tal:[{ nome, retrato }], … }` (nome e rosto combinam: `cap_X1` é homem, `cap_X2` é mulher, para X em `tal bor mer liv sem`), `FALAS_CAPITAO = { honesto, bandeira_falsa, carga_oculta, origem_absurda, valor_baixo, apagado, espiao, sem_pista, guerra, pesca, passageiros, suborno, passe, urgente, reacao:{ liberado, barrado, inspecionado, comprado, multado, apreendido, acusado_certo, acusado_errado, chamado } }` (cada um lista de textos), `CARGAS_TEXTO = { comida:[…], energia:[…], industria:[…], lastro:[…], pescado:[…], passageiros:[…], pesquisa:[…], militar:[…] }`, `ACHADOS = { armas:[…], mercadoria:[…], pessoas:[…], nada:[…], espiao:[…], limpo:[…] }`.
**Navios especiais** `NAVIOS_ESPECIAIS = { fantasma_1:{ dia: 5 | janela:[6,9] | (nada: só por agenda), quando:{…}, base:{ nome, tipo, bandeira, registro, origem, destino, carga, cargaTexto, qtd, valor, calado, transponder, tripulacao, capitao, fala, passe, visual }, mentiras:[…], real:{ bandeira, qtd, conteudo, armas }, ao:{ liberar:{ texto, efeitos, falas, evento }, barrar, inspecionar, acusar, comprar, multar, apreender } } }`. Campo omitido em `base` é gerado como num navio comum. `ao.X` soma-se ao efeito padrão da ação; `evento` chama uma cena logo em seguida; `texto` em `inspecionar`/`acusar` vira achado da ficha. O motor agenda os que têm `dia` ou `janela` (dia sorteado na janela) ao criar a partida.
**Notícias** `NOTICIAS = [{ id, quando, peso, titulo, linha }]` (título até 64 caracteres, linha até 130).
**Telefone** `TELEFONE = { tal:{ atende:{ frio, morno, quente }, cortesia:{ sim, nao }, acalmar, credito, segredo, promessa }, … }` (listas de textos).
**Conquistas** `CONQUISTAS = [{ id, titulo, texto, quando, secreta }]`.
**Obras** `OBRAS = [{ id, nome, area, custo, exige, texto }]`. **Regras** `REGRAS = { registro:{ titulo, texto }, armas, guerra, transponder, tripulacao, embargo, tempestade, … }`.
**Almanaque** `ALMANAQUE = [{ id, titulo, local, texto, jogo, fontes }]`.

## 8. Arte
**Cena** (`src/arte/cena/index.js`):
```js
export function criarCena(canvas, { reduzirMovimento = false } = {})  // → cena
cena.definir({ hora /*0..1*/, noite /*bool*/, clima, ato, tensao, povo, obras:[…], relacoes })  // transições suaves
cena.fila([{ bandeira, tipo }])            // silhuetas ao longe
cena.chegar(navioVisao)   → Promise        // entra e para diante da Corrente
cena.animar(tipo)         → Promise        // 'passa' | 'volta' | 'inspeciona' | 'compra' | 'apreende' | 'multa'
cena.pular()                               // termina já a animação em curso
cena.modo('jogo' | 'titulo' | 'noite' | 'final', { final: idFinal })
cena.enquadrar({ topo, direita, baixo, esquerda })  // margens cobertas pela interface, em px CSS: o navio fica no espaço livre
cena.iniciar(); cena.parar(); cena.redimensionar(); cena.destruir()
export function miniaturaNavio(tipo, bandeira) // → string SVG 64×32 para a fila
```
**Retratos** `retrato(id, humor='neutro') → string SVG` (viewBox 0 0 200 240), `RETRATOS` (lista de ids). Ids: personagens, delegados, `cap_tal1 cap_tal2 cap_bor1 cap_bor2 cap_mer1 cap_mer2 cap_liv1 cap_liv2 cap_sem1 cap_sem2`, `voce_m`, `voce_f`, `narrador`.
**Ícones** `icone(nome) → string SVG` (viewBox 0 0 24 24, `currentColor`, `aria-hidden`), `ICONES`. Nomes: `liberar barrar inspecionar comprar multar apreender acusar florim povo tensao hora energia comida industria armas lastro passageiros pescado militar pesquisa calado registro transponder tripulacao rota valor telefone mapa obras armazem rua lampada regras fila mais menos seta seta_esquerda fechar pausa som som_mudo musica ajustes conquista almanaque pagina favor segredo ouro promessa cadeado certo errado alerta sol nublado nevoa chuva tempestade lua ancora farol jornal voto_sim voto_nao voto_neutro tela_cheia ajuda reiniciar compartilhar`.
**Brasões** `brasao(faccao) → SVG` (viewBox 0 0 64 64), `bandeira(faccao) → SVG` (viewBox 0 0 90 60).
**Mapa** `mapa(visaoMundo) → SVG` responsivo, com `data-pot="tal"` etc. nas áreas tocáveis. **Fundos** `fundo(lugar) → SVG` (viewBox 0 0 400 300, `preserveAspectRatio="xMidYMid slice"`), `quadroIntro(cena) → SVG` (mesmo formato), `fundoGabinete() → SVG`. **Logo** `logo() → SVG` com o nome em curvas ou texto Limelight.

## 9. Áudio (`src/audio/index.js`)
```js
export const audio = {
  iniciar(),                        // chamar dentro do primeiro toque; pode chamar de novo sem efeito
  musica(nome, { fade = 1.5 } = {}),// 'titulo' 'mare' 'ressaca' 'vespera' 'noite' 'conversa' 'tensa' 'conselho' 'vitoria' 'derrota' 'agridoce' | null
  tensao(0..1),                     // camada extra de percussão e graves
  sfx(nome, { volume, tom } = {}),
  voz(idPersonagem, texto, { humor }),   // balbucio sintetizado; devolve função para calar
  ambiente({ mar, vento, chuva, gaivotas, cidade }),  // 0..1 cada
  volumes({ geral, musica, efeitos, vozes }), mudo(bool),
  pausar(), retomar() }
```
Nomes de `sfx`: `toque confirma cancela papel pagina carimbo carimbo_barrar corrente_desce corrente_sobe buzina_tal buzina_bor buzina_mer buzina_liv buzina_sem moeda moedas inspecao apito radio_abre radio_fecha telefone telefone_desliga alerta infracao sucesso descoberta martelo voto_sim voto_nao obra trovao lampada conquista suspense`.
Música (`src/audio/musica/index.js`): `criarMusica(ctx, saida) → { tocar(nome, {fade}), parar({fade}), tensao(v), preparar() → Promise }`. Tudo sintetizado, sem arquivos.
Áudio nunca pode quebrar o jogo: sem `AudioContext`, tudo vira função vazia.

## 10. Interface
Quem orquestra é `src/main.js` (direção): cria o jogo, salva a cada ação, escolhe tela, música, ambiente e modo da cena conforme `passo(e)`. As telas só mostram e respondem.

**Módulo de tela**: `export function montar(ctx, passo) → { el, atualizar?(passo), aoEntrar?(), destruir?() }`. `el` é uma `section`; o palco põe a classe `tela` (ocupa tudo) e cuida do foco (use `data-foco` no elemento que deve recebê-lo). Se o próximo passo é do mesmo tipo e existe `atualizar`, a tela é reaproveitada. `destruir` remove ouvintes, temporizadores e observadores.

**`ctx`**
```js
ctx.jogo            // estado (só leitura para as telas)
ctx.passo           // passo atual
ctx.agir(acao)      // → Resultado; já salva, anima a barra superior e mostra avisos, conquistas e Almanaque
ctx.avancar()       // pede o próximo passo; chame quando terminar de mostrar o Resultado (animação, falas)
ctx.novo({ dificuldade, genero, nome, pularTutorial }); ctx.continuar(); ctx.abandonar(); ctx.encerrar(); ctx.titulo()
ctx.temSalvo(); ctx.salvo()
ctx.audio; ctx.cena; ctx.hud; ctx.tutorial; ctx.vibrar(ms|[ms])
ctx.ajustes.ler(chave) / .mudar({…}) / .aoMudar(fn) / .menosMovimento()
//   chaves: geral musica efeitos vozes (0..1) mudo texto:'normal'|'grande'|'enorme' velocidade:'normal'|'rapida'|'instantanea' menosMovimento:null|bool vibrar
ctx.avisar({ tipo:'bom'|'ruim'|'info'|'infracao'|'premio', titulo, texto })
ctx.abrirMenu('pausa'|'ajustes'|'almanaque'|'conquistas'|'finais'|'ajuda'|'creditos'|'mapa'|'regras')   // src/ui/menus/index.js
ctx.perfil          // { partidas, finais:{id:n}, conquistas:{id:true}, almanaque:{id:true} }: atravessa partidas
```
**HUD** (`src/ui/hud.js`): `criarHud(ctx) → { el, atualizar(estado, passo), mudar(deltas), mostrar(bool) }`; grava a própria altura em `--hud`.
**Tutorial** (`src/ui/tutorial.js`): `criarTutorial(ctx) → { gatilho(nome, passo), parar() }`; quem monta a tela chama `ctx.tutorial.gatilho('noite', passo)`; os já vistos ficam em `ctx.jogo.tutorial.visto`, e quem marca é o motor (`ctx.agir({ tipo:'tutorial', id })`).

**Base pronta** (use, não recrie; se faltar algo, peça à direção): `src/ui/base/dom.js` (`h`, `svg`, `limpar`, `espera`, `movimentoReduzido`), `src/ui/base/componentes.js` (`botao`, `botaoIcone`, `barra`, `contador`, `folha`, `confirmar`, `dica`, `aviso`, `numero`, `comSinal`, `florins`), `src/ui/base/memoria.js`, `src/ui/base/ajustes.js`, `src/estilo/base.css` (variáveis, `.papel`, `.botao`, `.folha`, `.rola`, `.t-titulo`, `.t-rotulo`, `.t-dado`, `[data-fac]`).

- Elementos explicados no tutorial levam `data-tut="alvo"`. Elementos testados levam `data-t="nome-curto"`, estável: `nova`, `continuar`, `comecar`, `seguir`, `acao-liberar` (e `acao-<nome>` para cada ação de navio), `campo-<campo>`, `escolha-<indice>`, `dormir`, `carta-<id>`, `delegado-<id>`, `votar`, `lado-sim`, `lado-nao`, `projeto-<id>`, `argumento-<id>`, `fim-titulo`; e também: `dica-ok`, `dica-pular` (tutorial), `fila-<indice>`, `acusar-sim`, `acusar-nao`, `pausa`, `pular-intro`, `objeto-<telefone|mapa|obras|armazem|rua>`, `obra-<id>`, `ligar-<pot>`, `assunto-<assunto>`, `tarifa-<pot>-<valor>`, `rua-<id>`, `genero-m`, `genero-f`, `dificuldade-<id>`, `sem-dicas`, `menu-<nome>` (itens do título e da pausa). Já prontos na base: `fechar`, `confirmar`, `confirmar-sim`, `confirmar-nao`, `aviso`.
- `window.vespera` expõe `jogo`, `passo` e `tela` para os testes automáticos.
- Uma tela provisória (`src/ui/base/rascunho.js`) joga qualquer passo; ela some quando a definitiva existe.

## 11. Pronto quer dizer
Rodou, foi visto (captura de tela em 390×844 e 1440×900 para tudo que é visual), sem erro no console, sem texto cortado, sem promessa pendente, e o que ficou de fora foi dito.

## 12. Costura da trama (quem escreve o quê, e as marcas combinadas)
Marcas (`flags`) com nome fechado. Quem cria a cena pode inventar outras, com prefixo do personagem.

| Marca | Quem liga | Significa |
|---|---|---|
| `carta_elias` | roteiro, dia 3 | abriu a gaveta, leu a carta, tem a página 1 |
| `fantasma_1_visto` … `fantasma_3_visto` | eventos (navios especiais, dias 5, 9, 13) | inspecionou ou acusou o navio-fantasma naquela passagem |
| `elias_encontrado` | roteiro (cena `elias_reencontro`, chamada pelo navio `fantasma_4`, dia 17) | achou Elias; ganha a página 5 |
| `acordo_mirta` | roteiro, dia 10 | aceitou deixar passar três navios; agenda `mirta_1`, `mirta_2`, `mirta_3` |
| `mirta_ok_1` … `mirta_ok_3`, `mirta_traida` | eventos (navios `mirta_N`) | liberou sem inspecionar / inspecionou, barrou, comprou ou apreendeu |
| `mirta_cumprida` | roteiro, dias 15–16 à noite | os três passaram; ganha a página 4 |
| `anatol_confia`, `cassandra_escorregou` | roteiro | caminhos para a página 3 |
| `entrevista_verdade`, `entrevista_calma` | roteiro, dia 9 | o que disse a Lia |
| `embargo_aceito`, `embargo_recusado` | roteiro, dia 8 | embargo contra Boreal |
| `cabo_prova`, `espiao_passou` | eventos (navio `pesqueiro_cabo`, dia 12) / motor | tem prova de quem cortou o cabo / um espião passou |
| `arranjo_otavio`, `otavio_exposto`, `otavio_perdoado` | roteiro | o que fez com o primeiro-ministro |
| `vigilia`, `greve` | roteiro, dia 18 | o povo ao seu lado ou parado |
| `cargas_do_canal` | roteiro, dias 17–20 | sabe como fechar o canal para sempre |
| `ultimato_aceito`, `ultimato_recusado` | roteiro, dia 19 | |
| `refugiados_acolhidos` | eventos | acolheu gente escondida |
| `suborno_aceito` | motor | aceitou suborno ao menos uma vez |

Página 2 vem do navio especial `papelada` (Meridiana, nome *Boa Letra*, janela dos dias 6 a 9; `real.conteudo:'nada'`; `ao.inspecionar`, `ao.acusar` e `ao.comprar` dão `pagina: 2`), escrito por eventos.
O navio-fantasma tem sempre `tipo:'fantasma'`, `visual.chamineTorta: true`, e nomes *Elisa*, *Ilesa*, *Alise*, *Elias*, com bandeiras diferentes a cada passagem.

Marcas criadas pelo roteiro: `tonelagem_sim`, `tonelagem_nao`, `forca_sim`, `forca_nao`, `barometro_*`, `contrato_*`, `lia_exclusiva`.
