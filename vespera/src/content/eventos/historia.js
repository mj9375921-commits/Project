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

export const EVENTOS_HISTORIA = [...ATO_1];
