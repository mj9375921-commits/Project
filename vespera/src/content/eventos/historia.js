// A espinha da história: 21 dias, em ordem. Formato no CONTRATO.md, seção 7.
// `f` só encurta a escrita de uma Fala; o quarto argumento é a condição para ela aparecer.
const f = (quem, humor, texto, quando) => (quando ? { quem, humor, texto, quando } : { quem, humor, texto });

// ───────────── ATO I: MARÉ (dias 1 a 7) ─────────────
const ATO_1 = [
  {
    id: 'iris_acorda', momento: 'manha', prioridade: 100, quando: { dia: 1 }, lugar: 'gabinete',
    falas: [
      f('narrador', 'neutro', 'Cinco da manhã. Três batidas na porta, todas do mesmo tamanho.'),
      f('iris', 'serio', 'Três coisas. Elias, o Guardião, sumiu há vinte e um dias. Pela lei, hoje assume quem estiver de plantão. Era você. Meus pêsames.'),
      f('iris', 'neutro', 'Íris Quaresma, secretária da Torre há quarenta e um anos. O serviço cabe numa frase: o navio chega e você abaixa a Corrente, ou não abaixa.'),
      f('iris', 'serio', 'O tratado que impede a guerra vence em vinte e uma noites. Até lá, três potências vão lhe telefonar com muita educação. Desconfie da educação.'),
      f('iris', 'neutro', 'Se recusar, a próxima na escala é a Isenta, que é uma gata. Alguma pergunta?'),
    ],
    escolhas: [
      {
        texto: 'O que aconteceu com Elias?', efeitos: { povo: 3, flag: 'iris_sobre_elias', almanaque: 'corrente' },
        resposta: [
          f('iris', 'serio', 'Oficialmente, férias. Mas um homem que perde os óculos três vezes por dia não some tão bem sem ajuda.'),
          f('iris', 'neutro', 'A cidade gosta dele. Vai gostar de saber que você perguntou.'),
        ],
      },
      {
        texto: 'O que eu faço quando não souber o que fazer?', efeitos: { tensao: -3, flag: 'iris_sobre_oficio', almanaque: 'corrente' },
        resposta: [
          f('iris', 'neutro', 'Olhe a bandeira. Depois olhe o registro. Se um desmente o outro, alguém está mentindo. Serve para navio e para visita.'),
          f('iris', 'neutro', 'É uma boa pergunta. Não deixe subir à cabeça.'),
        ],
      },
      {
        texto: 'Quanto paga?', efeitos: { tesouro: 40, flag: 'iris_sobre_salario', almanaque: 'corrente' },
        resposta: [f('iris', 'neutro', 'Pouco, mas em dia. Já adiantei o primeiro mês. O segundo depende de haver mundo.')],
      },
    ],
  },
  {
    id: 'otavio_liga', momento: 'noite', prioridade: 100, quando: { dia: 1 }, lugar: 'telefone',
    falas: [
      f('otavio', 'feliz', '{Meu querido|Minha querida}! Otávio Domingos, primeiro-ministro. Acabo de saber da sua nomeação pela terceira vez. Fiquei comovido nas três.'),
      f('otavio', 'feliz', 'O governo está inteiramente ao seu lado. Um pouco atrás, naturalmente. Do outro lado da praça, para ser exato.'),
      f('otavio', 'serio', 'Só não me peça nada por escrito. Em trinta anos de vida pública, assinei apenas cartões de Natal.'),
      f('otavio', 'neutro', 'Ah, uma bobagem: a gaveta do Elias está emperrada. Não mexa. Sou um sentimental. No mais, conte comigo, em princípio.'),
    ],
    escolhas: [
      {
        texto: 'Em princípio?', efeitos: { povo: 4 },
        resposta: [
          f('otavio', 'surpreso', 'É uma expressão. Quer dizer que sim, até o momento em que passa a querer dizer outra coisa.'),
          f('iris', 'neutro', 'Eu estava na extensão. Contei na padaria. Pediram para eu imitar a voz.'),
        ],
      },
      {
        texto: 'Prefiro florins a princípios.', efeitos: { tesouro: 60, povo: -2 },
        resposta: [f('otavio', 'neutro', 'Florins. Veja, apoio eu tenho em maior quantidade. …Sessenta. E a ideia foi sua, caso alguém pergunte.')],
      },
      {
        texto: 'O que há nessa gaveta?', efeitos: { 'cartas.segredo': 1, flag: 'otavio_gaveta' },
        resposta: [
          f('otavio', 'surpreso', 'Gaveta? Que gaveta? A ligação está péssima.'),
          f('narrador', 'neutro', 'A ligação estava ótima. Você guarda isso para depois.'),
        ],
      },
    ],
  },
  {
    id: 'cassandra_barometro', momento: 'manha', prioridade: 100, quando: { dia: 2 }, lugar: 'gabinete',
    falas: [
      f('cassandra', 'feliz', 'Cassandra Pelágio, embaixadora de Talássia. Subi sem avisar. O aviso sempre estraga a visita.'),
      f('cassandra', 'neutro', 'Trouxe um presente. Um barômetro. Talássia gosta que os amigos saibam quando a pressão vai cair.'),
      f('cassandra', 'serio', 'Este veio de um navio que afundou. Passou a noite avisando e ninguém olhou para a parede.'),
      f('cassandra', 'feliz', 'Eu o poria aqui mesmo, junto da mesa. De perto ele ouve melhor o tempo.'),
    ],
    escolhas: [
      {
        texto: 'Pendurar no gabinete, onde ela sugeriu.', efeitos: { 'rel.tal': 6, flag: 'barometro_gabinete' },
        resposta: [
          f('cassandra', 'feliz', 'Que bom gosto. Quando o ponteiro descer, não se assuste. Telefone.'),
          f('iris', 'neutro', 'Quarenta e um anos aqui e nunca ouvi um barômetro fazer clique.'),
        ],
      },
      {
        texto: 'Pendurar no corredor, para a cidade consultar.', efeitos: { 'rel.tal': 2, povo: 4, flag: 'barometro_corredor' },
        resposta: [
          f('cassandra', 'surpreso', 'No corredor. Que ideia… arejada.'),
          f('iris', 'neutro', 'Às dez já havia fila. Às onze, apostas.'),
        ],
      },
      {
        texto: 'Agradecer e devolver.', efeitos: { 'rel.tal': -5, 'rel.bor': 3, 'rel.mer': 3, flag: 'barometro_recusado' },
        resposta: [
          f('cassandra', 'serio', 'Quase ninguém me devolve presentes. Vou me lembrar disso com carinho.'),
          f('iris', 'neutro', 'Eu ficaria atenta ao carinho.'),
        ],
      },
    ],
  },
  {
    id: 'iris_bilhete', momento: 'noite', prioridade: 100, quando: { dia: 2, flag: 'barometro_gabinete' }, lugar: 'gabinete',
    falas: [
      f('narrador', 'neutro', 'Íris põe um dedo nos lábios e mostra um bilhete: “Abri o barômetro para limpar. Sobrou uma peça. Ela escuta.”'),
      f('iris', 'neutro', 'Que noite agradável, não acha?'),
      f('narrador', 'neutro', 'Segundo bilhete: “Posso arrancar. Ou posso ler em voz alta o regulamento do porto. São novecentas páginas.”'),
    ],
    escolhas: [
      {
        texto: 'Arrancar a peça.', efeitos: { 'rel.tal': -3, 'cartas.segredo': 1, flag: 'barometro_mudo' },
        resposta: [f('iris', 'neutro', 'Pronto. Agora ele só mede o tempo. Guardei a peça: tem o brasão de Talássia gravado. Que gente cuidadosa.')],
      },
      {
        texto: 'Ler o regulamento, desde o começo.', efeitos: { tensao: -4, flag: 'regulamento_lido' },
        resposta: [
          f('iris', 'neutro', 'Capítulo primeiro. Das disposições preliminares. Artigo primeiro…'),
          f('narrador', 'neutro', 'Às três da manhã, num porão de Porto Nereu, um homem de fones começou a chorar.'),
        ],
      },
      {
        texto: 'Elogiar Talássia em voz alta, toda noite.', efeitos: { 'rel.tal': 5, 'rel.bor': -2, 'rel.mer': -2 },
        resposta: [
          f('iris', 'neutro', 'Que marinha elegante, a de Talássia.'),
          f('narrador', 'neutro', 'Ela diz isso com a cara de quem lê uma bula.'),
        ],
      },
    ],
  },
  {
    id: 'gaveta_elias', momento: 'manha', prioridade: 100, quando: { dia: 3 }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'A gaveta do Elias não está emperrada. Está trancada. O primeiro-ministro sabe a diferença, por isso telefonou.'),
      f('iris', 'serio', 'A chave foi com Elias. O alicate ficou.'),
      f('iris', 'neutro', 'Não estou sugerindo nada. Só comento que ele está na sua mesa e pesa meio quilo.'),
    ],
    escolhas: [
      {
        texto: 'Usar o alicate.', efeitos: { pagina: 1, flag: 'carta_elias' }, proximo: 'elias_carta',
        resposta: [f('narrador', 'neutro', 'A madeira reclama e cede. Dentro: um envelope, uma folha timbrada e um biscoito em estado de fóssil.')],
      },
      {
        texto: 'Deixar trancada. O primeiro-ministro pediu.', efeitos: { tesouro: 70, povo: -2, flag: 'gaveta_fechada' },
        resposta: [
          f('otavio', 'feliz', 'Soube da sua delicadeza com a gaveta! Mandei setenta florins para o café. Não pergunte como eu soube.'),
          f('iris', 'serio', 'Vou deixar o alicate onde está. Ele não estraga.'),
        ],
      },
    ],
  },
  {
    id: 'elias_carta', momento: 'chamado', lugar: 'gabinete',
    falas: [
      f('elias', 'neutro', '“A quem estiver de plantão: perdão pela cadeira. A mola da esquerda morde.”'),
      f('elias', 'serio', '“Achei a primeira folha de um papel que tem cinco. Por causa dela não durmo mais aqui. Uma folha é boato. Quatro já são prova.”'),
      f('elias', 'neutro', '“Quando eu sumir, procure-me nas letras. Conte os navios que passam duas vezes. E tenha paciência com o café.”'),
      f('narrador', 'serio', 'A folha tem três selos. “PROTOCOLO CREPÚSCULO, página 1 de 5. Do princípio: as Altas Partes concordam em continuar discordando em público.”'),
      f('iris', 'serio', 'Talássia, Boreal e Meridiana. Não se cumprimentam há cinquenta anos. Pelo visto, escrevem.'),
    ],
    escolhas: [
      {
        texto: 'Esconder a folha dentro do regulamento do porto.', efeitos: { 'cartas.segredo': 1 },
        resposta: [f('iris', 'neutro', 'Bem pensado. Em quarenta e um anos, ninguém abriu esse livro por vontade própria.')],
      },
      {
        texto: 'Perguntar às Nações Livres o que sabem disso.', efeitos: { 'rel.liv': 6, tensao: 3 },
        resposta: [f('iris', 'serio', 'Nunca tinham ouvido falar. Agora ouviram. E gostaram de alguém perguntar.')],
      },
      {
        texto: 'Contar ao primeiro-ministro.', efeitos: { tesouro: 60, tensao: 3, flag: 'otavio_avisado' },
        resposta: [f('otavio', 'surpreso', 'Crepúsculo? Que nome bonito. Nunca ouvi. Nunca. Vou mandar sessenta florins para… cortinas. Mantenha tudo bem fechado.')],
      },
    ],
  },
  {
    id: 'anatol_xadrez', momento: 'noite', prioridade: 100, quando: { dia: 3 }, lugar: 'telefone',
    falas: [
      f('anatol', 'neutro', 'Anatol Geada, comissário da União Boreal. Ligo na hora da sopa. Na minha terra, sopa é política externa. Se o prato chega quente, ainda há tempo.'),
      f('anatol', 'triste', 'Elias jogava xadrez comigo por telefone. Sumiu no meio da partida. Homem educado não faz isso por gosto.'),
      f('anatol', 'neutro', 'O último lance dele nem existe. Pediu que eu tirasse a torre dele do tabuleiro. “Tire a torre daí, Anatol.” Penso nisso há três semanas.'),
      f('anatol', 'neutro', '{O senhor|A senhora} herdou o cargo. Herdou as pretas. É a sua vez.'),
    ],
    escolhas: [
      {
        texto: 'Avançar um peão.', efeitos: { 'rel.bor': 5, flag: 'xadrez_peao', almanaque: 'telefone' },
        resposta: [f('anatol', 'neutro', 'Peão não volta atrás. Por isso gosto dele. Por isso tenho pena.')],
      },
      {
        texto: 'Proteger o rei.', efeitos: { 'rel.bor': 3, tensao: -2, flag: 'xadrez_rei', almanaque: 'telefone' },
        resposta: [f('anatol', 'feliz', 'Prudente. No norte, prudência é pôr mais água na sopa e não contar a ninguém.')],
      },
      {
        texto: 'Eu não sei jogar xadrez.', efeitos: { 'rel.bor': 2, povo: 3, flag: 'xadrez_dois', almanaque: 'telefone' },
        resposta: [
          f('anatol', 'feliz', 'Melhor. Eu jogo pelos dois. É assim que se faz política no norte.'),
          f('iris', 'neutro', 'Contei no mercado que você disse a verdade a um diplomata. Acharam que era piada.'),
        ],
      },
    ],
  },
  {
    id: 'zaira_contrato', momento: 'manha', prioridade: 100, quando: { dia: 4 }, lugar: 'gabinete',
    falas: [
      f('zaira', 'feliz', 'Zaira Solano, da Meridiana. Que vista! Já mandou avaliar?'),
      f('zaira', 'feliz', 'Trouxe um contrato. Papel de algodão, letra desenhada à mão. Dá até pena de ler.'),
      f('zaira', 'neutro', 'Duzentos florins hoje. Não é um empréstimo. É uma amizade com cronograma.'),
      f('iris', 'neutro', 'A amizade tem doze páginas. A onze está colada na doze.'),
    ],
    escolhas: [
      {
        texto: 'Assinar. A Torre precisa do dinheiro.',
        efeitos: { tesouro: 200, 'rel.mer': 5, 'rel.tal': -3, 'rel.bor': -3, flag: 'contrato_assinado', agenda: [{ evento: 'zaira_placa', em: 6 }], almanaque: 'arrendamento' },
        resposta: [
          f('zaira', 'feliz', 'Que assinatura linda. Vou emoldurar a nossa via.'),
          f('iris', 'serio', 'Descolei a onze com o vapor da chaleira. “Mudando o regime do canal, a Meridiana terá preferência.” Cheguei um pouco tarde.'),
        ],
      },
      {
        texto: 'Descolar a página onze e ler em voz alta.', efeitos: { tesouro: 70, 'rel.mer': -3, flag: 'contrato_lido' },
        resposta: [
          f('narrador', 'neutro', '“Mudando o regime do canal, a Meridiana terá preferência.”'),
          f('zaira', 'surpreso', 'Ninguém lê a onze. Está bem, risque. Sem a onze, são setenta florins. E a caneta volta comigo.'),
        ],
      },
      {
        texto: 'Recusar, com elogios ao papel.', efeitos: { 'rel.mer': -5, 'rel.tal': 2, 'rel.bor': 2, 'rel.liv': 3, flag: 'contrato_recusado' },
        resposta: [f('zaira', 'neutro', 'Sem pressa. A Meridiana não guarda mágoa. Guarda cópia.')],
      },
    ],
  },
  {
    id: 'iris_horas', momento: 'noite', prioridade: 60, quando: { dia: 4 }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Um capitão reclamou. Marquei com ele na sexta e ele apareceu na sexta-feira.'),
      f('iris', 'neutro', 'Em Véspera, terça é às nove da manhã e sexta é ao meio-dia. São as horas antigas, as dos sinos. Estrangeiro perde muito compromisso.'),
      f('iris', 'serio', 'As três potências pedem, por escrito, que a gente acerte os relógios. Cada uma pelo dela.'),
    ],
    escolhas: [
      {
        texto: 'Ficar com as nossas horas.', efeitos: { povo: 4, 'rel.tal': -1, 'rel.bor': -1, 'rel.mer': -1 },
        resposta: [
          f('iris', 'neutro', 'Adequado.'),
          f('narrador', 'neutro', 'É o maior elogio dela de que se tem notícia.'),
        ],
      },
      {
        texto: 'Usar a hora do comércio, só nos papéis.', efeitos: { povo: -3, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 2, flag: 'horas_do_comercio' },
        resposta: [f('iris', 'serio', 'Vou avisar os sinos. Eles não vão obedecer.')],
      },
    ],
  },
  {
    id: 'nina_radio', momento: 'manha', prioridade: 100, quando: { dia: 5 }, lugar: 'radio',
    falas: [
      f('nina', 'feliz', 'Torre, aqui é o farol! Câmbio. …Tem que responder “câmbio”, senão eu fico esperando. Câmbio.'),
      f('nina', 'neutro', 'Eu sou a Nina, tenho onze anos. Meu avô cuida da luz, eu cuido do rádio. A gente vê os navios antes de você. Câmbio.'),
      f('nina', 'neutro', 'Eu ponho apelido neles, porque nome pintado às vezes é mentira. Ontem passou a Dona Baleia. Câmbio.'),
      f('nina', 'surpreso', 'Hoje tem um de chaminé torta. Fica dando volta, igual gente que esqueceu o que ia dizer. E quando venta vem cheiro de sopa. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Fique de olho nesse torto para mim. Câmbio.', efeitos: { povo: 2, flag: 'nina_torto', almanaque: 'farol' },
        resposta: [f('nina', 'feliz', 'Abri uma página só para ele no caderno. Câmbio.')],
      },
      {
        texto: 'Fique de olho nos navios de guerra. Câmbio.', efeitos: { tensao: -3, flag: 'nina_guerra', almanaque: 'farol' },
        resposta: [f('nina', 'serio', 'Esses eu conto. Apelido eu não ponho, porque eles não olham pra gente. Câmbio.')],
      },
      {
        texto: 'E eu, já tenho apelido? Câmbio.', efeitos: { povo: 3, almanaque: 'farol' },
        resposta: [f('nina', 'neutro', 'Ainda não. Por enquanto você é “Torre”. Apelido eu dou pra quem fica. Câmbio.')],
      },
    ],
  },
  {
    id: 'gaveta_de_novo', momento: 'noite', prioridade: 80, quando: { dia: 5, semFlag: 'carta_elias' }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'O alicate continua na sua mesa. Eu disse que era para cortar arame. Não temos arame.'),
      f('iris', 'serio', 'Houve um Guardião que morreu de gaveta trancada. Quando abrimos, havia uma laranja. Mas ficamos vinte anos sem saber.'),
    ],
    escolhas: [
      {
        texto: 'Está bem. O alicate.', efeitos: { pagina: 1, flag: 'carta_elias', tiraFlag: 'gaveta_fechada' }, proximo: 'elias_carta',
        resposta: [f('narrador', 'neutro', 'A madeira reclama e cede. Dentro: um envelope, uma folha timbrada e um biscoito em estado de fóssil.')],
      },
      {
        texto: 'Deixar trancada de vez.', efeitos: { tensao: -3 },
        resposta: [f('iris', 'neutro', 'Então levo o alicate. Boa noite. Se sentir cheiro de laranja, me chame.')],
      },
    ],
  },
  {
    id: 'baltazar_horas', momento: 'manha', prioridade: 100, quando: { dia: 6 }, lugar: 'doca',
    falas: [
      f('baltazar', 'feliz', 'BOM DIA, CHEFIA! …Perdão. Esse foi o meu cochicho.'),
      f('baltazar', 'neutro', 'Baltazar Serão, da estiva. A gente carrega o mundo nas costas, e o mundo não paga hora extra desde a primavera.'),
      f('baltazar', 'serio', 'Ou acerta, ou a turma para na sexta. E sexta aqui é meio-dia, hein? Falta pouco.'),
      f('baltazar', 'surpreso', 'Ah! Diga à dona Íris que a panela voltou vazia. …Panela? Que panela? Eu falei “canela”.'),
    ],
    escolhas: [
      {
        texto: 'Pagar tudo: oitenta florins.', requer: { min: { tesouro: 80 } }, motivo: 'O Tesouro não tem oitenta florins.',
        efeitos: { tesouro: -80, povo: 9, flag: 'baltazar_pago' },
        resposta: [f('baltazar', 'feliz', 'Isso é que é chefia! Vou contar pra TODO MUNDO! …Podia contar?')],
      },
      {
        texto: 'Pagar metade agora e metade depois.', requer: { min: { tesouro: 40 } }, motivo: 'O Tesouro não tem quarenta florins.',
        efeitos: { tesouro: -40, povo: 4, flag: 'baltazar_metade', agenda: [{ evento: 'baltazar_cobra', em: 4 }] },
        resposta: [f('baltazar', 'neutro', 'Depois quando? …Tá. Eu confio. A turma mandou perguntar, mas eu confio.')],
      },
      {
        texto: 'Que panela, Baltazar?', efeitos: { 'cartas.segredo': 1, povo: -4, flag: 'baltazar_panela' },
        resposta: [
          f('baltazar', 'triste', 'Toda semana eu levo sopa da dona Íris até um barco fora da barra. É pra um parente. Eu NÃO CONTEI ISSO.'),
          f('narrador', 'neutro', 'Da hora extra, ninguém mais falou. A turma reparou.'),
        ],
      },
    ],
  },
  {
    id: 'iris_conselho', momento: 'noite', prioridade: 100, quando: { dia: 6 }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Amanhã tem Conselho. Nove cadeiras: três que mandam, cinco que contam e a nossa, que empresta a sala.'),
      f('iris', 'neutro', 'Votam se limitam os navios de guerra no canal. Todos chegam de opinião pronta. Você tem quatro jogadas para estragá-la.'),
      f('iris', 'serio', 'Favor amolece os pequenos. Segredo dobra os grandes, que não esquecem. Ouro funciona com quem já ia dizer sim e queria companhia.'),
      f('iris', 'neutro', 'Dá tempo de preparar uma coisa hoje. Uma.'),
    ],
    escolhas: [
      {
        texto: 'Preparar uma recepção para os cinco pequenos.', requer: { min: { tesouro: 40 } }, motivo: 'O Tesouro não tem quarenta florins.',
        efeitos: { tesouro: -40, 'rel.liv': 4, 'cartas.favor': 1 },
        resposta: [f('iris', 'neutro', 'Cinco cestas: pão, queijo e um bilhete. Acho que nunca ninguém escreveu um bilhete para eles.')],
      },
      {
        texto: 'Descobrir o que os grandes andam dizendo.', efeitos: { 'cartas.segredo': 1, tensao: 3 },
        resposta: [f('iris', 'neutro', 'Passei vinte minutos num armário de casacos. Talássia usa perfume. A Boreal, naftalina. A Meridiana deixa a etiqueta.')],
      },
      {
        texto: 'Dormir. Amanhã eu improviso.', efeitos: { tensao: -2, povo: 2 },
        resposta: [f('iris', 'serio', 'Elias também improvisava. Boa noite.')],
      },
    ],
  },
  {
    id: 'cinco_num_barco', momento: 'manha', prioridade: 100, quando: { dia: 7 }, lugar: 'doca',
    falas: [
      f('cardume', 'neutro', 'Zoraide Tainha, Ilhas Cardume. Cinco países num barco só, que sai mais barato. O duque não rema.'),
      f('salina', 'feliz', 'Fulgêncio Nono, duque de Salina. Eu não enjoei. Meditei, com certa intensidade, sobre a amurada.'),
      f('pomar', 'feliz', 'Amélia Macieira, República de Pomar. Trouxe mudas de macieira. Fronteira com sombra dá menos guerra.'),
      f('vidro', 'neutro', 'Tácito Cristal, Cantão de Vidro. Não confirmo que cheguei.'),
      f('coral', 'neutro', 'Caio Baixamar, Atol de Coral. Nosso ponto mais alto tem dois metros. Quando a maré sobe, o ponto mais alto sou eu.'),
    ],
    escolhas: [
      {
        texto: 'Cumprimentar primeiro o duque, que espera por isso.', efeitos: { 'cartas.favor': 1, 'rel.liv': 2, flag: 'liv_duque', almanaque: 'nao_alinhados' },
        resposta: [f('salina', 'feliz', 'Enfim um povo com protocolo! Se precisar do meu voto, terá a minha atenção. Se precisar de dinheiro, terá a minha atenção.')],
      },
      {
        texto: 'Começar pelo Caio, que ficou por último.', efeitos: { 'rel.liv': 6, flag: 'liv_caio', almanaque: 'nao_alinhados' },
        resposta: [f('coral', 'surpreso', 'Nunca começam por mim. …Desculpe a mão molhada.')],
      },
      {
        texto: 'Pegar a corda do barco da Zoraide.', efeitos: { povo: 4, 'rel.liv': 2, flag: 'liv_zoraide', almanaque: 'nao_alinhados' },
        resposta: [f('cardume', 'feliz', 'Nó direito. Alguém neste país já trabalhou na vida.')],
      },
    ],
  },
  {
    // Só vale depois do voto: `tonelagem_votada` é ligada pelo motor.
    id: 'xadrez_cavalo', momento: 'noite', prioridade: 100, quando: { dia: 7, flag: 'tonelagem_votada' }, lugar: 'telefone',
    falas: [
      f('anatol', 'neutro', 'Um navio de guerra por dia. No xadrez, isso se chama trocar as damas. A partida fica lenta e os peões respiram.', { flag: 'tonelagem_sim' }),
      f('anatol', 'triste', 'Sem limite, então. Já recebi dois telegramas pedindo navios maiores. Um deles era nosso.', { flag: 'tonelagem_nao' }),
      f('anatol', 'neutro', 'Reparou onde puseram os cinco pequenos? Nos cantos da sala. Um cavalo no canto alcança duas casas. No centro, oito.'),
      f('anatol', 'neutro', 'O seu cavalo está no canto. É a sua vez.', { semFlag: 'xadrez_dois' }),
      f('anatol', 'neutro', 'O seu cavalo está no canto. Sei que jogo pelos dois, mas este lance é seu.', { flag: 'xadrez_dois' }),
    ],
    escolhas: [
      {
        texto: 'Trazer o cavalo para o centro.', efeitos: { 'rel.liv': 4, 'rel.bor': 2, flag: 'xadrez_cavalo_centro' },
        resposta: [f('anatol', 'feliz', 'Agora ele incomoda. É para isso que serve um cavalo.')],
      },
      {
        texto: 'Deixar o cavalo guardando o canto.', efeitos: { tensao: -3, 'rel.bor': 2 },
        resposta: [f('anatol', 'neutro', 'Também é uma vida. Boa noite, {Guardião|Guardiã}.')],
      },
    ],
  },
];

