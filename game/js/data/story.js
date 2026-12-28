// =====================================================================================
// A Chama de Lumen — HISTÓRIA (personagens, itens, scripts e créditos)
// Equipe HISTÓRIA/FASES. Contrato: game/SPEC.md, seção 5. Verificação: node game/tools/validate.js
//
// DECISÕES (pontos ambíguos do SPEC e combinados com o motor):
//  1. O jogo começa DENTRO da casa da Vó Tereza (START.map = 'tereza_house'), não no mapa 'village'.
//  2. Flags de progresso são sempre setadas explicitamente pelos scripts (o motor não cria flags de item):
//       pipo_joined   Pipo começa a seguir a Lia (setada no intro, antes da 1ª fala dele)
//       intro_done · hammer_quest · nino_hint · hammer_found · has_sword (abre a porteira do bosque)
//       juca_key · forest_ambush · got_green · green_return_seen · cave_seen · got_blue · cave_return_seen
//       truth_told (libera o barco da Mira) · vesper_appears / vesper_gone (Vesper nas ruínas)
//       got_gold (abre o selo do farol) · tower_seen · boss_intro (once do trigger da arena)
//     Condições `req`/`not` de talk podem usar flags OU itens (o motor aceita os dois), mas showIf/hideIf
//     e gates/selos usam só flags — por isso existem got_green/got_blue/got_gold além dos itens.
//  3. Ida e volta das Ruínas de Solara é de BARCO: falar com a Mira (no píer da vila e no cais das ruínas)
//     roda um script com `warp`. Warps por script não rodam o `enter` do destino; por isso o capítulo III
//     começa dentro de SCRIPTS.boat_go e a volta com a brasa dourada é comentada em SCRIPTS.boat_back.
//  4. A arena (lighthouse_top) é de mão única: não há warp de volta (durante a luta o motor bloqueia warps
//     e, vencido o chefe, rolam os créditos). É a única exceção à regra "toda saída tem volta".
//  5. Arena: o trigger (once 'boss_intro') cobre o tile de chegada, então dispara assim que a Lia sobe.
//     Como o motor salva ao entrar no mapa, morrer repete esse diálogo curto (4 falas). Se a flag
//     'boss_intro' estiver salva por algum motivo, o `enter` do mapa roda 'boss_reenter' (1 fala + boss_start).
//  6. Vesper humano na cena final: npc id 'vesper' em (10,4) com showIf 'boss_defeated' (flag do motor);
//     boss_defeated ainda faz {op:'show', who:'vesper'} por garantia.
//  7. 'aurora' existe em CHARACTERS só para dar nome às falas de lembrança; ela não tem retrato (portrait:
//     null) nem entidade no mapa. Os aldeões (cida, ze, ivo, rosa) usam o retrato 'villager'.
//  8. O martelo do Bento não é item (o SPEC não tem esse id): ele está "dentro" do baú do cemitério, que dá
//     uma poção e roda 'found_hammer' (flag hammer_found). Funciona em qualquer ordem.
//  9. Chaves: cada dungeon tem exatamente o número de chaves que tem de portas, e toda porta está no caminho
//     obrigatório, numa sequência sem atalhos — não existe ordem de uso de chave que trave o jogo.
// 10. Puzzles de placa: todo grupo tem pedras suficientes (ou pedras + a própria heroína em uma placa);
//     a simulação em validate.js resolve cada um empurrando pedras de verdade.
// =====================================================================================