// ───────────── ATO II: CORRENTEZA (dias 8 a 14) ─────────────

// As duas saídas da conversa com Mirta valem igual em `mirta_aparece` e em `mirta_conta`.
const MIRTA_FECHADO = {
  texto: 'Fechado. Três barcos, nenhuma pergunta.',
  efeitos: {
    'rel.sem': 6, flag: 'acordo_mirta',
    agenda: [{ navio: 'mirta_1', em: 1 }, { navio: 'mirta_2', em: 4 }, { navio: 'mirta_3', em: 5 }],
  },
  resposta: [
    f('mirta', 'feliz', 'Sem aperto de mão. Dá azar e deixa digital.'),
    f('mirta', 'neutro', 'Decore os nomes: Dor de Cabeça, Ninguém a Bordo e Vaga-Lume. Quando um deles aparecer, olhe para as gaivotas.'),
  ],
};
const MIRTA_NAO = {
  texto: 'A Torre não fecha os olhos.', efeitos: { 'rel.sem': -6, povo: 3, tensao: -2, flag: 'mirta_recusada' },
  resposta: [f('mirta', 'neutro', 'Bonito. Guarde essa frase num lugar seco. A folha eu guardo também.')],
};

// Dia 11: a primeira capital em falta aparece. As três cenas têm as mesmas saídas, com vozes diferentes.
const OUTRAS = { tal: ['bor', 'mer'], bor: ['tal', 'mer'], mer: ['tal', 'bor'] };
const PRECISA = { tal: ['energia', 'industria'], bor: ['comida', 'industria'], mer: ['comida', 'energia'] };
const MANDAR = { comida: 'Mandar comida do nosso armazém.', energia: 'Mandar energia do nosso armazém.', industria: 'Mandar máquinas do nosso armazém.' };
const FALTA_ARMAZEM = { comida: 'Não há comida no armazém.', energia: 'Não há energia no armazém.', industria: 'Não há máquinas no armazém.' };
const emFalta = (p, bem) => ({ max: { [`estoque.${p}.${bem}`]: 1 } });
const semFalta = (p, bem) => ({ min: { [`estoque.${p}.${bem}`]: 1.01 } });
const faltaAlgo = (p) => PRECISA[p].map((bem) => emFalta(p, bem));

const socorro = (p, vozes) => {
  const [x, y] = OUTRAS[p];
  const [a, b] = PRECISA[p];
  const mandar = (bem) => ({
    texto: MANDAR[bem], quando: emFalta(p, bem),
    requer: { min: { [`armazem.${bem}`]: 1 } }, motivo: FALTA_ARMAZEM[bem],
    efeitos: { [`armazem.${bem}`]: -1, [`estoque.${p}.${bem}`]: 2, [`rel.${p}`]: 9, flag: 'socorro_armazem' },
    resposta: vozes.armazem,
  });
  return [
    mandar(a), mandar(b),
    {
      texto: 'Passar os navios deles na frente, por uns dias.',
      efeitos: { [`estoque.${p}.${a}`]: 1, [`estoque.${p}.${b}`]: 1, [`rel.${p}`]: 5, [`rel.${x}`]: -3, [`rel.${y}`]: -3 },
      resposta: vozes.prioridade,
    },
    {
      texto: 'A fila é igual para todos.',
      efeitos: { [`rel.${p}`]: -5, [`rel.${x}`]: 2, [`rel.${y}`]: 2, tensao: 3, povo: 2 },
      resposta: vozes.fila,
    },
  ];
};

// Dia 13: as três maneiras de arrancar a página 3 de Cassandra terminam na mesma leitura.
const CASSANDRA_LE = [
  f('narrador', 'serio', '“Do incidente. Na vigésima primeira noite, às onze e cinquenta, perde-se a Torre da Corrente. Perdas previstas: uma torre e quem estiver de plantão.”'),
  f('cassandra', 'triste', 'Pedi que tirassem a última linha. Tiraram uma vírgula.'),
];