window.STORY = {
  START: { map: 'tereza_house', x: 3, y: 4, dir: 'right', script: 'intro' },

  CHARACTERS: {
    hero:   { name: 'Lia', portrait: 'hero' },
    pipo:   { name: 'Pipo', portrait: 'pipo' },
    tereza: { name: 'Vó Tereza', portrait: 'tereza' },
    bento:  { name: 'Bento', portrait: 'bento' },
    mira:   { name: 'Mira', portrait: 'mira' },
    juca:   { name: 'Juca', portrait: 'juca' },
    nino:   { name: 'Nino', portrait: 'nino' },
    vesper: { name: 'Vesper', portrait: 'vesper' },
    aurora: { name: 'Aurora', portrait: null },
    cida:   { name: 'Dona Cida', portrait: 'villager' },
    ze:     { name: 'Seu Zé', portrait: 'villager' },
    ivo:    { name: 'Seu Ivo', portrait: 'villager' },
    rosa:   { name: 'Dona Rosa', portrait: 'villager' },
  },

  ITEMS: {
    lantern:         { name: 'Lanterna de Latão', desc: 'Velha, amassada e quentinha. Aperte X para iluminar e acender braseiros.', icon: 'lantern' },
    sword:           { name: 'Espada do Bento', desc: 'Leve, firme, com o seu nome no cabo. Aperte Z para atacar.', icon: 'sword' },
    potion:          { name: 'Chá de Orvalho', desc: 'Receita da Vó. Aperte C para recuperar 3 corações.', icon: 'potion' },
    key:             { name: 'Chave Pequena', desc: 'Abre uma porta trancada deste lugar.', icon: 'key' },
    heart_container: { name: 'Coração de Âmbar', desc: 'Seu coração ficou mais forte: +1 coração!', icon: 'heart_full' },
    ember_green:     { name: 'Brasa Verde', desc: 'A chama da coragem. Agora a lanterna (X) queima espinheiros.', icon: 'ember_green' },
    ember_blue:      { name: 'Brasa Azul', desc: 'A chama da lembrança. Longe de braseiros, X dispara um raio de luz.', icon: 'ember_blue' },
    ember_gold:      { name: 'Brasa Dourada', desc: 'A chama da esperança. Seu raio agora quebra escudos de sombra.', icon: 'ember_gold' },
  },

  AREA_NAMES: {
    tereza_house: 'Casa da Vó Tereza', village: 'Vila Orvalho', bento_forge: 'Forja do Bento',
    forest: 'Bosque dos Sussurros', forest_shrine: 'Santuário Verde',
    cave_1: 'Gruta do Eco', cave_2: 'Gruta do Eco — Lago Fundo',
    ruins_outer: 'Ruínas de Solara', ruins_temple: 'Templo do Sol',
    lighthouse_1: 'Farol Antigo — Térreo', lighthouse_2: 'Farol Antigo — Escadaria', lighthouse_top: 'Topo do Farol',
  },

  SCRIPTS: {
    // ------------------------------------------------------------------ PRÓLOGO
    intro: [
      { op: 'wait', t: 0.8 },
      { op: 'say', who: null, text: 'Vila Orvalho. Uma noite de outono, pouco antes da meia-noite.' },
      { op: 'emote', who: 'tereza', e: '!' },
      { op: 'move', who: 'tereza', path: 'LLL' },
      { op: 'say', who: 'tereza', text: 'Lia! Acorda, minha flor! O farol... o farol apagou!' },
      { op: 'emote', who: 'hero', e: '?' },
      { op: 'say', who: 'hero', text: 'Hã? O farol nunca apaga, vó. Você mesma diz isso todo santo dia.' },
      { op: 'say', who: 'tereza', text: 'Pois apagou. E olha pela janela: uma névoa cinza tá subindo do mar. Por onde ela passa, as cores somem.' },
      { op: 'say', who: 'tereza', text: 'Eu vi alguém de capa roxa descendo do farol. Ele levou a Lumen, a chama que mora lá há cem anos.' },
      { op: 'say', who: 'hero', text: 'Quem é que rouba uma chama?! Isso nem cabe no bolso!' },
      { op: 'say', who: 'tereza', text: 'Alguém que eu conheci há muito tempo... Não importa agora. Toma, isso é pra você.' },
      { op: 'give', item: 'lantern' },
      { op: 'say', who: 'tereza', text: 'Essa lanterna é antiga e muito querida. Cuida bem dela.' },
      { op: 'sfx', id: 'ember' },
      { op: 'flash' },
      { op: 'shake', t: 0.3 },
      { op: 'flag', set: 'pipo_joined' },
      { op: 'say', who: 'pipo', text: 'AI, AI, AI! Que escuro! Cadê a lente? Cadê a chama? Cadê EU?!' },
      { op: 'emote', who: 'hero', e: '!' },
      { op: 'say', who: 'hero', text: 'Uma mosca... falante?' },
      { op: 'emote', who: 'pipo', e: '!' },
      { op: 'say', who: 'pipo', text: 'MOSCA?! Eu sou um vagalume! Quer dizer, uma faísca. A última faísca da Lumen! Meu nome é Pipo. Muito prazer, eu acho.' },
      { op: 'say', who: 'pipo', text: 'Quando o homem de capa partiu a chama, eu fugi e me escondi na lanterna mais quentinha que encontrei.' },
      { op: 'say', who: 'pipo', text: 'Ele quebrou a Lumen em três brasas e escondeu cada uma num santuário. Eu sinto elas: uma verde, uma azul e uma dourada.' },
      { op: 'say', who: 'tereza', text: 'Sem o farol, os barcos não acham o caminho de casa. E essa névoa... não é névoa comum.' },
      { op: 'say', who: 'hero', text: 'Então eu vou buscar as brasas. Eu sou aprendiz de faroleira, não sou? Esse é o meu trabalho.' },
      { op: 'say', who: 'tereza', text: 'Teimosa igual ao seu avô. Tá bom. Mas não sai pro mato sem uma espada. Passa na forja do Bento.' },
      { op: 'say', who: 'pipo', text: 'E a brasa verde tá chamando lá do Bosque dos Sussurros. Eu odeio bosque. Tem bicho, tem escuro, tem bicho no escuro.' },
      { op: 'flag', set: 'intro_done' },
      { op: 'banner', text: 'A Chama de Lumen', sub: 'Prólogo — Vila Orvalho' },
    ],

    tereza_idle: [
      { op: 'say', who: 'tereza', text: 'A forja do Bento fica a oeste da praça. Ele te arranja uma espada, nem que seja uma colher bem afiada.' },
      { op: 'say', who: 'tereza', text: 'E leva o Pipo junto. Uma luzinha a mais nunca fez mal a ninguém.' },
    ],
    tereza_sword: [
      { op: 'say', who: 'tereza', text: 'Essa espada... o Bento tava fazendo pro seu aniversário. Ele chorou quando te deu, né? Ele sempre chora.' },
      { op: 'say', who: 'tereza', text: 'O bosque fica ao norte, depois da porteira do Seu Zé. Volta inteira, ouviu?' },
    ],
    tereza_green: [
      { op: 'say', who: 'tereza', text: 'A brasa verde! Dá pra ver um pouquinho de cor voltando nas plantas da janela.' },
      { op: 'say', who: 'pipo', text: 'Ela disse "um pouquinho". Vamos fingir que ela disse "muita".' },
      { op: 'say', who: 'tereza', text: 'A azul tá na Gruta do Eco, embaixo do penhasco? A entrada fica na praia, a leste do píer. Cuidado lá dentro.' },
    ],
    truth: [
      { op: 'music', id: 'sad' },
      { op: 'say', who: 'tereza', text: 'Você voltou... e com a brasa azul. Senta aqui, Lia. Tem uma coisa que eu devia ter te contado há muito tempo.' },
      { op: 'say', who: 'tereza', text: 'Antes de você nascer, eu tinha dois aprendizes no farol. Um menino chamado Vesper e a irmã dele, Aurora.' },
      { op: 'say', who: 'hero', text: 'Vesper... o homem de capa?' },
      { op: 'say', who: 'tereza', text: 'Ele mesmo. A Aurora era a alegria daquele farol. Ria alto, cantava desafinado e roubava meus biscoitos.' },
      { op: 'say', who: 'tereza', text: 'Numa noite de tempestade, o pai deles não voltou da pesca. A Aurora pegou o barquinho e foi atrás dele.' },
      { op: 'say', who: 'tereza', text: 'Eu tinha passado três noites acordada cuidando da lente. Sentei só um minutinho pra descansar os olhos...' },
      { op: 'say', who: 'tereza', text: 'Quando acordei, a chama tinha apagado. O pai voltou de manhã, guiado pelas estrelas. A Aurora, não.' },
      { op: 'emote', who: 'hero', e: '...' },
      { op: 'say', who: 'tereza', text: 'O Vesper ficou dias no penhasco olhando o mar. Depois foi embora sem dizer uma palavra. Eu nunca me perdoei.' },
      { op: 'say', who: 'tereza', text: 'Essa lanterna que te dei... era dela. Guardei todos esses anos, esperando alguém que merecesse carregar.' },
      { op: 'say', who: 'pipo', text: 'Então ele não odeia a luz. Ele odeia ter ficado no escuro, esperando.' },
      { op: 'say', who: 'hero', text: 'Não foi culpa sua, vó. Você era uma pessoa só cuidando de uma vila inteira.' },
      { op: 'say', who: 'tereza', text: 'Talvez. Mas a culpa que a gente escolhe carregar é a que pesa mais, minha flor.' },
      { op: 'say', who: 'hero', text: 'Eu vou trazer a Lumen de volta. E o Vesper também, se ele deixar.' },
      { op: 'say', who: 'tereza', text: 'A última brasa está nas Ruínas de Solara, do outro lado da enseada. A Mira sabe chegar lá de barco.' },
      { op: 'say', who: 'tereza', text: 'Leva esse chá. E volta. Eu não aguento perder mais ninguém pro mar.' },
      { op: 'give', item: 'potion' },
      { op: 'flag', set: 'truth_told' },
      { op: 'music', id: 'village' },
    ],
    tereza_after_truth: [
      { op: 'say', who: 'tereza', text: 'A Mira tá no píer, esperando você. Ela jura que o barco dela é o mais rápido da vila. O Seu Ivo discorda.' },
    ],
    tereza_gold: [
      { op: 'say', who: 'tereza', text: 'A brasa dourada... sinto o calor dela daqui. O selo do farol vai reconhecer essa luz, Lia.' },
      { op: 'say', who: 'tereza', text: 'Se encontrar o Vesper lá em cima... diz pra ele que eu sinto muito. Que eu sinto muito todos os dias.' },
      { op: 'say', who: 'hero', text: 'Diz você mesma, vó. Eu vou trazer ele pra casa.' },
    ],

    bento_intro: [
      { op: 'say', who: 'bento', text: 'LIA! Ainda bem que você chegou! Eu vi o farol apagar e quase derrubei a bigorna no pé!' },
      { op: 'say', who: 'hero', text: 'Bento, eu preciso de uma espada. Vou atrás de quem roubou a chama.' },
      { op: 'say', who: 'bento', text: 'Uma espada? Eu tava terminando uma justamente... quer dizer, NÃO tava fazendo nada. Nadinha. Surpresa nenhuma.' },
      { op: 'say', who: 'bento', text: 'Só falta acertar o fio, mas o meu martelo sumiu! Deixei ele bem aqui e agora... nada.' },
      { op: 'say', who: 'bento', text: 'E o Nino passou por aqui assobiando. Quando aquele menino assobia, alguma coisa some. É lei da natureza.' },
      { op: 'flag', set: 'hammer_quest' },
    ],
    bento_wait: [
      { op: 'say', who: 'bento', text: 'Nada do martelo? Aperta o Nino, ele tá na praça. E pergunta pro povo: aquele menino não passa despercebido.' },
    ],
    bento_sword: [
      { op: 'say', who: 'bento', text: 'MEU MARTELO! Onde tava? No cemitério?! Aquele pestinha... Espera aqui. É rapidinho.' },
      { op: 'sfx', id: 'hit' },
      { op: 'wait', t: 0.4 },
      { op: 'sfx', id: 'hit' },
      { op: 'wait', t: 0.4 },
      { op: 'sfx', id: 'hit' },
      { op: 'shake', t: 0.2 },
      { op: 'wait', t: 0.6 },
      { op: 'say', who: 'bento', text: 'Pronto. Eu ia te dar no seu aniversário de quinze anos, semana que vem. Mas o mundo não quis esperar.' },
      { op: 'give', item: 'sword' },
      { op: 'flag', set: 'has_sword' },
      { op: 'say', who: 'bento', text: 'Ai, não. Tô chorando de novo. É a fumaça da forja. É a fumaça.' },
      { op: 'say', who: 'pipo', text: 'Não tem fumaça nenhuma.' },
      { op: 'say', who: 'bento', text: 'TEM SIM. Vai, Lia. O Seu Zé já pode abrir a porteira do bosque pra você.' },
    ],
    bento_idle: [
      { op: 'say', who: 'bento', text: 'Lembra: golpe curto, passo firme, e se der medo, corre. Correr também é técnica.' },
    ],
    bento_green: [
      { op: 'say', who: 'bento', text: 'Soube que você enfrentou um monte de gelecas! A espada aguentou? Claro que aguentou. Fui eu que fiz.' },
      { op: 'emote', who: 'bento', e: '♥' },
    ],
    bento_gold: [
      { op: 'say', who: 'bento', text: 'O farol, Lia. A vila inteira tá olhando pra ele. Vai lá e acende. Eu vou ficar aqui chorando de orgulho. Já tô.' },
    ],

    found_hammer: [
      { op: 'if', flag: 'hammer_quest',
        then: [{ op: 'say', who: 'hero', text: 'Embaixo da poção tem um martelo pesado, com "BENTO" gravado no cabo. Achei, seu pestinha!' }],
        else: [{ op: 'say', who: 'hero', text: 'Embaixo da poção tem um martelo pesado, com "BENTO" gravado no cabo. O que isso faz aqui?' }] },
      { op: 'say', who: 'pipo', text: 'Esconder martelo em cemitério. Esse menino vai longe. Provavelmente fugindo do Bento.' },
      { op: 'flag', set: 'hammer_found' },
    ],

    nino_intro: [
      { op: 'say', who: 'nino', text: 'Lia! Lia! O farol apagou! Foi muito legal! Quer dizer, muito triste. Mas o barulho foi legal.' },
      { op: 'say', who: 'nino', text: 'Que vagalume é esse? Ele morde? Posso ficar com ele?' },
      { op: 'say', who: 'pipo', text: 'NÃO! Ninguém fica comigo! Quer dizer, eu fico comigo. Ah, você entendeu.' },
    ],
    nino_hint: [
      { op: 'say', who: 'hero', text: 'Nino. Cadê o martelo do Bento?' },
      { op: 'say', who: 'nino', text: 'Martelo? Que martelo? Eu nem sei o que é martelo. É de comer?' },
      { op: 'emote', who: 'hero', e: '...' },
      { op: 'say', who: 'nino', text: 'Tá bom, tá bom! Eu escondi pra ele parar de martelar enquanto eu tento dormir!' },
      { op: 'say', who: 'nino', text: 'Tá num lugar onde todo mundo dorme pra sempre e ninguém ronca. Adivinha! E não é a casa da sua avó.' },
      { op: 'flag', set: 'nino_hint' },
    ],
    nino_found: [
      { op: 'say', who: 'nino', text: 'Você achou?! Não conta pro Bento que fui eu. Ele já sabe? ...Ele sempre sabe.' },
    ],
    nino_sword: [
      { op: 'say', who: 'nino', text: 'UMA ESPADA DE VERDADE! Me empresta? Só um pouquinho? Eu devolvo inteira. Quase inteira.' },
    ],
    nino_green: [
      { op: 'say', who: 'nino', text: 'Meu pião era vermelho, ficou cinza com a névoa e agora tá meio rosinha. Isso é bom, né?' },
    ],
    nino_truth: [
      { op: 'say', who: 'nino', text: 'A Mira vai te levar de barco! Eu também quero ir! ...Minha mãe disse que não. Ela nem sabe o que eu ia perguntar.' },
    ],
    nino_gold: [
      { op: 'say', who: 'nino', text: 'Quando o farol acender, eu vou fazer o maior barulho do mundo. Já tô treinando: AAAAAAAAAAAH!' },
      { op: 'emote', who: 'nino', e: '!' },
    ],

    cida_intro: [
      { op: 'say', who: 'cida', text: 'Ai, Lia, a roupa do varal ficou toda cinza! Não é sujeira, é a névoa. Esfreguei e a cor não volta!' },
    ],
    cida_hint: [
      { op: 'say', who: 'cida', text: 'O Nino? Passou correndo pro cemitério, a oeste, carregando uma coisa pesada e rindo sozinho.' },
      { op: 'say', who: 'cida', text: 'Menino que ri sozinho perto de cemitério ou aprontou ou viu assombração. Os dois são ruins.' },
    ],
    cida_sword: [
      { op: 'say', who: 'cida', text: 'Uma espada! Sua avó vai ficar orgulhosa e preocupada. Nessa ordem, mas bem pertinho uma da outra.' },
    ],
    cida_blue: [
      { op: 'say', who: 'cida', text: 'Olha o meu varal! O lençol azul voltou a ser azul! Você tá fazendo um trabalho bonito, menina.' },
    ],
    cida_gold: [
      { op: 'say', who: 'cida', text: 'O céu tá ficando cor de ouro lá pro lado do farol. Vai, Lia. A vila inteira tá torcendo.' },
    ],

    ze_intro: [
      { op: 'say', who: 'ze', text: 'Porteira fechada, ordem da Tereza: ninguém entra no bosque sem ter com que se defender.' },
      { op: 'say', who: 'ze', text: 'Arranja uma espada com o Bento, na forja a oeste da praça. Aí a gente conversa.' },
    ],
    ze_hint: [
      { op: 'say', who: 'ze', text: 'Martelo? Hmm. O Nino veio aqui mais cedo perguntar qual é o lugar mais silencioso da vila. Achei estranho.' },
    ],
    ze_open: [
      { op: 'say', who: 'ze', text: 'Com essa espada aí, pode passar. A porteira tá aberta. Volta antes do jantar, que a sua avó me mata.' },
    ],
    ze_green: [
      { op: 'say', who: 'ze', text: 'Voltou do bosque inteira! Até as árvores da trilha tão mais verdes. Juro que tão cochichando o seu nome.' },
    ],
    ze_gold: [
      { op: 'say', who: 'ze', text: 'Trinta anos guardando essa porteira e nunca vi o farol tão triste. Vai lá e acorda ele, menina.' },
    ],

    ivo_intro: [
      { op: 'say', who: 'ivo', text: 'Trinta anos pescando aqui e nunca vi um mar desses. Cinza feito sopa de pedra. Os peixes sumiram tudo.' },
    ],
    ivo_hint: [
      { op: 'say', who: 'ivo', text: 'O Nino? Vi ele pulando a cerca do cemitério com um martelo. Achei que ia pregar alguma placa. Ingenuidade minha.' },
    ],
    ivo_green: [
      { op: 'say', who: 'ivo', text: 'A névoa recuou um pouquinho da praia. Pouquinho, mas eu sei medir o mar. Continua, Lia.' },
    ],
    ivo_truth: [
      { op: 'say', who: 'ivo', text: 'A Mira vai te levar pra Solara? Aquela menina rema melhor que eu. Não conta pra ninguém que eu disse isso.' },
    ],
    ivo_gold: [
      { op: 'say', who: 'ivo', text: 'Hoje os barcos voltam pra casa. Eu sinto no vento. E o vento nunca mente pra pescador velho.' },
    ],

    rosa_intro: [
      { op: 'say', who: 'rosa', text: 'Moro do lado do farol há quarenta anos. É a primeira vez que durmo no escuro. Quer dizer, que tento.' },
    ],
    rosa_green: [
      { op: 'say', who: 'rosa', text: 'A Tereza tá diferente, Lia. Fica olhando pro mar como quem espera alguém. Dá um abraço nela por mim.' },
    ],
    rosa_blue: [
      { op: 'say', who: 'rosa', text: 'Sua avó viu a luz azul subindo da praia e foi pra casa chorando. Vai falar com ela, menina.' },
    ],
    rosa_gold: [
      { op: 'say', who: 'rosa', text: 'O selo do farol tá brilhando! Brilhando! Eu vi! Corre, menina, antes que eu desmaie de emoção.' },
    ],

    mira_intro: [
      { op: 'say', who: 'mira', text: 'Ei, aprendiz de faroleira. Seu farol apagou, meus peixes se perderam e o mar tá cinza. Ótima noite, né?' },
      { op: 'say', who: 'mira', text: 'Se vai atrás da chama, começa pelo bosque. A trilha fica ao norte da vila, depois da porteira do Seu Zé.' },
      { op: 'say', who: 'mira', text: 'Ele não deixa ninguém passar desarmado. Nem eu, que já derrubei um caranguejo com um remo.' },
    ],
    mira_sword: [
      { op: 'say', who: 'mira', text: 'Espada nova? Bonita. Quase tão bonita quanto o meu remo.' },
      { op: 'say', who: 'mira', text: 'No bosque mora o Juca, um eremita que fala por enigmas. Se ele oferecer cogumelo, recusa. Confia em mim.' },
    ],
    mira_green: [
      { op: 'say', who: 'mira', text: 'Você trouxe a brasa verde! A água do píer já tá menos cinza.' },
      { op: 'say', who: 'pipo', text: 'Lia, a azul tá aqui pertinho... embaixo do penhasco! Na Gruta do Eco!' },
      { op: 'say', who: 'mira', text: 'A entrada da gruta tá coberta de espinheiro há anos. Fogo comum não queima. Mas a sua lanterna agora...' },
      { op: 'say', who: 'mira', text: 'Fica na praia, a leste daqui. Se ouvir alguém repetindo tudo o que você diz, é só o eco. Acho.' },
    ],
    mira_blue: [
      { op: 'say', who: 'mira', text: 'A brasa azul! Mas a sua avó tá te procurando, Lia. Ela parecia... pesada. Vai falar com ela primeiro.' },
    ],
    mira_boat: [
      { op: 'choice', who: 'mira', text: 'A Vó Tereza me contou. Quer ir pras Ruínas de Solara? Meu barco é pequeno, mas é rápido.',
        options: [{ text: 'Bora!', script: 'boat_go' }, { text: 'Ainda não', script: 'boat_wait' }] },
    ],
    boat_wait: [
      { op: 'say', who: 'mira', text: 'Tá. Eu espero. Sou boa em esperar. Sou pescadora.' },
    ],
    boat_go: [
      { op: 'say', who: 'mira', text: 'Segura firme e não balança. E o vagalume não pode vomitar luz no meu barco.' },
      { op: 'say', who: 'pipo', text: 'Eu NUNCA vomitei luz! ...Foi uma vez só.' },
      { op: 'fade', out: true, t: 0.8 },
      { op: 'warp', map: 'ruins_outer', x: 20, y: 33, dir: 'up' },
      { op: 'wait', t: 0.5 },
      { op: 'fade', out: false, t: 0.8 },
      { op: 'banner', text: 'Capítulo III', sub: 'A Brasa Dourada' },
      { op: 'say', who: 'mira', text: 'Ruínas de Solara. Dizem que a primeira chama do farol veio daqui. Eu fico com o barco. Grita se precisar.' },
      { op: 'say', who: 'pipo', text: 'A brasa dourada tá no templo, lá no alto. Dá pra sentir daqui: quentinha feito pão saindo do forno.' },
    ],
    mira_ruins: [
      { op: 'if', flag: 'got_gold',
        then: [{ op: 'say', who: 'mira', text: 'Você pegou! Tá brilhando que nem um farolzinho.' }],
        else: [{ op: 'say', who: 'mira', text: 'Já quer voltar? Eu te levo. Mas a brasa ainda tá lá no templo, né?' }] },
      { op: 'choice', who: 'mira', text: 'Voltar pra Vila Orvalho?',
        options: [{ text: 'Vamos', script: 'boat_back' }, { text: 'Ainda não', script: 'boat_wait' }] },
    ],
    boat_back: [
      { op: 'fade', out: true, t: 0.8 },
      { op: 'warp', map: 'village', x: 21, y: 30, dir: 'up' },
      { op: 'wait', t: 0.5 },
      { op: 'fade', out: false, t: 0.8 },
      { op: 'if', flag: 'got_gold',
        then: [
          { op: 'say', who: 'pipo', text: 'Olha o farol, Lia! O selo da porta tá brilhando. Ele reconheceu a brasa dourada!' },
          { op: 'say', who: 'hero', text: 'Então é hoje. Vamos subir.' },
        ],
        else: [] },
      { op: 'say', who: 'mira', text: 'Chegamos. Quando quiser ir pra Solara, é só falar comigo.' },
    ],

    village_after_forest: [
      { op: 'say', who: 'pipo', text: 'Olha, Lia! As flores da trilha tão ficando coloridas de novo. Pouquinho, mas tão!' },
      { op: 'say', who: 'hero', text: 'A brasa azul tá perto do mar. Vamos falar com a Mira, lá no píer.' },
      { op: 'flag', set: 'green_return_seen' },
    ],
    village_after_cave: [
      { op: 'say', who: 'pipo', text: 'Lia, a Vó Tereza ficou na janela a noite inteira. Ela viu a luz azul subindo da gruta.' },
      { op: 'say', who: 'hero', text: 'Eu preciso falar com ela. Agora.' },
      { op: 'flag', set: 'cave_return_seen' },
    ],

    // ------------------------------------------------------------------ BOSQUE DOS SUSSURROS
    forest_enter: [
      { op: 'banner', text: 'Capítulo I', sub: 'A Brasa Verde' },
      { op: 'say', who: 'pipo', text: 'Tá escutando? As árvores tão cochichando. Isso é normal? Me diz que isso é normal.' },
      { op: 'say', who: 'hero', text: 'É só o vento, Pipo.' },
      { op: 'say', who: 'pipo', text: 'O vento não fala "olha a faísca gordinha". Eu ouvi. Eu OUVI.' },
      { op: 'flag', set: 'forest_seen' },
    ],
    juca_riddle: [
      { op: 'say', who: 'juca', text: 'Ora, ora. Uma faroleira sem farol e uma faísca sem fogueira. O bosque anda recebendo visitas estranhas.' },
      { op: 'say', who: 'hero', text: 'Seu Juca? Preciso chegar no santuário do bosque, mas tem uma porta trancada no caminho.' },
      { op: 'say', who: 'juca', text: 'Tenho a chave. Achei dentro de um cogumelo. Ou o cogumelo achou ela dentro de mim. Os detalhes se perdem.' },
      { op: 'choice', who: 'juca', text: 'Mas chave se ganha com resposta. O que é que, quanto mais se tira, maior fica?',
        options: [{ text: 'Um buraco', script: 'juca_ans_hole' }, { text: 'Um cogumelo', script: 'juca_ans_mush' }, { text: 'A paciência', script: 'juca_ans_pat' }] },
      { op: 'give', item: 'key' },
      { op: 'flag', set: 'juca_key' },
      { op: 'say', who: 'juca', text: 'Três fogos acordam a pedra que dorme, ao norte. Um no oeste, um na água e um onde o caminho dá a volta.' },
    ],
    juca_ans_hole: [
      { op: 'say', who: 'juca', text: 'Um buraco! Esperta igual à outra menina que passava por aqui com a Tereza, muitos anos atrás.' },
    ],
    juca_ans_mush: [
      { op: 'say', who: 'juca', text: 'Cogumelo? Quanto mais se tira, mais triste eu fico. Errado, mas gostei da intenção.' },
    ],
    juca_ans_pat: [
      { op: 'say', who: 'juca', text: 'A paciência... Pelo jeito que você me olha, faz todo o sentido. Toma, antes que ela acabe.' },
    ],
    juca_idle: [
      { op: 'say', who: 'juca', text: 'Cogumelo assado? Não? Mais pra mim. Os três fogos, menina: oeste, água, e onde o caminho dá a volta.' },
    ],
    juca_after: [
      { op: 'say', who: 'juca', text: 'O bosque respira melhor. Os cogumelos voltaram a brilhar. Eu também, um pouquinho.' },
      { op: 'say', who: 'juca', text: 'O moço de capa roxa passou por aqui. Chorava baixinho. Quem chora assim ainda tem conserto.' },
    ],
    shrine_ambush: [
      { op: 'say', who: 'pipo', text: 'Lia, olha lá no altar! A brasa verde!' },
      { op: 'flag', set: 'forest_ambush' },
      { op: 'shake', t: 0.4 },
      { op: 'say', who: 'pipo', text: '...e olha em volta. GELECAS! Muitas gelecas! Eu avisei que tinha bicho!' },
      { op: 'say', who: 'hero', text: 'E a grade do altar tá fechada. Aposto que essas pedras e placas têm alguma coisa a ver com isso.' },
    ],
    got_green_scene: [
      { op: 'say', who: 'pipo', text: 'A brasa verde! Ela tá quentinha... e tá mostrando alguma coisa. Lia, olha!' },
      { op: 'flash' },
      { op: 'music', id: 'sad' },
      { op: 'say', who: null, text: 'Uma lembrança arde dentro da brasa: o farol aceso, muitos anos atrás. Dois irmãos riem na escada.' },
      { op: 'say', who: 'vesper', text: '(voz de menino) Aurora, desce daí! Se a dona Tereza te pega mexendo na lente, a gente tá frito!' },
      { op: 'say', who: 'aurora', text: 'Relaxa, Vesper! Um dia eu vou ser faroleira. Aí você vai ter que me obedecer!' },
      { op: 'flash' },
      { op: 'music', id: 'forest' },
      { op: 'say', who: 'hero', text: 'Aquela menina tava segurando uma lanterna de latão. A MINHA lanterna.' },
      { op: 'say', who: 'pipo', text: 'E o menino tinha o mesmo cabelo prateado do homem de capa...' },
      { op: 'say', who: 'pipo', text: 'Ah! A brasa verde deu força pra sua lanterna: agora ela queima espinheiros!' },
      { op: 'say', who: 'pipo', text: 'E eu sinto a azul: embaixo do penhasco, perto do píer da Mira. Vamos voltar pra vila!' },
      { op: 'flag', set: 'got_green' },
    ],

    // ------------------------------------------------------------------ GRUTA DO ECO
    cave_enter: [
      { op: 'banner', text: 'Capítulo II', sub: 'A Brasa Azul' },
      { op: 'say', who: 'hero', text: 'Olá?' },
      { op: 'say', who: null, text: '...olá... olá... lá...' },
      { op: 'say', who: 'pipo', text: 'Tá vendo? Tem alguém imitando a gente. Isso é muito mal-educado.' },
      { op: 'say', who: 'hero', text: 'É o eco, Pipo. E tá escuro: fica pertinho de mim, a sua luz ajuda.' },
      { op: 'say', who: 'pipo', text: 'Pertinho? Eu vou ficar GRUDADO.' },
      { op: 'flag', set: 'cave_seen' },
    ],
    got_blue_scene: [
      { op: 'say', who: 'pipo', text: 'A brasa azul! Ela é fria e quente ao mesmo tempo. Que nem abraço de avó em dia de chuva.' },
      { op: 'flash' },
      { op: 'music', id: 'sad' },
      { op: 'say', who: null, text: 'Outra lembrança: noite de tempestade. Uma menina empurra um barquinho para o mar revolto.' },
      { op: 'say', who: 'aurora', text: 'Vesper, o pai não voltou! Eu vou buscar ele. O farol me guia de volta, ele sempre guia!' },
      { op: 'say', who: 'vesper', text: 'Aurora, espera! AURORA!' },
      { op: 'say', who: null, text: 'No alto do penhasco, a luz do farol pisca... pisca... e se apaga.' },
      { op: 'flash' },
      { op: 'music', id: 'cave' },
      { op: 'say', who: 'hero', text: 'O farol apagou naquela noite. Igualzinho a hoje.' },
      { op: 'say', who: 'pipo', text: 'Lia... acho que a sua avó conhece essa história. Acho que ela sabe de tudo.' },
      { op: 'say', who: 'pipo', text: 'E a brasa azul deu um presente: aperte X longe de um braseiro e a lanterna dispara um raio de luz!' },
      { op: 'say', who: 'pipo', text: 'Tem um orb lá no meio do lago. Um raio bem dado do caminho de pedra e aposto que a grade do atalho abre.' },
      { op: 'flag', set: 'got_blue' },
    ],

    // ------------------------------------------------------------------ RUÍNAS DE SOLARA
    vesper_ruins: [
      { op: 'flag', set: 'vesper_appears' },
      { op: 'emote', who: 'hero', e: '!' },
      { op: 'say', who: 'vesper', text: 'Então é você. A aprendiz nova da Tereza, carregando as minhas brasas por aí.' },
      { op: 'say', who: 'hero', text: 'Elas não são suas. A Lumen é da vila inteira. Por que você fez isso, Vesper?' },
      { op: 'say', who: 'vesper', text: 'Porque uma luz que falha é uma mentira. E eu cansei de ver gente acreditando em mentira.' },
      { op: 'say', who: 'vesper', text: 'Essa lanterna na sua cintura... era da Aurora. A Tereza te deu, não deu?' },
      { op: 'say', who: 'hero', text: 'Ela me contou tudo. Ela sente muito. Todos os dias.' },
      { op: 'emote', who: 'vesper', e: '...' },
      { op: 'say', who: 'vesper', text: 'Sentir muito não acende farol nenhum.' },
      { op: 'say', who: 'vesper', text: 'Volta pra casa, menina. O templo é cheio de abismo e escaravelho. Eu não quero ver você cair.' },
      { op: 'say', who: 'pipo', text: 'Ele... ele tá preocupado com a gente?' },
      { op: 'say', who: 'vesper', text: 'Tô cansado. É diferente. Te espero no alto do farol, já que você não vai me ouvir mesmo.' },
      { op: 'move', who: 'vesper', path: 'LLLL' },
      { op: 'sfx', id: 'boss_teleport' },
      { op: 'hide', who: 'vesper' },
      { op: 'flag', set: 'vesper_gone' },
      { op: 'say', who: 'hero', text: 'Ele falou igualzinho à minha avó quando tá com medo de alguma coisa.' },
    ],
    got_gold_scene: [
      { op: 'say', who: 'pipo', text: 'A brasa dourada! É quente que nem o sol! Eu tô ficando dourado também? Me diz que eu tô ficando dourado.' },
      { op: 'flash' },
      { op: 'music', id: 'sad' },
      { op: 'say', who: null, text: 'A última lembrança: um rapaz de cabelo prateado, sozinho no penhasco, contando as luzes dos barcos.' },
      { op: 'say', who: 'vesper', text: 'Quarenta e dois barcos voltaram. Quarenta e dois. Só faltou um, pequeno, azul. Só faltou ela.' },
      { op: 'say', who: null, text: 'Atrás dele, no céu, a primeira estrela da noite brilha bem em cima do mar.' },
      { op: 'flash' },
      { op: 'music', id: 'ruins' },
      { op: 'say', who: 'hero', text: 'Ele ficou esperando uma luz que não veio. Por isso ele odeia o farol.' },
      { op: 'say', who: 'pipo', text: 'Com a brasa dourada, seu raio quebra escudos de sombra. E o selo do farol vai reconhecer essa luz!' },
      { op: 'say', who: 'pipo', text: 'Vamos voltar. A Mira tá esperando no barco.' },
      { op: 'flag', set: 'got_gold' },
    ],

    // ------------------------------------------------------------------ FAROL ANTIGO
    tower_enter: [
      { op: 'banner', text: 'Capítulo IV', sub: 'O Farol Antigo' },
      { op: 'say', who: 'pipo', text: 'Cento e doze degraus. Eu contei uma vez. A gente tem muito tempo livre morando numa lente.' },
      { op: 'say', who: 'hero', text: 'Lá em cima, a Lumen volta pra casa. E o Vesper também.' },
      { op: 'flag', set: 'tower_seen' },
    ],
    boss_intro: [
      { op: 'say', who: 'vesper', text: 'Teimosa igual a ela. A Aurora também nunca sabia a hora de voltar pra casa.' },
      { op: 'say', who: 'hero', text: 'Devolve a Lumen, Vesper. A Aurora queria ser faroleira. Ela ia querer esse farol aceso.' },
      { op: 'say', who: 'vesper', text: 'Não fala dela! Se a luz pode falhar, ninguém mais vai confiar nela. NINGUÉM!' },
      { op: 'say', who: 'pipo', text: 'Ele tá virando SOMBRA! Raio de luz no escudo dele, Lia! E se tudo escurecer, acende os braseiros!' },
      { op: 'shake', t: 0.6 },
      { op: 'flash' },
      { op: 'boss_start' },
    ],
    boss_reenter: [
      { op: 'say', who: 'vesper', text: 'Voltou. Claro que voltou.' },
      { op: 'boss_start' },
    ],
    boss_defeated: [
      { op: 'wait', t: 1.0 },
      { op: 'show', who: 'vesper' },
      { op: 'music', id: 'sad' },
      { op: 'say', who: 'vesper', text: '...Acabou. Pode acender. Eu não tenho força nem pra ter raiva.' },
      { op: 'say', who: 'hero', text: 'Eu não vim te vencer, Vesper. Eu vim te trazer de volta.' },
      { op: 'say', who: 'vesper', text: 'Pra quê? Pra olhar esse mar todo dia e lembrar que a luz falhou com ela?' },
      { op: 'say', who: 'hero', text: 'A luz falhou uma noite. Mas a minha avó nunca mais dormiu direito. Ela ficou acordada por vocês dois.' },
      { op: 'say', who: 'pipo', text: 'Ei... olhem lá em cima. Bem em cima do mar.' },
      { op: 'say', who: null, text: 'No céu limpo, sem névoa, a primeira estrela da noite brilha sozinha sobre o oceano.' },
      { op: 'say', who: 'vesper', text: 'A lanterna do céu. Era assim que a Aurora chamava. Dizia que, se um dia se perdesse, ia seguir a primeira estrela.' },
      { op: 'say', who: 'hero', text: 'Então ela achou a luz dela. Agora a gente acende a nossa, pra todo mundo que ainda tá no mar.' },
      { op: 'emote', who: 'vesper', e: '...' },
      { op: 'say', who: 'vesper', text: 'Ela ia gostar de você. Vocês duas iam me dar um trabalho...' },
      { op: 'say', who: 'vesper', text: 'Acende, Lia. E, se a Tereza deixar... eu volto a limpar o vidro dessa lente. Todo dia.' },
      { op: 'music', id: null },
      { op: 'say', who: 'hero', text: 'Pipo. Vamos pra casa.' },
      { op: 'say', who: 'pipo', text: 'Achei que você nunca ia pedir!' },
      { op: 'sfx', id: 'ember' },
      { op: 'flash' },
      { op: 'shake', t: 0.8 },
      { op: 'wait', t: 0.4 },
      { op: 'flash' },
      { op: 'say', who: null, text: 'As três brasas se juntam na lente. A Lumen desperta, e um facho dourado varre o mar, a vila e o céu inteiro.' },
      { op: 'say', who: 'pipo', text: 'EU TÔ BRILHANDO! A gente tá brilhando! A VILA INTEIRA tá brilhando!' },
      { op: 'say', who: null, text: 'Lá embaixo, os barcos perdidos viram a luz e, um por um, começaram a voltar pra casa.' },
      { op: 'banner', text: 'A Chama de Lumen', sub: 'acesa outra vez' },
      { op: 'fade', out: true, t: 1.5 },
      { op: 'credits' },
    ],
  },

  CREDITS: [
    'A CHAMA DE LUMEN',
    '',
    'Naquela noite, todos os barcos voltaram para casa.',
    '',
    'Vesper voltou a morar no farol.',
    'Ele limpa a lente todas as manhãs, sem reclamar.',
    'Quase sem reclamar.',
    '',
    'A Vó Tereza dormiu uma noite inteira',
    'pela primeira vez em vinte anos.',
    '',
    'O Bento chorou. Claro que chorou.',
    'O Nino fez o maior barulho do mundo.',
    'A Mira pintou o barco de azul',
    'e deu a ele o nome de "Aurora".',
    'O Juca jura que os cogumelos agora',
    'brilham no escuro. Ninguém conferiu.',
    '',
    'E Lia virou faroleira de verdade,',
    'com uma faísca chamada Pipo no ombro.',
    '',
    '',
    '— ELENCO —',
    '',
    'Lia, a aprendiz de faroleira',
    'Pipo, a última faísca da Lumen',
    'Vó Tereza, a faroleira que nunca esqueceu',
    'Vesper, o menino que esperou no penhasco',
    'Aurora, a primeira estrela da noite',
    'Bento, ferreiro e chorão oficial',
    'Mira, a melhor remadora da enseada',
    'Juca, eremita, poeta e cogumelólogo',
    'Nino, especialista em sumir com martelos',
    'Dona Cida, Seu Zé, Seu Ivo e Dona Rosa',
    '',
    '',
    '— EQUIPE —',
    '',
    'Arte, Música, História e Código: Claude',
    '',
    'Pixel por pixel, nota por nota,',
    'tudo feito do zero, com carinho.',
    '',
    '',
    'E OBRIGADO A VOCÊ, QUE JOGOU.',
    'Você foi a luz que faltava nesta história.',
    '',
    'Que nunca falte um farol no seu caminho.',
    '',
    '',
    'FIM',
  ],
};