const ATO_2 = [
  {
    id: 'paciencia_explode', momento: 'manha', prioridade: 100, quando: { dia: 8 }, lugar: 'mar',
    falas: [
      f('narrador', 'serio', 'Cinco e dez da manhã. O céu do norte fica laranja. O estrondo chega depois.'),
      f('iris', 'serio', 'Duas coisas. O Paciência, petroleiro da Boreal, explodiu a três milhas do canal. Eram vinte e três a bordo. Nos botes há vinte e dois.'),
      f('nina', 'surpreso', 'Torre, eu estava acordada. Os botes desceram antes do barulho. Antes. Câmbio.'),
      f('cassandra', 'serio', 'Que lástima. Talássia pede três dias sem máquinas para a Boreal. Quem explode no quintal alheio não devia receber peças.'),
      f('anatol', 'triste', 'O navio era nosso. Querem que a culpa também seja. {O senhor|A senhora} decide.'),
    ],
    escolhas: [
      {
        texto: 'Aceitar o embargo, por três dias.',
        efeitos: { 'rel.tal': 8, 'rel.bor': -9, flag: 'embargo_aceito', regra: { id: 'embargo', pot: 'bor', bem: 'industria', dias: 3 }, almanaque: 'bloqueio' },
        resposta: [
          f('cassandra', 'feliz', 'Três dias passam depressa, vistos de longe.'),
          f('anatol', 'neutro', 'Anotei a data. No norte, a gente anota.'),
        ],
      },
      {
        texto: 'Recusar até saber quem foi.',
        efeitos: { 'rel.tal': -7, 'rel.bor': 6, tensao: 5, flag: 'embargo_recusado', almanaque: 'bloqueio' },
        resposta: [f('cassandra', 'neutro', 'Admiro quem espera provas. Elas costumam chegar depois dos navios.')],
      },
      {
        texto: 'Ler a página 2 em voz alta, para os dois.', quando: { flag: 'boa_letra' },
        efeitos: { 'rel.tal': -3, 'rel.bor': 2, tensao: -2, 'cartas.segredo': 1, flag: ['embargo_recusado', 'paginas_mostradas'], almanaque: 'bloqueio' },
        resposta: [
          f('narrador', 'serio', '“Um petroleiro velho, cedido pela Boreal. O seguro, pela Meridiana. A indignação, por Talássia.” Ninguém respira na linha.'),
          f('cassandra', 'surpreso', 'Talássia retira o pedido. Por ora. …Onde {o senhor|a senhora} conseguiu esse papel?'),
          f('narrador', 'neutro', 'Anatol não pergunta nada. Devia ter perguntado.'),
        ],
      },
    ],
  },
  {
    id: 'anatol_emil', momento: 'noite', prioridade: 100, quando: { dia: 8 }, lugar: 'telefone',
    falas: [
      f('anatol', 'triste', 'Hoje não tem lance.'),
      f('anatol', 'neutro', 'Não ligo por causa do embargo. Disso falo amanhã, com a outra voz.', { flag: 'embargo_aceito' }),
      f('anatol', 'triste', 'O vigésimo terceiro era o cozinheiro. Emil Orvalho. Já estava no bote. Voltou para buscar a panela.'),
      f('anatol', 'serio', 'Vinte e seis anos de frota. Fazia uma sopa de cevada igual à da minha mãe. No relatório está escrito: “perda, uma unidade”.'),
    ],
    escolhas: [
      {
        texto: 'Vou pedir ao jornal que publique o nome dele.', efeitos: { povo: 4, 'rel.bor': -3, flag: 'emil_no_jornal' },
        resposta: [f('anatol', 'surpreso', 'O meu governo não vai gostar. …Escreva “Emil”, sem “io” no fim. Sempre acham que falta um pedaço.')],
      },
      {
        texto: 'Ficar na linha, sem dizer nada.', efeitos: { 'rel.bor': 6, flag: 'anatol_silencio' },
        resposta: [f('narrador', 'triste', 'Os dois ficam oito minutos no telefone, sem falar. A ligação é cobrada. Ninguém reclama.')],
      },
      {
        texto: 'Por que os botes já estavam na água?', efeitos: { 'cartas.segredo': 1, 'rel.bor': -4, flag: 'anatol_botes' },
        resposta: [f('anatol', 'serio', 'Boa pergunta. Não a faça por telefone.')],
      },
    ],
  },
  {
    id: 'lia_entrevista', momento: 'manha', prioridade: 100, quando: { dia: 9 }, lugar: 'gabinete',
    falas: [
      f('lia', 'neutro', 'Lia Alvorada, do Farol. Tenho quatro minutos, meia caneta e um navio esperando você. Ele que me perdoe.'),
      f('lia', 'serio', 'Duas testemunhas viram os botes descerem antes da explosão. Uma tem onze anos e é a mais confiável.'),
      f('lia', 'neutro', 'Se eu publico, três embaixadas fervem. Se não publico, um dia alguém pergunta por que eu sabia e calei.'),
      f('lia', 'serio', 'Preciso de uma frase sua. Com aspas.'),
    ],
    escolhas: [
      {
        texto: '“Os botes desceram antes. Queremos saber por quê.”', efeitos: { povo: 6, tensao: 5, 'rel.liv': 3, flag: 'entrevista_verdade' },
        resposta: [f('lia', 'feliz', 'Quarenta e oito toques. Cabe na primeira página. Cabe também num processo, mas isso é comigo.')],
      },
      {
        texto: '“Foi um acidente. O canal continua aberto.”', efeitos: { tensao: -6, povo: -4, flag: 'entrevista_calma' },
        resposta: [f('lia', 'serio', 'Publico. Entre aspas. As aspas são suas, o jornal só emprestou a página.')],
      },
      {
        texto: 'Segure a história. Depois eu lhe dou a inteira.', efeitos: { tensao: -2, 'rel.liv': -2, flag: 'lia_exclusiva' },
        resposta: [f('lia', 'neutro', '“Depois” é onde morrem as melhores histórias. Eu espero. Mas vou cobrar, e cobro alto.')],
      },
    ],
  },
  {
    id: 'nina_torto_2', momento: 'turno', prioridade: 60, quando: { dia: 9 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'Torre, o da chaminé torta está aqui de novo! Trocaram a bandeira e o nome. A chaminé, ninguém desentortou. Câmbio.'),
      f('nina', 'neutro', 'Acho que ele pensa que a gente só sabe ler. Câmbio.'),
      f('nina', 'feliz', 'O cheiro de sopa também é o mesmo. Hoje tem louro. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Anote os dois nomes, um embaixo do outro. Câmbio.', efeitos: { povo: 2, flag: 'nina_caderno', almanaque: 'frota_fantasma' },
        resposta: [f('nina', 'surpreso', 'Elisa. Ilesa. Que engraçado, têm o mesmo tanto de letra. Câmbio.')],
      },
      {
        texto: 'Pode ser outro navio parecido. Câmbio.', efeitos: { tensao: -2, almanaque: 'frota_fantasma' },
        resposta: [f('nina', 'serio', 'Eu conheço os meus navios. Câmbio.')],
      },
    ],
  },
  {
    id: 'anatol_en_passant', momento: 'noite', prioridade: 60, quando: { dia: 9, min: { 'rel.bor': 40 } }, lugar: 'telefone',
    falas: [
      f('anatol', 'neutro', 'Um peão meu passou ao lado do seu, andando depressa. {O senhor|A senhora} podia capturá-lo. Chama-se “en passant”.'),
      f('anatol', 'neutro', 'Só vale naquele instante. Um lance depois, ele já é paisagem. Penso muito nesse lance quando olho para o canal.'),
    ],
    escolhas: [
      {
        texto: 'Capturar o peão.', efeitos: { 'rel.bor': 3, 'cartas.promessa': 1 },
        resposta: [f('anatol', 'feliz', 'Muito bem. Quem trabalha com coisas que passam devia mesmo saber isso. Fico devendo um peão.')],
      },
      {
        texto: 'Deixar passar.', efeitos: { tensao: -3 },
        resposta: [f('anatol', 'neutro', 'Generoso. Ou distraído. Num diplomata, os dois têm a mesma cara.')],
      },
    ],
  },
  {
    // Agendada por `baltazar_horas`, quando ficou metade por pagar.
    id: 'baltazar_cobra', momento: 'manha', prioridade: 100, quando: { flag: 'baltazar_metade', diaMin: 10 }, lugar: 'doca',
    falas: [
      f('baltazar', 'neutro', 'Chefia, lembra do “depois”? Chegou. Veio até de banho tomado.'),
      f('baltazar', 'triste', 'A turma está perguntando da outra metade. Eu digo que você é de palavra. Digo alto, mas você sabe como eu falo.'),
    ],
    escolhas: [
      {
        texto: 'Pagar os quarenta que faltam.', requer: { min: { tesouro: 40 } }, motivo: 'O Tesouro não tem quarenta florins.',
        efeitos: { tesouro: -40, povo: 6, flag: 'baltazar_pago' },
        resposta: [f('baltazar', 'feliz', 'EU FALEI! Eu falei pra eles! …Eu falei baixo dessa vez?')],
      },
      {
        texto: 'Este mês não dá, Baltazar.', efeitos: { povo: -7, flag: 'baltazar_devendo' },
        resposta: [f('baltazar', 'triste', 'Tá. Eu explico. Explico bonito. Mas eles contam nos dedos, chefia.')],
      },
    ],
  },
  {
    // Agendada por `zaira_contrato`, quando houve assinatura.
    id: 'zaira_placa', momento: 'turno', prioridade: 60, quando: { diaMin: 10, flag: 'contrato_assinado' }, lugar: 'doca',
    falas: [
      f('narrador', 'neutro', 'Dois homens descarregam uma placa de latão do tamanho de uma porta: “TORRE DA CORRENTE. Uma amizade Meridiana.”'),
      f('iris', 'neutro', 'Página oito do contrato. Eu li todas depois que você assinou. Foi uma noite de grandes emoções.'),
    ],
    escolhas: [
      {
        texto: 'Pendurar na entrada.', efeitos: { 'rel.mer': 4, povo: -5, tesouro: 40, flag: 'placa_na_entrada' },
        resposta: [f('zaira', 'feliz', 'Dá para ler do mar! Mandei quarenta florins para o polimento.')],
      },
      {
        texto: 'Pôr a placa no chão do pátio.', efeitos: { 'rel.mer': -3, povo: 4 },
        resposta: [f('iris', 'neutro', 'A Isenta já se mudou para cima dela. De tarde, o latão fica morno.')],
      },
    ],
  },
  {
    id: 'mirta_aparece', momento: 'noite', prioridade: 100, quando: { dia: 10 }, lugar: 'noite',
    falas: [
      f('narrador', 'serio', 'A lâmpada do gabinete está acesa. Você tinha apagado.'),
      f('voce', 'surpreso', 'Quem está aí?'),
      f('mirta', 'feliz', 'Ninguém. É sobrenome, {meu caro|minha cara}, não é mentira. Capitã Mirta Ninguém, dos sem-bandeira. A mola da sua cadeira morde.'),
      f('mirta', 'neutro', 'Tenho uma folha com três selos e um número quatro no canto. Quem escreveu pretende pôr a culpa em mim. Achei falta de educação não me avisarem.'),
      f('mirta', 'serio', 'Três barcos meus vão passar. Você não olha dentro de nenhum, e a folha é sua. Não assino nada. Minha palavra é a única carga que eu declaro.'),
    ],
    escolhas: [
      MIRTA_FECHADO,
      {
        texto: 'O que vai dentro deles?', efeitos: { 'cartas.segredo': 1, flag: 'mirta_contou' }, proximo: 'mirta_conta',
        resposta: [
          f('mirta', 'serio', 'Um leva remédio que não pagou imposto. Um leva gente que não tem papel. O terceiro leva lanternas.'),
          f('voce', 'surpreso', 'Lanternas?'),
          f('mirta', 'neutro', 'Muitas. Pronto, agora você sabe, e a culpa virou sociedade.'),
        ],
      },
      MIRTA_NAO,
    ],
  },
  {
    id: 'mirta_conta', momento: 'chamado', lugar: 'noite',
    falas: [f('mirta', 'neutro', 'E então? Três barcos, três olhos fechados.')],
    escolhas: [MIRTA_FECHADO, MIRTA_NAO],
  },
  {
    id: 'escassez_tal', momento: 'manha', prioridade: 100, quando: { dia: 11, ou: faltaAlgo('tal') }, lugar: 'gabinete',
    falas: [
      f('cassandra', 'serio', 'Hoje vim sem presente. Em Porto Nereu, as luzes se apagam às oito. Dizem aos hóspedes que é romântico.', emFalta('tal', 'energia')),
      f('cassandra', 'triste', 'Minha sobrinha fez a lição à luz de vela e achou uma aventura. Crianças são péssimas em geopolítica.', emFalta('tal', 'energia')),
      f('cassandra', 'serio', 'Hoje vim sem presente. Há trinta navios na doca, esperando uma peça. Os marinheiros jogam cartas e perdem tudo.', semFalta('tal', 'energia')),
      f('cassandra', 'triste', 'Minha sobrinha perguntou se os navios estavam de castigo. Eu disse que sim. Não expliquei de quem.', semFalta('tal', 'energia')),
      f('cassandra', 'neutro', 'Repare que não falei do tempo. Estou pedindo.'),
    ],
    escolhas: socorro('tal', {
      armazem: [f('cassandra', 'feliz', 'Obrigada. Detesto dizer isso sem ironia.')],
      prioridade: [f('cassandra', 'neutro', 'Obrigada. As outras duas vão notar. Eu notaria.')],
      fila: [f('cassandra', 'serio', 'É justo. Vou explicar à minha sobrinha que é justo.')],
    }),
  },
  {
    id: 'escassez_bor', momento: 'manha', prioridade: 99, quando: { dia: 11, naoViu: 'escassez_tal', ou: faltaAlgo('bor') }, lugar: 'telefone',
    falas: [
      f('anatol', 'triste', 'A sopa hoje foi água com boa memória.', emFalta('bor', 'comida')),
      f('anatol', 'neutro', 'Em Invernal, a fila do pão dá a volta na praça. As pessoas levam livro. Estamos ficando muito cultos.', emFalta('bor', 'comida')),
      f('anatol', 'neutro', 'O aquecimento da escola quebrou, e não há peça. As crianças escrevem de luva. A letra piorou; o humor, não.', semFalta('bor', 'comida')),
      f('anatol', 'serio', 'Não estou pedindo. Estou descrevendo. No norte é quase a mesma coisa.'),
      f('anatol', 'serio', 'Eu sei a data do embargo de cor. Os outros também sabem.', { flag: 'embargo_aceito' }),
    ],
    escolhas: socorro('bor', {
      armazem: [f('anatol', 'feliz', 'Chegou quente. Quer dizer, chegou a tempo. No norte é a mesma palavra.')],
      prioridade: [f('anatol', 'neutro', 'Vou dizer a eles que não foi favor, foi vento. Eles aceitam melhor o vento.')],
      fila: [f('anatol', 'triste', 'Entendo. Eu também já disse essa frase. Do outro lado da mesa.')],
    }),
  },
  {
    id: 'escassez_mer', momento: 'manha', prioridade: 98, quando: { dia: 11, naoViu: ['escassez_tal', 'escassez_bor'], ou: faltaAlgo('mer') }, lugar: 'gabinete',
    falas: [
      f('zaira', 'neutro', 'As vitrines de Zênite estão lindas. Vazias, mas lindas.'),
      f('zaira', 'serio', 'Ontem racionamos a farinha. Sabe quantas reuniões custa dizer “pão” sem dizer “falta”? Seis.', emFalta('mer', 'comida')),
      f('zaira', 'triste', 'Ontem desligamos as fábricas por quatro horas. O silêncio foi horrível. Deu para ouvir as pessoas.', semFalta('mer', 'comida')),
      f('zaira', 'serio', 'Eu tinha nove anos quando esta Corrente emperrou. Quarenta dias. Sei o que vem depois.'),
    ],
    escolhas: socorro('mer', {
      armazem: [f('zaira', 'surpreso', 'De graça? Vou lançar como “boa vontade”. É uma conta que a gente tem e nunca usa.')],
      prioridade: [f('zaira', 'feliz', 'Prioridade! A minha palavra favorita.')],
      fila: [f('zaira', 'triste', 'Igual para todos. Do meu lado do balcão, a frase soa diferente.')],
    }),
  },
  {
    id: 'escassez_ninguem', momento: 'manha', prioridade: 97, quando: { dia: 11, naoViu: ['escassez_tal', 'escassez_bor', 'escassez_mer'] }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Onze dias e nenhuma ligação por causa de fome, de frio ou de escuro. Em quarenta e um anos, é a primeira vez que o telefone me deixa almoçar.'),
      f('iris', 'serio', 'As três capitais estão de barriga cheia. É uma pena: agora têm tempo para outras ideias.'),
    ],
    escolhas: [
      {
        texto: 'Dar a tarde de folga à cidade.', requer: { min: { tesouro: 30 } }, motivo: 'O Tesouro não tem trinta florins.',
        efeitos: { povo: 7, tesouro: -30 },
        resposta: [f('narrador', 'feliz', 'Às três da tarde, Véspera inteira dorme. Um capitão talássio acha que é um golpe.')],
      },
      {
        texto: 'Cobrar das três um agradecimento.', efeitos: { tesouro: 90, 'rel.tal': -2, 'rel.bor': -2, 'rel.mer': -2 },
        resposta: [f('iris', 'serio', 'Trinta florins de cada uma. A mesma quantia, no mesmo minuto. Estão muito combinadas, para quem não se cumprimenta.')],
      },
    ],
  },
  {
    id: 'iris_retratos', momento: 'noite', prioridade: 60, quando: { dia: 11 }, lugar: 'gabinete',
    falas: [
      f('narrador', 'neutro', 'Íris bate um prego na parede, no fim da fila de retratos dos Guardiões. O prego fica lá, sem nada.'),
      f('iris', 'neutro', 'É o seu. Retrato, só depois. Elias dizia que no dele parecia um homem esperando troco.'),
      f('iris', 'neutro', 'Quarenta e um anos vendo navio passar. Nunca entrei em um.'),
    ],
    escolhas: [
      {
        texto: 'Nunca quis?', efeitos: { povo: 2 },
        resposta: [f('iris', 'neutro', 'Quis, uma vez, numa terça. Às nove e dez já tinha passado.')],
      },
      {
        texto: 'Quando isto acabar, eu levo você.', efeitos: { tensao: -2, flag: 'iris_passeio' },
        resposta: [
          f('iris', 'surpreso', '…Vou ver a minha agenda.'),
          f('narrador', 'neutro', 'Íris não tem agenda. Íris é a agenda.'),
        ],
      },
      {
        texto: 'E se não houver depois?', efeitos: { 'cartas.favor': 1 },
        resposta: [f('iris', 'serio', 'Então fica o prego. Já vi gente deixar menos. E tome: um favor que o Pomar me devia. Gaste enquanto há prazo.')],
      },
    ],
  },
  {
    id: 'cabo_cortado', momento: 'manha', prioridade: 100, quando: { dia: 12 }, lugar: 'gabinete',
    falas: [
      f('iris', 'serio', 'Cortaram o cabo das Nações Livres, no fundo do mar, a duas milhas daqui. Cinco países amanheceram mudos.'),
      f('iris', 'neutro', 'Os telefones das três potências funcionam perfeitamente. Já ligaram para lamentar.'),
      f('nina', 'serio', 'Torre, de noite tinha um pesqueiro parado, sem pescar. Meu avô disse que peixe também dorme. Acho que ele não queria me assustar. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Consertar já, custe o que custar.', requer: { min: { tesouro: 70 } }, motivo: 'O conserto custa setenta florins.',
        efeitos: { tesouro: -70, 'rel.liv': 9, flag: 'cabo_consertado', almanaque: 'cabos' },
        resposta: [
          f('iris', 'serio', 'Uma semana de mergulho. Até lá, os cinco falam pelo rádio do farol.'),
          f('nina', 'surpreso', 'Cinco países ligando pra MIM? Câmbio. Câmbio. Câmbio, câmbio, câmbio!'),
        ],
      },
      {
        texto: 'Por ora, eles falam pelo rádio do farol.', efeitos: { 'rel.liv': 3, povo: 3, almanaque: 'cabos' },
        resposta: [f('nina', 'surpreso', 'Cinco países ligando pra MIM? Câmbio. Câmbio. Câmbio, câmbio, câmbio!')],
      },
      {
        texto: 'Não alarmar ninguém até saber quem foi.', efeitos: { tensao: -5, 'rel.liv': -4, almanaque: 'cabos' },
        resposta: [
          f('iris', 'neutro', 'Cinco países sem telefone já estão alarmados. Só não têm como contar.'),
          f('nina', 'neutro', 'Eles podem falar pelo meu rádio. Eu não conto pra ninguém. Câmbio.'),
        ],
      },
    ],
  },
  {
    // `cabo_prova` vem do pesqueiro que passa no dia 12, se alguém abrir o porão dele.
    id: 'cabo_prova_noite', momento: 'noite', prioridade: 80, quando: { dia: [12, 13], flag: 'cabo_prova' }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Do cofre do pesqueiro: três envelopes, três moedas. Fiz o câmbio duas vezes. A mesma quantia, até o centavo.'),
      f('iris', 'serio', 'Quem racha a conta costuma ter jantado junto.'),
      f('iris', 'serio', '“Continuar discordando em público.” A folha da gaveta avisou.', { flag: 'carta_elias' }),
    ],
    escolhas: [
      {
        texto: 'Mostrar os envelopes às Nações Livres.', efeitos: { 'rel.liv': 8, tensao: 4, flag: 'cabo_mostrado' },
        resposta: [f('cardume', 'serio', 'Três moedas pra calar cinco países. Dá menos de uma moeda por país. Nunca me senti tão barata.')],
      },
      {
        texto: 'Devolver cada envelope ao dono, sem bilhete.', efeitos: { 'cartas.segredo': 2, 'rel.tal': -2, 'rel.bor': -2, 'rel.mer': -2 },
        resposta: [f('iris', 'neutro', 'Três embaixadas receberam dinheiro de volta e nenhuma perguntou de quê.')],
      },
      {
        texto: 'Pagar o conserto do cabo com esse dinheiro.', efeitos: { tesouro: 110, 'rel.liv': 3 },
        resposta: [f('iris', 'neutro', 'Enfim as três potências financiam o telefone dos pobres. Vou mandar recibo.')],
      },
    ],
  },
  {
    id: 'cabo_sem_prova', momento: 'noite', prioridade: 80, quando: { dia: 12, semFlag: 'cabo_prova' }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Talássia diz que foi a Boreal. A Boreal diz que foi Talássia. A Meridiana mandou o orçamento do conserto.'),
      f('iris', 'serio', 'Três notas oficiais em quarenta minutos, todas com carimbo. Eu levo mais que isso para trocar a fita da máquina.'),
    ],
    escolhas: [
      {
        texto: 'Dizer à cidade que não sabemos.', efeitos: { povo: -2, 'rel.liv': 4 },
        resposta: [f('lia', 'surpreso', '“Não sabemos.” Vou emoldurar. É a primeira nota oficial sem mentira deste ano.')],
      },
      {
        texto: 'Acusar Talássia.', efeitos: { 'rel.tal': -7, 'rel.bor': 4, tensao: 3, povo: 3 },
        resposta: [f('cassandra', 'neutro', 'Que acusação pontual. Nem deu tempo de o cabo secar.')],
      },
      {
        texto: 'Acusar a Boreal.', efeitos: { 'rel.bor': -7, 'rel.tal': 4, tensao: 3, povo: 3 },
        resposta: [f('anatol', 'triste', 'Estamos acostumados. Pode pôr na conta do inverno.')],
      },
    ],
  },
  {
    id: 'nina_letras', momento: 'turno', prioridade: 100, quando: { dia: 13 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'Torre, terceira vez! O da chaminé torta. Hoje deu para ler com a luneta. Câmbio.'),
      f('nina', 'neutro', 'Elisa. Ilesa. Alise. Escrevi um embaixo do outro. São as mesmas letras. Só trocaram de lugar, igual dança das cadeiras. Câmbio.'),
      f('nina', 'serio', 'Dá para escrever mais um nome com elas. Eu conheço um senhor com esse nome. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Que nome, Nina? Câmbio.', efeitos: { povo: 2, flag: 'nina_letras' },
        resposta: [f('nina', 'serio', 'O de quem usava a sua cadeira. Câmbio.')],
      },
      {
        texto: 'Não diga esse nome no rádio. Câmbio.', efeitos: { tensao: -3, flag: 'nina_letras' },
        resposta: [f('nina', 'neutro', '…Entendi. Então eu só penso nele. Câmbio.')],
      },
    ],
  },
  {
    // Anatol só sobe a escada se houver motivo: amizade, ou um gesto por Emil.
    id: 'anatol_confessa', momento: 'noite', prioridade: 100, lugar: 'gabinete',
    quando: {
      dia: 13,
      ou: [
        { min: { 'rel.bor': 56 } },
        { flag: 'emil_no_jornal', min: { 'rel.bor': 25 } },
        { flag: 'panela_devolvida', min: { 'rel.bor': 35 } },
        { flag: 'anatol_silencio', min: { 'rel.bor': 45 } },
      ],
    },
    falas: [
      f('narrador', 'serio', 'Batem à porta. É Anatol, de casaco, com uma panela embrulhada num pano.'),
      f('anatol', 'neutro', 'Por telefone, nós dois somos cinco. Então vim a pé. A panela é a do Emil. A família mandou que eu a usasse.', { flag: 'panela_devolvida' }),
      f('anatol', 'neutro', 'Por telefone, nós dois somos cinco. Então vim a pé, com a sopa. Quente. Quer dizer que ainda há tempo.', { semFlag: 'panela_devolvida' }),
      f('anatol', 'triste', 'Eu tinha onze anos quando a outra guerra acabou. A idade da menina do farol. Comemos a cola dos livros. Por isso leio pouco.'),
      f('anatol', 'serio', 'Leia. “Na vigésima primeira noite, às onze e cinquenta, perde-se a Torre da Corrente. Perdas previstas: uma torre e quem estiver de plantão.”'),
      f('anatol', 'triste', '“Tire a torre daí, Anatol.” Agora {o senhor|a senhora} entende o lance.'),
    ],
    escolhas: [
      {
        texto: 'Por que está me contando isto?', efeitos: { pagina: 3, flag: 'anatol_confia', 'rel.bor': 3 },
        resposta: [f('anatol', 'triste', 'Porque da outra vez assinei onde mandaram. Disseram que o navio estaria vazio. Faltou avisar um cozinheiro.')],
      },
      {
        texto: 'Essa letra miúda é a sua assinatura?', efeitos: { pagina: 3, flag: 'anatol_confia', 'cartas.segredo': 1, 'rel.bor': -4 },
        resposta: [f('anatol', 'serio', 'É. Assinei a data. O resto escreveram em cima, com calma.')],
      },
      {
        texto: 'Sente. A sopa esfria.', efeitos: { pagina: 3, flag: 'anatol_confia', 'rel.bor': 6, tensao: -2 },
        resposta: [
          f('anatol', 'surpreso', '…Faz anos que não me mandam sentar.'),
          f('narrador', 'neutro', 'Vocês comem sem falar do papel. Ele fica na mesa, entre o pão e o sal.'),
        ],
      },
    ],
  },
  {
    // Segundo caminho para a mesma folha: o barômetro, um segredo ou a confiança de Cassandra.
    id: 'cassandra_escorrega', momento: 'noite', prioridade: 90, lugar: 'gabinete',
    quando: {
      dia: 13, naoViu: 'anatol_confessa',
      ou: [{ flag: 'regulamento_lido' }, { flag: 'barometro_corredor' }, { min: { 'cartas.segredo': 1 } }, { min: { 'rel.tal': 58 } }],
    },
    falas: [
      f('cassandra', 'feliz', 'Passei só para ver se a noite está calma. Costuma estar, antes.'),
      f('cassandra', 'neutro', 'E para lembrar que, pelo artigo trezentos e doze, navio de guerra não atraca em dia santo.', { flag: 'regulamento_lido' }),
      f('iris', 'neutro', 'O artigo trezentos e doze nunca foi impresso. Só foi lido. Em voz alta. Perto de um barômetro.', { flag: 'regulamento_lido' }),
      f('cassandra', 'surpreso', '…Trinta anos de carreira. Vencida por um regulamento.', { flag: 'regulamento_lido' }),
      f('cassandra', 'neutro', 'Ah, e meus parabéns à padeira pela sopa de abóbora.', { flag: 'barometro_corredor' }),
      f('iris', 'neutro', 'A sopa de abóbora foi servida no corredor, com a porta fechada. Éramos três: eu, a padeira e o barômetro.', { flag: 'barometro_corredor' }),
      f('cassandra', 'surpreso', '…Trinta anos de carreira. Vencida por uma abóbora.', { flag: 'barometro_corredor' }),
      f('narrador', 'neutro', 'Ela fala do tempo por dez minutos. A pasta no colo tem um papel saindo para fora, com um número três no canto.', { semFlag: ['regulamento_lido', 'barometro_corredor'] }),
    ],
    escolhas: [
      {
        texto: 'Trocar o nosso silêncio pela folha da pasta.', quando: { ou: [{ flag: 'regulamento_lido' }, { flag: 'barometro_corredor' }] },
        efeitos: { pagina: 3, flag: 'cassandra_escorregou', 'rel.tal': -2 },
        resposta: CASSANDRA_LE,
      },
      {
        texto: 'Usar contra ela um segredo que guardamos.', requer: { min: { 'cartas.segredo': 1 } }, motivo: 'Falta um segredo para usar.',
        efeitos: { pagina: 3, flag: 'cassandra_escorregou', 'cartas.segredo': -1, 'rel.tal': -7 },
        resposta: [f('cassandra', 'surpreso', 'Que eficiência. Por um instante, achei que estava em casa. …Leia. Eu já sei de cor.'), ...CASSANDRA_LE],
      },
      {
        texto: 'Perguntar o que lhe tira o sono.', requer: { min: { 'rel.tal': 58 } }, motivo: 'Ela ainda não confia tanto na Torre.',
        efeitos: { pagina: 3, flag: 'cassandra_escorregou', 'rel.tal': 4 },
        resposta: [f('cassandra', 'triste', 'O fundo do seu canal. Tenho família lá. …E isto aqui. Leia.'), ...CASSANDRA_LE],
      },
      {
        texto: 'Mudar de assunto e servir café.', efeitos: { 'rel.tal': 4, tensao: -3 },
        resposta: [f('cassandra', 'neutro', 'Obrigada. …Este café devia constar de algum tratado.')],
      },
    ],
  },
  {
    // Rede de segurança: a noite 13 nunca passa em branco.
    id: 'ninguem_confia', momento: 'noite', prioridade: 10, quando: { dia: 13, naoViu: ['anatol_confessa', 'cassandra_escorrega'] }, lugar: 'gabinete',
    falas: [
      f('narrador', 'serio', 'Passos na escada da Torre. Alguém para do outro lado da porta.'),
      f('narrador', 'neutro', 'Por baixo dela, a sombra de dois sapatos. Você espera a batida. Ela não vem.'),
      f('narrador', 'triste', 'Quando você abre, não há ninguém. No degrau, embrulhada num pano, uma panela de sopa já fria.'),
    ],
    escolhas: [
      {
        texto: 'Esquentar a sopa e dividir com a Íris.', efeitos: { povo: 3 },
        resposta: [f('iris', 'serio', 'É de cevada. Veio de longe. Quem traz sopa até a porta e não bate não sabe quem vai abrir.')],
      },
      {
        texto: 'Ligar para Anatol.', efeitos: { 'rel.bor': 4 },
        resposta: [f('anatol', 'triste', 'Sopa? Não. Eu… estava passando. Boa noite, {Guardião|Guardiã}.')],
      },
    ],
  },
  {
    id: 'coral_visita', momento: 'manha', prioridade: 100, quando: { dia: 14 }, lugar: 'gabinete',
    falas: [
      f('coral', 'neutro', 'Caio Baixamar. O ponto mais alto do Atol de Coral. {O senhor|A senhora} deve se lembrar.'),
      f('coral', 'serio', 'Hoje votam a Força de Paz. Soldados das três potências, aqui dentro, para nos proteger das três potências.'),
      f('coral', 'triste', 'Em março a maré entrou no cemitério. Mudamos minha avó de lugar duas vezes. Ela nunca gostou de viajar.'),
      f('coral', 'serio', 'Se este canal for de todos, sobra um pedaço para quem não tem chão. Se for deles, não sobra.'),
    ],
    escolhas: [
      {
        texto: 'Se tudo der errado, o seu povo tem lugar aqui.', efeitos: { 'rel.liv': 8, povo: -4, flag: 'coral_abrigo' },
        resposta: [
          f('coral', 'surpreso', 'Somos quatrocentos e um sino. …O sino é pesado.'),
          f('iris', 'neutro', 'Damos um jeito no sino.'),
        ],
      },
      {
        texto: 'Quantos barcos as Nações Livres têm?', efeitos: { 'cartas.favor': 1, 'rel.liv': 2, flag: 'coral_barcos' },
        resposta: [
          f('coral', 'neutro', 'De guerra, nenhum. De pesca, um por família. Umas centenas. Por quê?'),
          f('voce', 'neutro', 'Por nada. Ainda.'),
        ],
      },
      {
        texto: 'Hoje eu preciso do seu voto.', efeitos: { 'cartas.favor': 2, 'rel.liv': -3 },
        resposta: [f('coral', 'neutro', 'Todo mundo precisa do meu voto duas vezes por ano. Está bem. Fico lhe devendo dois.')],
      },
    ],
  },
  {
    // Só vale depois do voto: `forca_paz_votada` é ligada pelo motor.
    id: 'depois_forca', momento: 'noite', prioridade: 100, quando: { dia: 14, flag: 'forca_paz_votada' }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Desembarcaram trezentos soldados de paz. Três uniformes, um refeitório só. Já brigaram por causa do sal.', { flag: 'forca_sim' }),
      f('iris', 'neutro', 'Nenhum soldado estrangeiro dorme em Véspera hoje. As três embaixadas jantaram para esquecer. No mesmo restaurante.', { flag: 'forca_nao' }),
      f('iris', 'serio', 'Metade do caminho, e a gaveta do Elias continua fechada. Eu ainda sei onde está o alicate.', { max: { paginas: 0 } }),
      f('iris', 'serio', 'Temos uma folha das cinco. Uma folha é boato.', { min: { paginas: 1 }, max: { paginas: 1 } }),
      f('iris', 'serio', 'Temos duas folhas das cinco. Faltam duas para alguém acreditar.', { min: { paginas: 2 }, max: { paginas: 2 } }),
      f('iris', 'serio', 'Temos três folhas das cinco. Com mais uma, o mundo acredita.', { min: { paginas: 3 } }),
    ],
    escolhas: [
      {
        texto: 'Pedir o alicate.', quando: { max: { paginas: 0 }, semFlag: 'carta_elias' },
        efeitos: { pagina: 1, flag: 'carta_elias', tiraFlag: 'gaveta_fechada' }, proximo: 'elias_carta',
        resposta: [f('narrador', 'neutro', 'A madeira reclama e cede. Dentro: um envelope, uma folha timbrada e um biscoito em estado de fóssil.')],
      },
      {
        texto: 'Jantar com a Íris.', efeitos: { povo: 2 },
        resposta: [f('iris', 'neutro', 'Sopa. Fiz uma panela a mais sem querer. Acontece toda quinta.')],
      },
      {
        texto: 'Ficar na janela até tarde.', efeitos: { tensao: -3 },
        resposta: [f('narrador', 'neutro', 'Um facho do farol, sete segundos de escuro, outro facho. Alguém de onze anos está acordado.')],
      },
    ],
  },
];

// ───────────── ATO III: TEMPESTADE (dias 15 a 21) ─────────────

const menosTodas = (n) => ({ 'rel.tal': n, 'rel.bor': n, 'rel.mer': n });
// Alguém já leu a página 3 (a do “quem estiver de plantão”)?
const SABE_DO_PLANTAO = { ou: [{ flag: 'anatol_confia' }, { flag: 'cassandra_escorregou' }, { flag: 'elias_encontrado' }] };
const NAO_SABE_DO_PLANTAO = { semFlag: ['anatol_confia', 'cassandra_escorregou', 'elias_encontrado'] };
const CRUZADAS = f('elias', 'feliz', 'Agora abaixe a Corrente, por favor. Tenho que entregar as cruzadas de amanhã. A Lia paga três florins por semana.');

const ATO_3 = [
  {
    id: 'frotas_horizonte', momento: 'manha', prioridade: 100, quando: { dia: 15 }, lugar: 'farol',
    falas: [
      f('nina', 'serio', 'Torre, eu ia contar os navios, mas acabou a folha. Câmbio.'),
      f('nina', 'triste', 'Estão parados. Um monte em cada mar. Nenhum apita. Câmbio.'),
      f('iris', 'serio', 'Duas coisas. As embaixadas mandaram as famílias para casa. E a pensão das Novenas passou a cobrar adiantado.'),
      f('nina', 'neutro', 'Não dei apelido pra nenhum. Não têm cara de apelido. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Tocar os sinos e contar a verdade à cidade.', efeitos: { povo: 7, tensao: 4, almanaque: 'equilibrio' },
        resposta: [f('narrador', 'serio', 'A cidade ouve em silêncio, de avental, de ferramenta na mão. Depois volta ao trabalho, um pouco mais depressa.')],
      },
      {
        texto: 'Dizer que são manobras de rotina.', efeitos: { tensao: -6, povo: -4, almanaque: 'equilibrio' },
        resposta: [f('lia', 'serio', '“Manobras de rotina.” Três frotas ao mesmo tempo. Vou pôr na seção de humor.')],
      },
      {
        texto: 'Convidar os três almirantes para um café.', requer: { min: { tesouro: 30 } }, motivo: 'Faltam trinta florins para o café.',
        efeitos: { tensao: -3, tesouro: -30, ...menosTodas(2), almanaque: 'equilibrio' },
        resposta: [
          f('iris', 'neutro', 'O nosso café? Isso pode ser considerado um ato hostil.'),
          f('narrador', 'feliz', 'Vieram os três. Reclamaram juntos do café. Foi o primeiro acordo em cinquenta anos.'),
        ],
      },
    ],
  },
  {
    id: 'mirta_cumpre', momento: 'noite', prioridade: 100, lugar: 'noite',
    quando: { diaMin: 15, diaMax: 20, flag: ['acordo_mirta', 'mirta_ok_1', 'mirta_ok_2', 'mirta_ok_3'], semFlag: ['mirta_traida', 'mirta_cumprida'] },
    falas: [
      f('narrador', 'neutro', 'A lâmpada do gabinete está acesa. Desta vez você já esperava.'),
      f('mirta', 'feliz', 'Três barcos, três olhos fechados. Ninguém é de confiança, eu sempre digo. E olhe só.'),
      f('mirta', 'serio', '“Da culpa e da partilha. O norte à Boreal, o sul a Talássia, o pedágio à Meridiana. A culpa, aos Sem-Bandeira, que não têm a quem reclamar.”'),
      f('mirta', 'serio', 'Quiseram alugar um barco meu para a última noite. Pagaram adiantado. Quem paga adiantado não espera recibo.'),
    ],
    escolhas: [
      {
        texto: 'E você aceitou?', efeitos: { pagina: 4, flag: 'mirta_cumprida', 'rel.sem': 5 },
        resposta: [f('mirta', 'neutro', 'Devolvi o dinheiro. Fiquei com o troco, que eu não sou santa.')],
      },
      {
        texto: 'Fique por perto na última noite.', efeitos: { pagina: 4, flag: ['mirta_cumprida', 'mirta_fica'], 'rel.sem': 7, ...menosTodas(-2) },
        resposta: [f('mirta', 'surpreso', 'Faz tempo que ninguém me pede para ficar. …Desta vez não é trocadilho.')],
      },
      {
        texto: 'Suma antes que a Íris acorde.', efeitos: { pagina: 4, flag: 'mirta_cumprida', povo: 3 },
        resposta: [f('iris', 'neutro', 'Estou acordada desde a primeira visita. Deixei a lâmpada acesa para ela não tropeçar.')],
      },
    ],
  },
  {
    id: 'mirta_cobra', momento: 'noite', prioridade: 90, quando: { diaMin: 11, diaMax: 20, flag: 'mirta_traida' }, lugar: 'noite',
    falas: [
      f('mirta', 'serio', 'Não acenda a lâmpada. A visita é curta.'),
      f('mirta', 'triste', 'Você tinha a minha palavra e eu tinha a sua. É a única moeda que eu não falsifico.'),
      f('mirta', 'serio', 'A folha fica comigo. Deixo só um aviso, por causa da menina do farol: na última noite, não esteja na Torre.'),
    ],
    escolhas: [
      {
        texto: 'Eu errei. Como conserto?', requer: { min: { tesouro: 60 } }, motivo: 'O conserto custa sessenta florins.',
        efeitos: { 'rel.sem': 8, tesouro: -60 },
        resposta: [f('mirta', 'neutro', 'Sessenta florins para o barco que você parou. A folha, não. Confiança não tem segunda via.')],
      },
      {
        texto: 'Eu tinha uma lei para cumprir.', efeitos: { povo: 3, 'rel.sem': -3 },
        resposta: [f('mirta', 'triste', 'Eu sei. Por isso nunca quis ter uma.')],
      },
    ],
  },
  {
    id: 'otavio_arranjo', momento: 'manha', prioridade: 100, quando: { dia: 16 }, lugar: 'palacio',
    falas: [
      f('otavio', 'feliz', '{Meu querido|Minha querida}! Sente, sente. Bolo de laranja. Foi a minha sogra que fez. É a única aliança que nunca me traiu.'),
      f('otavio', 'neutro', 'Andei pensando no dia vinte e um. Péssimo dia para trabalhar. Muita umidade.'),
      f('otavio', 'serio', 'Há uma embaixada vaga, numa ilha com figueiras. O telefone nunca toca. Você embarca no dia vinte, cedo, e a Torre fecha para… reforma.'),
      f('narrador', 'neutro', 'Ele corta mais uma fatia. É a quarta. A faca treme um pouco.'),
    ],
    escolhas: [
      {
        texto: 'Aceitar a ilha.', efeitos: { tesouro: 180, povo: -6, flag: 'arranjo_otavio', agenda: [{ evento: 'barco_das_figueiras', em: 4 }] },
        resposta: [f('otavio', 'triste', 'Que alívio. Mando cento e oitenta florins para a mudança. Você não imagina o alívio. …Não imagina mesmo.')],
      },
      {
        texto: 'Por que fechar a Torre justo nessa noite?', efeitos: { 'cartas.segredo': 1, tensao: 3, flag: 'arranjo_recusado' },
        resposta: [
          f('otavio', 'surpreso', 'Porque… vão pintar. De noite. A tinta seca melhor com o sereno.'),
          f('narrador', 'neutro', 'O bolo fica no prato.'),
        ],
      },
      {
        texto: '{Obrigado|Obrigada}, mas estou de plantão.', efeitos: { povo: 5, flag: 'arranjo_recusado' },
        resposta: [f('otavio', 'triste', 'De plantão. Claro. …Leve um pedaço. Por favor. Leve.')],
      },
    ],
  },
  {
    id: 'nina_barulho', momento: 'noite', prioridade: 60, quando: { dia: 16 }, lugar: 'radio',
    falas: [f('nina', 'neutro', 'Torre, guerra faz muito barulho? Meu avô mudou de assunto três vezes. Câmbio.')],
    escolhas: [
      {
        texto: 'Não sei, Nina. Câmbio.', efeitos: { povo: 3 },
        resposta: [f('nina', 'surpreso', 'Você é a primeira pessoa grande que não sabe. Vou anotar. Câmbio.')],
      },
      {
        texto: 'Pergunte à Íris. Câmbio.', efeitos: { tensao: -3 },
        resposta: [f('iris', 'triste', 'Faz. Mas o que eu lembro é do silêncio depois, quando a gente conta quem voltou. Câmbio.')],
      },
    ],
  },
  {
    // Chamada pelo navio `fantasma_4`, quando alguém enfim sobe a bordo.
    id: 'elias_reencontro', momento: 'chamado', lugar: 'mar',
    falas: [
      f('narrador', 'neutro', 'Mesa posta para dois. A sopa solta fumaça. A porta do camarote, trancada por dentro, destranca.'),
      f('elias', 'feliz', 'Eu imaginava você mais {alto|alta}. Deve ser o carimbo. Você carimba como gente alta.'),
      f('elias', 'neutro', 'Elias Matinas. Só existe um lugar onde ninguém procura o Guardião do Estreito: na fila do Estreito.'),
      f('elias', 'triste', 'Elisa. Ilesa. Alise. Precisei de quatro viagens para ter coragem de pintar o meu nome.'),
      f('elias', 'neutro', 'Sente, está quente. A sopa é da Íris. Não conte a ela que pus mais sal.'),
    ],
    escolhas: [
      {
        texto: 'Sentar e comer primeiro.', efeitos: { tensao: -2 }, proximo: 'elias_pagina',
        resposta: [f('narrador', 'neutro', 'Vocês comem sem falar. Lá em cima, a Corrente espera. Deve ser a primeira vez que ela espera por alguém.')],
      },
      {
        texto: 'Você me deixou naquela cadeira.', efeitos: { povo: 2 }, proximo: 'elias_pagina',
        resposta: [f('elias', 'triste', 'Deixei. Achei que cadeira vazia não corria perigo. Esqueci que, em Véspera, sempre há alguém de plantão.')],
      },
      {
        texto: 'Procuraram você no país inteiro.', efeitos: { povo: 2 }, proximo: 'elias_pagina',
        resposta: [f('elias', 'surpreso', 'Procuraram um Guardião. Você olhou a chaminé.')],
      },
    ],
  },
  {
    id: 'elias_pagina', momento: 'chamado', lugar: 'mar',
    falas: [
      f('elias', 'serio', 'Na última noite vão derrubar a Torre. Está escrito: “uma torre e quem estiver de plantão”. Eu li isso e corri.'),
      f('elias', 'triste', 'Só no mar pensei em quem ia ficar. Vim avisar. Três vezes me faltou voz.'),
      f('elias', 'serio', 'Esta é a última folha, a das assinaturas. Tem as três que você espera. E mais uma.'),
      f('narrador', 'serio', '“Pelo país anfitrião: Otávio Domingos.” A letra é redonda, caprichada. Letra de cartão de Natal.'),
      f('elias', 'triste', 'Crescemos na mesma rua. Quando escolhiam time, ele chorava com medo de sobrar.'),
    ],
    escolhas: [
      {
        texto: 'Por quanto ele nos vendeu?', efeitos: { pagina: 5, flag: 'elias_encontrado' }, proximo: 'elias_torre',
        resposta: [f('elias', 'triste', 'Por uma promessa: ninguém ia se machucar. Pagaram só isso.')],
      },
      {
        texto: 'Por que não deixou esta folha na gaveta?', efeitos: { pagina: 5, flag: 'elias_encontrado' }, proximo: 'elias_torre',
        resposta: [f('elias', 'neutro', 'Porque a Íris votou nele. Ninguém devia saber disso por papel.')],
      },
    ],
  },
  {
    id: 'elias_torre', momento: 'chamado', lugar: 'mar',
    falas: [
      f('narrador', 'neutro', 'Elias tira do bolso uma torre de xadrez, preta, e desatarraxa a base. Dentro há uma chave.'),
      f('elias', 'serio', 'Na guerra, minaram as margens do canal. Todo Guardião herda a chave e não conta a ninguém. Vem junto com a cadeira.'),
      f('elias', 'serio', 'Quem gira fecha o mar para sempre. Ninguém mais briga por Véspera, porque não haverá por onde passar.'),
      f('elias', 'triste', 'Vinte anos no meu bolso e nenhuma noite inteira de sono. Agora é você quem escolhe.'),
    ],
    escolhas: [
      {
        texto: 'Ficar com a chave.', efeitos: { 'cartas.segredo': 1, flag: 'cargas_do_canal', almanaque: 'minas' },
        resposta: [
          f('elias', 'neutro', 'Então leve a torre inteira. E não a deixe muito tempo fora do tabuleiro.'),
          CRUZADAS,
        ],
      },
      {
        texto: 'Jogar a chave no mar, agora.', efeitos: { tensao: -6, povo: 4, flag: 'chave_no_mar', almanaque: 'minas' },
        resposta: [
          f('narrador', 'neutro', 'A chave faz um barulho pequeno na água. Vinte anos, e cabia nisso.'),
          f('narrador', 'feliz', 'Quando você olha de novo, Elias dorme sentado, com a colher na mão.'),
          f('narrador', 'neutro', 'Na mesa, um envelope para o Farol: as palavras cruzadas de amanhã. Você põe a torre vazia no bolso e sobe sem fazer barulho.'),
        ],
      },
      {
        texto: 'Guarde você. E, na última noite, desembarque.', efeitos: { 'rel.liv': 4, povo: 3, flag: 'elias_volta', almanaque: 'minas' },
        resposta: [
          f('elias', 'surpreso', 'Desembarcar. …Vou precisar de uma camisa. Leve ao menos a torre. Vazia, ela é só um brinquedo.'),
          CRUZADAS,
        ],
      },
    ],
  },
  {
    id: 'iris_panela', momento: 'noite', prioridade: 100, quando: { diaMin: 17, diaMax: 19, flag: 'elias_encontrado' }, lugar: 'gabinete',
    falas: [
      f('narrador', 'neutro', 'Você deixa uma panela vazia na pia do gabinete. Íris olha a panela. Depois olha você.'),
      f('iris', 'neutro', 'Vistoria demorada.'),
      f('iris', 'triste', 'Ele está mais magro?'),
    ],
    escolhas: [
      {
        texto: 'Está. E põe mais sal do que você.', efeitos: { povo: 3 },
        resposta: [
          f('iris', 'neutro', 'Sempre pôs. A próxima vai sem nenhum, para ele aprender.'),
          f('narrador', 'neutro', 'Ela lava a panela duas vezes.'),
        ],
      },
      {
        texto: 'Não sei de quem você está falando.', efeitos: { tensao: -3 },
        resposta: [
          f('iris', 'feliz', 'Adequado.'),
          f('narrador', 'neutro', 'Ela lava a panela duas vezes.'),
        ],
      },
    ],
  },
  {
    id: 'elias_perdido_noite', momento: 'noite', prioridade: 100, quando: { diaMin: 17, diaMax: 19, flag: 'elias_perdido', semFlag: 'elias_encontrado' }, lugar: 'gabinete',
    falas: [
      f('iris', 'neutro', 'Fechei o livro do dia. Esteve aqui um navio chamado Elias.'),
      f('narrador', 'triste', 'Ela volta as páginas. Alise. Ilesa. Elisa. Põe o dedo em cada nome, como quem ensina uma criança a ler.'),
      f('narrador', 'triste', '“Quando eu sumir, procure-me nas letras.”', { flag: 'carta_elias' }),
      f('nina', 'triste', 'Torre, o da chaminé torta foi embora. A luz da cozinha dele estava acesa. Agora apagou. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Piscar o farol: o nome dele, três vezes.', efeitos: { povo: 4, tensao: 2, flag: 'elias_sinal' },
        resposta: [f('nina', 'surpreso', 'Ele não respondeu. Mas parou de ir embora. Câmbio.')],
      },
      {
        texto: 'Escrever no livro: “passou em paz”.', efeitos: { tensao: -4 },
        resposta: [f('iris', 'triste', 'É o que a gente escreve quando chega tarde.')],
      },
    ],
  },
  {
    id: 'otavio_confronto', momento: 'manha', prioridade: 110, quando: { diaMin: 18, diaMax: 20, flag: 'elias_encontrado' }, lugar: 'palacio',
    falas: [
      f('narrador', 'serio', 'Você põe a página cinco na mesa, ao lado do bolo.'),
      f('otavio', 'triste', '…Que letra bonita, a minha.'),
      f('otavio', 'serio', 'Disseram que era isso ou a guerra. Que ninguém se machucaria. Assinei a cinco. As outras quatro ficaram de mandar depois.'),
      f('otavio', 'triste', 'Quando li a três, tentei tirar você da Torre. Do meu jeito. Com bolo.', { semFlag: 'arranjo_otavio' }),
      f('otavio', 'triste', 'Quando li a três, tentei tirar você da Torre. Do meu jeito. Com bolo e figueiras. Vou desmarcar o barco.', { flag: 'arranjo_otavio' }),
    ],
    escolhas: [
      {
        texto: 'Amanhã isso sai no Farol.', efeitos: { povo: 8, tensao: 5, flag: 'otavio_exposto', tiraFlag: 'arranjo_otavio' },
        resposta: [
          f('otavio', 'triste', 'É justo. …Ela podia usar a foto de antes? Eu estava mais magro.'),
          f('lia', 'serio', 'Eu votei nele. Vou escrever isso também.'),
        ],
      },
      {
        texto: 'Fique no cargo. E, na Conferência, vote contra eles.', efeitos: { povo: -3, tensao: -3, flag: 'otavio_perdoado', tiraFlag: 'arranjo_otavio' },
        resposta: [
          f('otavio', 'surpreso', 'Em voz alta?'),
          f('otavio', 'serio', 'Conte comigo.'),
          f('narrador', 'neutro', 'Você espera o resto da frase. Não há resto.'),
        ],
      },
      {
        texto: 'O seu silêncio tem preço. O meu também.', efeitos: { tesouro: 200, 'cartas.segredo': 1, povo: -4, flag: 'otavio_calado', tiraFlag: 'arranjo_otavio' },
        resposta: [f('otavio', 'triste', 'Duzentos florins. Era a verba da reforma. …Imagine, reforma.')],
      },
    ],
  },
  {
    id: 'greve', momento: 'turno', prioridade: 100, quando: { dia: 18, max: { povo: 44.99 } }, lugar: 'doca',
    falas: [
      f('baltazar', 'serio', 'Hoje eu não grito, chefia. A turma parou.'),
      f('baltazar', 'triste', 'Tem gente dormindo no sindicato porque não paga o aluguel. A gente segura a Corrente do mundo. E a gente, quem segura?'),
      f('baltazar', 'triste', 'Falaram da metade que não veio. Eu não soube o que dizer.', { flag: 'baltazar_devendo' }),
      f('baltazar', 'neutro', 'Eu defendi você na assembleia. Perdi por onze votos.'),
    ],
    escolhas: [
      {
        texto: 'Pagar os atrasados: cento e vinte florins.', requer: { min: { tesouro: 120 } }, motivo: 'O Tesouro não tem cento e vinte florins.',
        efeitos: { tesouro: -120, povo: 12, horas: -1, flag: 'greve', almanaque: 'greve' },
        resposta: [f('baltazar', 'feliz', 'Acabou! Acabou, gente! …Ficou bonito, chefia. Caro, mas bonito.')],
      },
      {
        texto: 'Descer e carregar caixa com eles.', efeitos: { horas: -3, povo: 9, flag: 'greve', almanaque: 'greve' },
        resposta: [f('narrador', 'neutro', 'Ao meio-dia você não fecha as mãos. Ninguém agradece. Alguém lhe passa a água.')],
      },
      {
        texto: 'A Corrente não pode parar. Chamar a guarda.', efeitos: { povo: -7, tensao: 2, ...menosTodas(3), flag: ['greve', 'greve_guarda'], almanaque: 'greve' },
        resposta: [f('baltazar', 'triste', 'Vou dizer a eles que foi o cansaço. Foi o cansaço, não foi?')],
      },
    ],
  },
  {
    id: 'vigilia', momento: 'noite', prioridade: 90, quando: { dia: 18, min: { povo: 45 }, semFlag: 'greve_guarda' }, lugar: 'doca',
    falas: [
      f('narrador', 'neutro', 'Ninguém convocou. Às nove da noite, uma lanterna se acende no cais. Às dez, não dá mais para contar.'),
      f('narrador', 'feliz', 'São lanternas novas, todas iguais. Ninguém sabe de onde vieram. No fim do cais, Ninguém sorri.', { flag: 'mirta_ok_3' }),
      f('narrador', 'feliz', 'Há velas, lampiões, a lâmpada de uma bicicleta e um abajur puxado por três extensões.', { semFlag: 'mirta_ok_3' }),
      f('baltazar', 'feliz', 'A gente veio fazer companhia à Torre, chefia. Era surpresa. …Eu contei? Eu contei.'),
      f('nina', 'feliz', 'Torre, daqui parece que o céu caiu no cais e ninguém se machucou. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Descer e ficar com eles.', efeitos: { povo: 6, tensao: -3, flag: 'vigilia' },
        resposta: [f('narrador', 'feliz', 'Alguém lhe dá uma lanterna, outro lhe dá pão. Ninguém fala do dia vinte e um. Falam do concurso de sopa.')],
      },
      {
        texto: 'Acender todas as luzes da Torre.', efeitos: { tensao: -7, povo: 3, flag: 'vigilia' },
        resposta: [f('iris', 'serio', 'Das frotas, devem estar vendo. Um país inteiro acordado.')],
      },
    ],
  },
  {
    id: 'ultimato_tal', momento: 'manha', prioridade: 100, quando: { dia: 19, menorRel: 'tal' }, lugar: 'gabinete',
    falas: [
      f('cassandra', 'serio', 'Desta vez não trouxe presente.'),
      f('cassandra', 'serio', 'Talássia exige um oficial nosso na Torre, com a mão na Corrente, até o fim do tratado. O prazo é o pôr do sol.'),
      f('cassandra', 'triste', 'Pessoalmente, eu preferia falar do tempo. O ponteiro desceu tanto que encostou no pino.'),
    ],
    escolhas: [
      {
        texto: 'Aceitar o oficial.', efeitos: { 'rel.tal': 10, 'rel.bor': -4, 'rel.mer': -4, tensao: -6, povo: -7, flag: 'ultimato_aceito', almanaque: 'montreux' },
        resposta: [f('iris', 'neutro', 'Chegou o tenente. Pôs a mão na Corrente e se queimou. Ninguém avisou que ela fica ao sol.')],
      },
      {
        texto: 'Recusar.', efeitos: { 'rel.tal': -6, tensao: 8, povo: 6, 'rel.liv': 3, flag: 'ultimato_recusado', almanaque: 'montreux' },
        resposta: [f('cassandra', 'neutro', 'Vou transmitir a sua resposta palavra por palavra. …Foi uma boa resposta. Isso eu não transmito.')],
      },
      {
        texto: 'Perguntar em que página do Protocolo está isso.', quando: { min: { paginas: 3 } },
        efeitos: { 'rel.tal': -5, tensao: 2, 'cartas.segredo': 1, flag: 'ultimato_recusado', almanaque: 'montreux' },
        resposta: [f('cassandra', 'surpreso', 'Talássia… vai reler o próprio pedido.')],
      },
    ],
  },
  {
    id: 'ultimato_bor', momento: 'manha', prioridade: 100, quando: { dia: 19, menorRel: 'bor' }, lugar: 'telefone',
    falas: [
      f('anatol', 'serio', 'Vou ler o que me mandaram. Depois vamos fingir que a ligação caiu.'),
      f('anatol', 'serio', '“A União Boreal exige cópia dos papéis de todos os navios das outras duas, até o fim do tratado. A frota aguarda no gelo.”'),
      f('anatol', 'triste', 'No xadrez, quem dá xeque avisa. É o que me sobrou de educação.'),
    ],
    escolhas: [
      {
        texto: 'Entregar as cópias.', efeitos: { 'rel.bor': 10, 'rel.tal': -4, 'rel.mer': -4, tensao: -6, povo: -7, flag: 'ultimato_aceito', almanaque: 'montreux' },
        resposta: [f('iris', 'neutro', 'Mandei em três vias, com carimbo. Vão precisar de uma semana só para abrir os envelopes.')],
      },
      {
        texto: 'Recusar.', efeitos: { 'rel.bor': -6, tensao: 8, povo: 6, 'rel.liv': 3, flag: 'ultimato_recusado', almanaque: 'montreux' },
        resposta: [f('anatol', 'neutro', 'Ótimo. Quer dizer: lamentável. A ligação está caindo.')],
      },
      {
        texto: 'Perguntar em que página do Protocolo está isso.', quando: { min: { paginas: 3 } },
        efeitos: { 'rel.bor': -5, tensao: 2, 'cartas.segredo': 1, flag: 'ultimato_recusado', almanaque: 'montreux' },
        resposta: [f('anatol', 'triste', 'Em nenhuma. …Improvisaram. Isso me assusta mais do que a frota.')],
      },
    ],
  },
  {
    id: 'ultimato_mer', momento: 'manha', prioridade: 100, quando: { dia: 19, menorRel: 'mer' }, lugar: 'gabinete',
    falas: [
      f('zaira', 'serio', 'Vou ser breve, e isso devia preocupar você.'),
      f('zaira', 'serio', 'A Meridiana comprou todas as contas atrasadas da Torre: a do óleo, a da corda, a do café. Principalmente a do café.'),
      f('zaira', 'neutro', 'Ou o nosso contador se senta ao lado do seu cofre até o fim do tratado, ou cobramos tudo ao pôr do sol.'),
    ],
    escolhas: [
      {
        texto: 'Aceitar o contador.', efeitos: { 'rel.mer': 10, 'rel.tal': -4, 'rel.bor': -4, tensao: -6, povo: -7, flag: 'ultimato_aceito', almanaque: 'seguro' },
        resposta: [f('iris', 'neutro', 'Ele já achou um erro de três florins. De antes da guerra. Chorou de alegria.')],
      },
      {
        // Sem dinheiro para a conta, a recusa custa mais tensão: ninguém fica preso.
        texto: 'Recusar. Que cobrem.', quando: { min: { tesouro: 60 } },
        efeitos: { 'rel.mer': -6, tesouro: -60, tensao: 5, povo: 6, 'rel.liv': 3, flag: 'ultimato_recusado', almanaque: 'seguro' },
        resposta: [f('zaira', 'triste', 'Sessenta florins, então, e a nossa paciência. …Desculpe. Palavra infeliz.')],
      },
      {
        texto: 'Recusar. Não há nada no cofre para cobrar.', quando: { max: { tesouro: 59.99 } },
        efeitos: { 'rel.mer': -8, tensao: 8, povo: 6, 'rel.liv': 3, flag: 'ultimato_recusado', almanaque: 'seguro' },
        resposta: [f('zaira', 'surpreso', 'Eu vi o balanço. É a primeira vez que a pobreza me responde de pé.')],
      },
      {
        texto: 'Perguntar em que página do Protocolo está isso.', quando: { min: { paginas: 3 } },
        efeitos: { 'rel.mer': -5, tensao: 2, 'cartas.segredo': 1, flag: 'ultimato_recusado', almanaque: 'seguro' },
        resposta: [f('zaira', 'surpreso', 'Na dois. …Eu não disse isso.')],
      },
    ],
  },
  {
    id: 'lia_cobra', momento: 'turno', prioridade: 80, quando: { dia: 19, flag: 'lia_exclusiva' }, lugar: 'gabinete',
    falas: [
      f('lia', 'serio', 'O “depois” venceu ontem. Eu disse que cobrava.'),
      f('lia', 'neutro', 'Tenho a primeira página em branco. Sabe quanto custa uma primeira página em branco? Eu, de pé, sem dormir.'),
    ],
    escolhas: [
      {
        texto: 'Entregar as folhas, para saírem na hora da Conferência.', requer: { min: { paginas: 3 } }, motivo: 'Faltam folhas: são precisas três.',
        efeitos: { povo: 4, 'rel.liv': 5, ...menosTodas(-2), flag: 'lia_pronta' },
        resposta: [f('lia', 'surpreso', 'Meu Deus. …Isto não é manchete. É o jornal inteiro.')],
      },
      {
        texto: 'Contar tudo em voz alta, sem papel.', efeitos: { povo: 5, tensao: 4 },
        resposta: [f('lia', 'neutro', 'Sem papel, publico na página de contos. Quem souber ler, lê.')],
      },
      {
        texto: 'Pedir mais dois dias.', efeitos: { povo: -3, tensao: -2 },
        resposta: [f('lia', 'serio', 'Mais dois dias é o fim do mundo. Literalmente, segundo a minha fonte.')],
      },
    ],
  },
  {
    id: 'mirta_falta', momento: 'noite', prioridade: 100, quando: { dia: 19, flag: 'acordo_mirta', semFlag: ['mirta_traida', 'mirta_cumprida'] }, lugar: 'noite',
    falas: [
      f('mirta', 'neutro', 'Combinamos três. Passaram menos. Não foi traição, foi fila. Acontece com os melhores impérios.'),
      f('mirta', 'serio', 'Vendo o que falta. Cento e vinte florins, e a folha é sua. O número quatro, com a culpa em cima de mim.'),
    ],
    escolhas: [
      {
        texto: 'Pagar os cento e vinte.', requer: { min: { tesouro: 120 } }, motivo: 'O Tesouro não tem cento e vinte florins.',
        efeitos: { pagina: 4, flag: 'mirta_cumprida', tesouro: -120, 'rel.sem': 4 },
        resposta: [f('mirta', 'feliz', 'Contei. Está certo. Que sensação estranha, receber de um governo.')],
      },
      {
        texto: 'Fico lhe devendo um favor.', requer: { min: { 'cartas.favor': 1 } }, motivo: 'Falta um favor para oferecer.',
        efeitos: { pagina: 4, flag: 'mirta_cumprida', 'cartas.favor': -1, 'rel.sem': 5 },
        resposta: [f('mirta', 'neutro', 'Um favor de gente com escritório. Vou guardar para quando chover.')],
      },
      {
        texto: 'Fique com a folha.', efeitos: { povo: 2, tensao: -2 },
        resposta: [f('mirta', 'serio', 'Fico. Vou lê-la em voz alta para os meus. Eles gostam de saber de que são culpados.')],
      },
    ],
  },
  {
    id: 'nina_insonia', momento: 'noite', prioridade: 80, quando: { dia: 19 }, lugar: 'radio',
    falas: [
      f('nina', 'neutro', 'Torre? Você também não dorme? Câmbio.'),
      f('nina', 'serio', 'Meu avô disse que guerra é quando os grandes não conseguem pedir desculpa. Aí gritam. Câmbio.'),
      f('nina', 'triste', 'Se eles vierem, a gente apaga o farol? Meu avô nunca apagou. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Não apague. Nem se eu pedir. Câmbio.', efeitos: { povo: 4, flag: 'farol_aceso' },
        resposta: [f('nina', 'serio', 'Combinado. Câmbio.')],
      },
      {
        texto: 'Se vierem, vá para a casa da sua avó. Câmbio.', efeitos: { povo: 2, tensao: -2, flag: 'farol_avo' },
        resposta: [f('nina', 'neutro', 'Ela mora em cima da padaria. Lá tem pão. …Tá. Câmbio.')],
      },
      {
        texto: 'Me conte os apelidos dos navios até dormir. Câmbio.', efeitos: { tensao: -4 },
        resposta: [f('narrador', 'neutro', 'Dona Baleia. Meia Furada. O Dentista. No décimo primeiro, o rádio só respira.')],
      },
    ],
  },
  {
    // Agendada por `otavio_arranjo`, quando a ilha foi aceita.
    id: 'barco_das_figueiras', momento: 'manha', prioridade: 120, quando: { diaMin: 20, flag: 'arranjo_otavio' }, lugar: 'doca',
    falas: [
      f('narrador', 'neutro', 'No cais, um barco branco. Uma mala com o seu nome já está a bordo.'),
      f('otavio', 'serio', 'Como combinamos. As figueiras estão carregadas. Venha. Por favor.'),
      f('iris', 'neutro', 'Eu fico com a Corrente. Não se preocupe com nada.'),
    ],
    escolhas: [
      {
        texto: 'Embarcar. A sua história na Torre termina aqui.', efeitos: { flag: 'embarcou', fim: 'partilha' },
        resposta: [f('narrador', 'triste', 'O barco se afasta. Na janela mais alta da Torre, alguém troca a sua xícara de lugar.')],
      },
      {
        texto: 'Devolver a passagem.', efeitos: { povo: 6, tesouro: -60, flag: 'arranjo_devolvido', tiraFlag: 'arranjo_otavio' },
        resposta: [
          f('otavio', 'triste', 'Eu tentei. Se perguntarem, diga que eu tentei.'),
          f('iris', 'neutro', 'A passagem custou sessenta florins. E já desfiz a sua mala. Você dobra mal as camisas.'),
        ],
      },
    ],
  },
  {
    id: 'visita_cassandra', momento: 'manha', prioridade: 100, quando: { dia: 20, min: { 'rel.tal': 40 } }, lugar: 'gabinete',
    falas: [
      f('cassandra', 'triste', 'Vim me despedir. Em Talássia a gente se despede antes. Depois costuma faltar tempo.'),
      f('cassandra', 'serio', 'O barômetro era do meu pai. Ele comandava uma das fragatas que estão no fundo do seu canal. Foi a única coisa que voltou.'),
      f('cassandra', 'neutro', 'O microfone foi ideia do Ministério. Eu só pedi que não arranhassem o vidro.', { semFlag: 'barometro_recusado' }),
      f('cassandra', 'neutro', 'Fez bem em devolver. Tinha um microfone. Tirei ontem à noite, com uma faca de manteiga. Fique com ele.', { flag: 'barometro_recusado' }),
      f('cassandra', 'serio', 'Três faixas num mapa são uma coisa feia. Mas não afundam ninguém. Foi assim que me convenceram.'),
    ],
    escolhas: [
      {
        texto: 'Leve o barômetro. É do seu pai.', efeitos: { 'rel.tal': 8, flag: 'barometro_do_pai' },
        resposta: [f('cassandra', 'triste', 'Não. Ele passou uma noite inteira avisando quem não olhava. Aqui alguém olha.')],
      },
      {
        texto: 'Amanhã, vote com a gente.', efeitos: { 'rel.tal': 3, 'cartas.promessa': 1, flag: 'cassandra_hesita' },
        resposta: [f('cassandra', 'neutro', 'Eu voto o que me mandam. Mas sou conhecida por engasgar nas horas solenes.')],
      },
      {
        texto: 'Telefone ao seu almirante. Peça calma.', efeitos: { tensao: -7 },
        resposta: [f('cassandra', 'feliz', 'Ele me deve um casamento. Vou cobrar em silêncio.')],
      },
    ],
  },
  {
    id: 'visita_lia', momento: 'manha', prioridade: 90, quando: { dia: 20, naoViu: 'visita_cassandra' }, lugar: 'gabinete',
    falas: [
      f('lia', 'neutro', 'A embaixadora de Talássia mandou dizer que está indisposta. Vim no lugar. Sou pior, mas sou pontual.'),
      f('lia', 'serio', 'Tenho duas capas para depois de amanhã. Uma diz “PAZ”. A outra eu ainda não consegui escrever.'),
      f('lia', 'triste', 'Em doze anos de jornal, nunca torci por uma manchete. É falta de ética. Estou com falta de ética desde segunda.'),
    ],
    escolhas: [
      {
        texto: 'O que a segunda capa diria?', efeitos: { povo: 3, tensao: -2 },
        resposta: [f('lia', 'triste', 'Nomes, em ordem alfabética. Parei no “B”. Tem um Baltazar.')],
      },
      {
        texto: 'Escreva “PAZ”. Eu cuido do resto.', efeitos: { povo: 5 },
        resposta: [f('lia', 'feliz', 'Isso foi uma declaração oficial? …Não importa. Já anotei.')],
      },
    ],
  },
  {
    id: 'visita_zaira', momento: 'turno', prioridade: 100, quando: { dia: 20, min: { 'rel.mer': 40 } }, lugar: 'gabinete',
    falas: [
      f('zaira', 'neutro', 'Vim sem contrato. Repare: mãos vazias. É uma sensação horrível.'),
      f('zaira', 'triste', 'Eu tinha nove anos quando esta Corrente emperrou. Quarenta dias. Na minha rua, comemos o cavalo do leiteiro. Chamava-se Progresso.'),
      f('zaira', 'serio', 'Jurei que ninguém teria outra vez o poder de fechar isto. Nem vocês. Achei que comprar era mais gentil do que invadir.'),
      f('zaira', 'serio', 'Amanhã, se o regime mudar, eu devia executar a página onze.', { flag: 'contrato_assinado' }),
    ],
    escolhas: [
      {
        texto: 'E vai executar?', quando: { flag: 'contrato_assinado' }, efeitos: { 'rel.mer': 4, flag: 'contrato_rasgado' },
        resposta: [
          f('zaira', 'triste', 'Papel de algodão rasga mal.'),
          f('narrador', 'neutro', 'Ela precisa de três tentativas. Rasga.'),
        ],
      },
      {
        texto: 'Comida nunca mais para na Corrente. Tem a minha palavra.', efeitos: { 'rel.mer': 5, 'cartas.promessa': 1, flag: 'zaira_palavra' },
        resposta: [f('zaira', 'surpreso', 'Sem papel? …Está bem. Vou fingir que anotei.')],
      },
      {
        texto: 'Fique para a sopa.', efeitos: { 'rel.mer': 3, tensao: -4 },
        resposta: [
          f('zaira', 'neutro', 'Quanto é?'),
          f('iris', 'neutro', 'Nada.'),
          f('zaira', 'triste', '…Não sei onde arquivar isso.'),
        ],
      },
    ],
  },
  {
    id: 'visita_baltazar', momento: 'turno', prioridade: 90, quando: { dia: 20, naoViu: 'visita_zaira' }, lugar: 'doca',
    falas: [
      f('baltazar', 'feliz', 'A dona Zaira não vem. Mandou flores. E a conta das flores.'),
      f('baltazar', 'neutro', 'A turma quer saber se amanhã é pra vir. Eu disse que você ia mandar todo mundo pra casa. Eles disseram que vêm.'),
      f('baltazar', 'neutro', 'Minha mãe mandou um pão e um recado: que eu falo demais. Você acha?'),
    ],
    escolhas: [
      {
        texto: 'Acho. Não pare.', efeitos: { povo: 5 },
        resposta: [f('baltazar', 'feliz', 'VOU CONTAR PRA ELA!')],
      },
      {
        texto: 'Amanhã, fiquem todos em casa.', efeitos: { povo: 2, tensao: -4 },
        resposta: [f('baltazar', 'serio', 'Em casa. Certo. …A minha casa dá pro cais, chefia. De lá a gente vê a Torre inteira.')],
      },
    ],
  },
  {
    id: 'visita_anatol', momento: 'noite', prioridade: 100, quando: { dia: 20, min: { 'rel.bor': 40 } }, lugar: 'telefone',
    falas: [
      f('anatol', 'neutro', 'Olhei o tabuleiro a tarde toda. Quem mexer agora, perde. Existe uma palavra para isso: zugzwang.'),
      f('anatol', 'serio', 'Três frotas lá fora estão assim. Nenhuma quer mexer. Alguma vai.'),
      f('anatol', 'neutro', 'Em cinquenta anos de xadrez, nunca ofereci empate. Estou oferecendo.'),
    ],
    escolhas: [
      {
        texto: 'Aceitar o empate.', efeitos: { 'rel.bor': 6, tensao: -5, flag: 'empate' },
        resposta: [f('anatol', 'feliz', 'Então ninguém perdeu. Que partida estranha. Guarde as peças, ainda vamos precisar delas.')],
      },
      {
        texto: 'Antes, ponho a torre de volta no tabuleiro.', quando: { flag: 'elias_encontrado' },
        efeitos: { 'rel.bor': 9, tensao: -5, flag: ['empate', 'torre_devolvida'] },
        resposta: [
          f('anatol', 'surpreso', 'A torre. Então ele… Não responda. Não responda.'),
          f('narrador', 'feliz', 'Pelo telefone, ouve-se um homem de sessenta e um anos rindo baixinho.'),
          f('anatol', 'feliz', 'Empate.'),
        ],
      },
      {
        texto: 'Prefiro jogar até o fim.', efeitos: { 'rel.bor': 2, povo: 4 },
        resposta: [f('anatol', 'triste', 'Eu também já preferi. Boa noite, {Guardião|Guardiã}.')],
      },
    ],
  },
  {
    id: 'anatol_rei', momento: 'noite', prioridade: 100, quando: { dia: 20, max: { 'rel.bor': 39.99 }, naoViu: 'visita_anatol' }, lugar: 'gabinete',
    falas: [
      f('narrador', 'neutro', 'Um mensageiro deixa uma caixa pequena, com selo da Boreal.'),
      f('narrador', 'triste', 'Dentro, enrolado num pano de cozinha, o rei branco, deitado.'),
      f('iris', 'serio', 'No xadrez, é como se abandona a partida. Acho que também é como se pede desculpa.'),
    ],
    escolhas: [
      {
        texto: 'Pôr o rei de pé, na janela.', efeitos: { 'rel.bor': 6, tensao: -2 },
        resposta: [f('narrador', 'neutro', 'Do outro lado da praça, numa janela acesa, alguém demora a apagar a luz.')],
      },
      {
        texto: 'Guardar a caixa.', efeitos: { 'cartas.segredo': 1 },
        resposta: [f('iris', 'neutro', 'Forrada com jornal boreal. Com os horários da frota sublinhados. Homem distraído não sublinha.')],
      },
    ],
  },
  {
    id: 'iris_confessa', momento: 'noite', prioridade: 95, quando: { dia: 20 }, lugar: 'gabinete',
    falas: [
      f('narrador', 'serio', 'Íris apaga a luz do corredor, volta e se senta. Em quarenta e um anos, ninguém a tinha visto sentada.'),
      f('iris', 'triste', 'Uma coisa só.'),
      f('iris', 'triste', 'Elias está vivo. Fui eu que o pus num navio, com uma panela de sopa. Passou quatro vezes por você.', { semFlag: 'elias_encontrado' }),
      f('iris', 'triste', 'Da panela você já sabe. Fui eu que pus o Elias naquele navio.', { flag: 'elias_encontrado' }),
      f('iris', 'serio', 'E a escala de plantão, quem faz sou eu. Não foi azar. Eu escrevi o seu nome.'),
      f('iris', 'triste', 'No seu primeiro dia, um capitão chorava no balcão. Você perguntou o nome do barco dele antes de pedir o documento. Ninguém tinha perguntado.'),
    ],
    escolhas: [
      {
        texto: 'Por que não me contou?', efeitos: { 'cartas.segredo': 1 }, proximo: 'iris_escala',
        resposta: [f('iris', 'serio', 'Porque você cuidaria do Elias. Eu precisava que cuidasse do canal.')],
      },
      {
        texto: 'Ninguém me perguntou se eu queria.', efeitos: { tensao: -2 }, proximo: 'iris_escala',
        resposta: [f('iris', 'triste', 'Não. Passei vinte noites ensaiando a pergunta.')],
      },
    ],
  },
  {
    id: 'iris_escala', momento: 'chamado', lugar: 'gabinete',
    falas: [
      f('iris', 'triste', 'Mas eu não sabia da folha três. “Uma torre e quem estiver de plantão.” Se soubesse, teria escrito o meu nome.', SABE_DO_PLANTAO),
      f('iris', 'triste', 'Hoje puseram um papel embaixo da porta. “Última noite, onze e cinquenta. Uma torre e quem estiver de plantão.” Se eu soubesse, teria escrito o meu nome.', NAO_SABE_DO_PLANTAO),
      f('iris', 'neutro', 'Na primeira manhã você perguntou por ele antes de perguntar quanto pagava. Quase contei tudo ali.', { flag: 'iris_sobre_elias' }),
      f('iris', 'neutro', 'Na primeira manhã você perguntou o que fazer quando não soubesse. Elias levou seis anos para fazer essa pergunta.', { flag: 'iris_sobre_oficio' }),
      f('iris', 'neutro', 'Na primeira manhã você perguntou quanto pagava. Achei honesto. Os outros fingiram que não importava.', { flag: 'iris_sobre_salario' }),
    ],
    escolhas: [
      {
        texto: 'Ainda bem que escreveu o meu.', efeitos: { povo: 5, flag: 'plantao_aceito' },
        resposta: [
          f('iris', 'triste', '…Adequado.'),
          f('narrador', 'neutro', 'A palavra sai pela metade. Ela finge que foi a garganta.'),
        ],
      },
      {
        texto: 'Então escreva o de nós dois.', efeitos: { tensao: -5, flag: 'plantao_dois' },
        resposta: [
          f('iris', 'surpreso', 'O regulamento não prevê dois.'),
          f('iris', 'neutro', 'Também não proíbe.'),
        ],
      },
    ],
  },
  {
    id: 'ultima_vespera', momento: 'manha', prioridade: 100, quando: { dia: 21 }, lugar: 'gabinete',
    falas: [
      f('iris', 'serio', 'Três coisas. O tratado vence à meia-noite. Às onze, a Conferência, no palácio. E chegou o seu crachá definitivo.'),
      f('narrador', 'neutro', '“{Guardião|Guardiã} do Estreito.” No canto, em letra miúda: válido até hoje.'),
      f('iris', 'serio', 'Temos folhas que bastam para o mundo acreditar. Basta ler em voz alta. Nina já tem as cinco nações no rádio.', { min: { paginas: 4 } }),
      f('iris', 'serio', 'Temos três folhas. Faltou uma para o mundo acreditar. Vamos ter de convencer sem o mundo.', { min: { paginas: 3 }, max: { paginas: 3 } }),
      f('nina', 'feliz', 'Torre, eu ia te dar um apelido. Mas o seu nome não é mentira, então fica ele mesmo: {nome}. Câmbio.'),
      f('iris', 'serio', 'Alguém tem de ficar na Torre enquanto você fala. Mudei a escala. Hoje o plantão é meu.'),
    ],
    escolhas: [
      {
        texto: 'Apague esse nome, Íris.', efeitos: { 'cartas.favor': 2 },
        resposta: [f('iris', 'neutro', 'Com borracha não sai. Só com votos. Tome: são dois favores que me devem há anos.')],
      },
      {
        texto: 'Eu fico. Você fala.', efeitos: { povo: 6 },
        resposta: [
          f('iris', 'neutro', 'Tenho sessenta e três anos e só sei falar em listas. Vá você.'),
          f('narrador', 'neutro', 'Na escada, metade da cidade ouviu. A outra metade soube em dez minutos.'),
        ],
      },
      {
        texto: 'Escrever uma carta a quem estiver de plantão amanhã.', efeitos: { tensao: -4, flag: 'carta_escrita' },
        resposta: [
          f('narrador', 'neutro', 'Você avisa da mola da cadeira. Escreve mais quatro linhas e põe na gaveta. Não tranca.'),
          f('iris', 'triste', 'Elias também começou pela mola.'),
        ],
      },
    ],
  },
  {
    id: 'emissario_parte', momento: 'turno', prioridade: 80, quando: { dia: 21, flag: 'ultimato_aceito' }, lugar: 'gabinete',
    falas: [
      f('narrador', 'serio', 'O tenente talássio recebe um telegrama, larga a Corrente e pede licença para voltar ao navio. Deixa o café pela metade.', { viu: 'ultimato_tal' }),
      f('narrador', 'serio', 'O mensageiro boreal que vinha buscar as cópias telefona: hoje não vem. Nem hoje nem depois. Esquece de desligar e fica respirando.', { viu: 'ultimato_bor' }),
      f('narrador', 'serio', 'O contador da Meridiana recebe um telegrama, fecha a pasta e sai sem terminar uma soma. Ele nunca deixou uma soma sem terminar.', { viu: 'ultimato_mer' }),
      f('iris', 'serio', 'Tiraram os deles da Torre. Todos. Costuma-se fazer isso antes de pintar uma parede, ou de derrubá-la.'),
    ],
    escolhas: [
      {
        texto: 'Mandar um pão para a viagem.', efeitos: { tensao: -3 },
        resposta: [f('iris', 'neutro', 'Mandei dois. Quem recebe ordem dessas não almoça.')],
      },
      {
        texto: 'Perguntar o que dizia a ordem.', efeitos: { 'cartas.segredo': 1 },
        resposta: [f('iris', 'serio', '“Regresse antes das onze.” Só isso. Quem escreveu não teve coragem de pôr o motivo.')],
      },
    ],
  },
  {
    id: 'conferencia_abre', momento: 'noite', prioridade: 100, quando: { dia: 21 }, lugar: 'conselho',
    falas: [
      f('narrador', 'serio', 'Onze da noite, no palácio. Nove cadeiras. Pela janela, do outro lado da praça, a Torre acesa. Íris está de plantão.'),
      f('narrador', 'neutro', 'Otávio está na cadeira de Véspera. Ninguém se sentou perto.', { flag: 'otavio_exposto' }),
      f('narrador', 'neutro', 'Otávio está na cadeira de Véspera. Pela primeira vez, sem bolo.', { flag: 'otavio_perdoado' }),
      f('zaira', 'neutro', 'Sejamos práticos. O tratado morre em uma hora. Alguém precisa ficar com a casa.'),
      f('coral', 'serio', 'Alguém já perguntou à casa?'),
      f('voce', 'serio', 'A casa pede a palavra.'),
    ],
    escolhas: [
      {
        texto: 'Levantar-se e falar.', efeitos: { flag: 'conferencia_aberta' },
        resposta: [f('narrador', 'neutro', 'O relógio da parede marca onze e quatro. Na janela da Torre, a luz não se mexe.')],
      },
    ],
  },
];

export const EVENTOS_HISTORIA = [...ATO_1, ...ATO_2, ...ATO_3];
