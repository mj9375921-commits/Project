// O mundo vivo: o que bate à porta da Torre de manhã, no meio do turno e quando a luz já devia estar apagada.

const f = (quem, humor, texto, quando) => (quando ? { quem, humor, texto, quando } : { quem, humor, texto });
const n = (texto, quando) => f('narrador', 'neutro', texto, quando);

// ================================================================ MANHÃ
const MANHA = [
  {
    id: 'terca_na_terca', momento: 'manha', peso: 3, quando: { diaMin: 2, diaMax: 6 }, lugar: 'doca',
    falas: [
      n('Há onze navios parados na frente do cais, todos adiantados, todos furiosos. O calendário do porto diz terça. O do Ministério também diz terça, mas de outra semana.'),
      f('iris', 'serio', 'O antigo Guardião marcava tudo por “terça, às nove”. Ninguém nunca perguntou qual terça. Funcionou por anos, porque todos tinham vergonha de perguntar.'),
    ],
    escolhas: [
      {
        texto: 'Atender por ordem de chegada. Hoje é terça e pronto.',
        efeitos: { povo: 3, 'rel.liv': 2, 'rel.tal': -2 },
        resposta: [f('iris', 'neutro', 'Adequado. Talássia reclamou que chegou primeiro em espírito.')],
      },
      {
        texto: 'Cobrar uma taxa de quem veio na semana errada.',
        efeitos: { tesouro: 40, 'rel.liv': -3, 'rel.mer': -2 },
        resposta: [n('Todos pagam, porque ninguém tem certeza de que não era a sua semana. Você acaba de inventar um imposto sobre a dúvida.')],
      },
    ],
  },
  {
    id: 'pombo', momento: 'manha', peso: 3, quando: { diaMin: 3, diaMax: 12 }, lugar: 'gabinete',
    falas: [
      n('O cabo Damião Cinzas prendeu um pombo. Por espionagem. O pombo está numa cadeira, algemado com um elástico.'),
      n('Na pata havia um canudinho com um papel: “B4”. O cabo interrogou o suspeito a noite inteira. O suspeito pediu milho, ou foi o que o cabo entendeu.'),
      f('iris', 'neutro', 'Pode ser um código militar. Pode ser uma jogada de xadrez por correspondência. Pode ser o endereço do pombo.'),
    ],
    escolhas: [
      {
        texto: 'Soltar o pombo, com um pedido de desculpas.',
        efeitos: { povo: 4 },
        resposta: [n('O pombo dá uma volta no gabinete, pousa no retrato do Ministro e contribui com a sua opinião. O cabo bate continência.')],
      },
      {
        texto: 'Responder “C5” e ver quem aparece.',
        aposta: {
          chance: 0.6,
          sucesso: {
            efeitos: { 'cartas.segredo': 1, agenda: [{ evento: 'pombo_volta', em: 3 }] },
            resposta: [n('Duas horas depois chegam mais três pombos, cada um com metade de uma frase. Montadas, contam onde certa embaixada guarda o cofre. Você não perguntou, mas agora sabe.')],
          },
          falha: {
            efeitos: { 'rel.bor': 2, tensao: -1, agenda: [{ evento: 'pombo_volta', em: 3 }] },
            resposta: [n('Volta um bilhete em boa letra: “Interessante. Minha vez.” Você está numa partida de xadrez contra alguém do norte e não sabe com que peças.')],
          },
        },
      },
      {
        texto: 'Dar-lhe milho e um advogado.',
        efeitos: { 'cartas.segredo': 1, tesouro: -20, agenda: [{ evento: 'pombo_volta', em: 3 }] },
        resposta: [n('O advogado cobra vinte florins e consegue que o pombo confesse. O pombo aponta com o bico, no mapa, três embaixadas e uma padaria. A padaria era fome.')],
      },
    ],
  },
  {
    id: 'quintal', momento: 'manha', peso: 3, quando: { diaMin: 3, diaMax: 13 }, lugar: 'doca',
    falas: [
      n('Abelardo Bissexto, relojoeiro, acordou, abriu a cortina e viu um navio. Mora a quarenta metros da água. O navio também, agora.'),
      n('O cargueiro entrou na horta durante a noite, de leve, sem quebrar nem um vidro. A tripulação ainda dormia. O dono da casa também.'),
      n('“Não tenho nada contra ele”, diz Abelardo. “Só queria saber se paga aluguel ou se já é da família.”'),
    ],
    escolhas: [
      {
        texto: 'Puxar o navio com o rebocador do porto.',
        requer: { obra: 'rebocador' }, motivo: 'Exige o Rebocador.',
        efeitos: { povo: 4, 'rel.tal': 2, almanaque: 'encalhe', 'estat.resgates': 1 },
        resposta: [n('Sai na maré das dez, com um pé de couve preso na hélice. Abelardo acena com o relógio na mão. Atrasou onze minutos, anota, pela primeira vez em trinta anos.')],
      },
      {
        texto: 'Esperar a maré alta da próxima semana.',
        efeitos: { povo: 3, tesouro: -20, almanaque: 'encalhe', agenda: [{ evento: 'quintal_pousada', em: 5 }] },
        resposta: [n('A Torre paga vinte florins pela horta. Abelardo pergunta se pode alugar o convés aos sobrinhos. Ninguém pensou em dizer que não.')],
      },
      {
        texto: 'Cobrar do dono do navio: a estadia e as couves.',
        efeitos: { tesouro: 50, 'rel.tal': -4, almanaque: 'encalhe' },
        resposta: [n('A companhia paga a estadia em silêncio. Pelas couves, manda uma carta de três páginas contestando o valor de cada folha.')],
      },
    ],
  },
  {
    id: 'visita_escola', momento: 'manha', peso: 4, quando: { diaMin: 4, diaMax: 13 }, lugar: 'gabinete',
    falas: [
      n('Vinte e seis crianças entram no gabinete, com a professora Celeste Janeiro. Uma delas puxa a alavanca que não se deve puxar. O navio lá embaixo dá um pulinho.'),
      n('Tito Recreio, nove anos, levanta a mão. “Se todo mundo precisa da gente, por que ninguém gosta da gente?”'),
      f('iris', 'triste', 'Eu respondo a perguntas de ministros há quarenta anos. Essa, eu passo.'),
    ],
    escolhas: [
      {
        texto: '“Quem precisa da gente tem medo. Medo parece raiva de longe.”',
        efeitos: { povo: 5, flag: 'tito_verdade', agenda: [{ evento: 'redacao_tito', em: 5 }] },
        resposta: [n('Tito escreve isso na mão, com caneta. A professora pergunta se pode usar na prova.')],
      },
      {
        texto: '“Gostam. Só não sabem dizer sem mandar um navio.”',
        efeitos: { povo: 5, tensao: -1, flag: 'tito_doce', agenda: [{ evento: 'redacao_tito', em: 5 }] },
        resposta: [n('A turma vota. Dezesseis acham que é verdade, dez acham que você quer ser {simpático|simpática}. Tito votou nos dois lados, para não errar.')],
      },
      {
        texto: 'Deixar que ele dê uma ordem à Corrente.',
        efeitos: { povo: 7, 'rel.tal': -2, flag: 'tito_corrente', agenda: [{ evento: 'redacao_tito', em: 5 }] },
        resposta: [n('“Desce!”, grita ele no rádio, com toda a força. A Corrente desce. Um cruzador talassiano espera dois minutos a mais, muito educado, sem saber por quê.')],
      },
    ],
  },
  {
    id: 'mastro', momento: 'manha', peso: 3, quando: { diaMin: 8, diaMax: 16 }, lugar: 'doca',
    falas: [
      n('Ao manobrar um guindaste, Baltazar derrubou o mastro de um veleiro talassiano. O veleiro pertence a um primo do primo do Rei. O mastro caiu em cima do bolo.'),
      f('baltazar', 'surpreso', 'Que bolo? Ah. Aquele bolo. Eu achei que era decoração do mastro.'),
      f('cassandra', 'serio', 'Era de casamento. De nove andares. Um para cada ano de noivado, querid{o|a}. Restaram dois andares e meio.', { diaMin: 3 }),
    ],
    escolhas: [
      {
        texto: 'Mandar Perpétua Sesta fazer outro bolo até a tarde.',
        requer: { min: { tesouro: 30 } }, motivo: 'Faltam florins: custa 30.',
        efeitos: { tesouro: -30, 'rel.tal': 5, povo: 2 },
        resposta: [n('Fica pronto às seis, com nove andares e um pequeno mastro de açúcar no topo. A noiva chora. Baltazar também, mas por motivos dele.')],
      },
      {
        texto: 'Deixar Baltazar se explicar com o noivo.',
        aposta: {
          chance: 0.5,
          sucesso: {
            efeitos: { 'rel.tal': 4, povo: 4, 'cartas.favor': 1 },
            resposta: [f('baltazar', 'feliz', 'Ele riu! Disse que o mastro foi a parte mais bonita da festa. Agora sou padrinho. O que um padrinho faz?')],
          },
          falha: {
            efeitos: { 'rel.tal': -6, tensao: 2 },
            resposta: [f('baltazar', 'triste', 'Eu disse que o bolo estava seco mesmo. Achei que ia ajudar. Não ajudou.')],
          },
        },
      },
      {
        texto: 'Declarar que o mastro estava mal estacionado.',
        efeitos: { 'rel.tal': -4, povo: 3, tesouro: 20 },
        resposta: [n('A lei do porto diz que mastro não pode ficar a menos de três metros de bolo. A lei foi escrita esta manhã, mas é uma lei.')],
      },
    ],
  },
  {
    id: 'lagosta', momento: 'manha', peso: 3, quando: { diaMin: 3, diaMax: 15 }, lugar: 'gabinete',
    falas: [
      n('Dois delegados disputam uma lagosta. Se ela anda no fundo do mar, é da pesca de um. Se nada, é da pesca do outro. A lagosta está num balde, muito ouvida e pouco consultada.'),
      f('iris', 'neutro', 'Dois países quase foram à guerra por isto. Este processo tem vinte e dois volumes. A lagosta é a mesma desde o volume quatro.'),
    ],
    escolhas: [
      {
        texto: 'Decidir: ela anda. Eu vi andar.',
        efeitos: { 'rel.liv': 3, 'rel.mer': -3, almanaque: 'lagosta' },
        resposta: [n('A lagosta, ao ouvir isso, dá uma nadada. O delegado que perdeu pede que conste em ata. A que ganhou finge que não viu.')],
      },
      {
        texto: 'Decidir: ela nada. Basta olhar para o balde.',
        efeitos: { 'rel.mer': 3, 'rel.liv': -3, almanaque: 'lagosta' },
        resposta: [n('A lagosta anda até o canto do balde e fica lá, ofendida, com as duas pinças cruzadas. Ninguém sabia que elas sabiam cruzar.')],
      },
      {
        texto: 'Pôr a lagosta em cativeiro e pedir um parecer científico.',
        efeitos: { povo: 3, tesouro: -20, 'rel.liv': 1, 'rel.mer': 1, almanaque: 'lagosta' },
        resposta: [n('Três dias depois, a dra. Olímpia Noa entrega o laudo: “inconclusivo, porém excelente”. Falta o balde. Falta também uma panela.')],
      },
    ],
  },
  {
    id: 'corte_em_viagem', momento: 'manha', peso: 3, quando: { diaMin: 9, diaMax: 18 }, lugar: 'gabinete',
    falas: [
      n('Uma família real em fuga atraca de madrugada: três navios, uma biblioteca, dois pianos, um rei de chinelos e uma rainha que não para de contar malas.'),
      n('“Perdemos o país por uma semana”, explica o rei, “e gostaria de abrir os portos do lugar onde ficarmos. É o que se faz.”'),
      f('iris', 'surpreso', 'Quer dizer que ele quer assinar uma lei sobre o nosso porto. De chinelos.'),
    ],
    escolhas: [
      {
        texto: 'Hospedar a corte, com os pianos, até segunda-feira.',
        requer: { min: { tesouro: 60 } }, motivo: 'Faltam florins: custa 60.',
        efeitos: { tesouro: -60, 'rel.liv': 5, povo: 4, almanaque: 'portos_1808' },
        resposta: [n('Na segunda-feira voltam para casa com o país recuperado. Deixam um piano, um tratado de amizade e um rei que aprendeu a fritar ovo.')],
      },
      {
        texto: 'Aceitar o decreto dele. Só para ver no papel.',
        efeitos: { 'rel.liv': 4, 'rel.mer': 3, 'rel.tal': -4, almanaque: 'portos_1808' },
        resposta: [
          n('“Ficam abertos os portos a todas as nações amigas.” É bonito. Não vale nada, mas a Meridiana já mandou emoldurar uma cópia.'),
          f('cassandra', 'serio', 'Nossos reis abrem portos, querid{o|a}. Os dos outros abrem malas.', { diaMin: 3 }),
        ],
      },
      {
        texto: 'Desejar boa viagem e indicar o porto seguinte.',
        efeitos: { 'rel.liv': -4, tensao: -1, almanaque: 'portos_1808' },
        resposta: [n('Os três navios vão embora. No cais fica uma mala que ninguém reclamou, cheia de sapatos do rei. Todos do pé esquerdo.')],
      },
    ],
  },
  {
    id: 'tabuas', momento: 'manha', peso: 4, quando: { diaMin: 8, diaMax: 14 }, lugar: 'doca',
    falas: [
      n('Os estivadores entregam uma tábua com vinte e uma exigências, pintadas à mão. Se não forem atendidas, amanhã ninguém carrega nem descarrega nada.'),
      f('baltazar', 'serio', 'Li todas, {Guardião|Guardiã}. A dezenove é minha. As outras são justas.'),
      n('A dezenove diz: “um dia de folga para quem tem mãe”. Baltazar tem mãe. Ela está atrás dele, conferindo a tábua.'),
    ],
    escolhas: [
      {
        texto: 'Assinar as vinte e uma.',
        requer: { min: { tesouro: 80 } }, motivo: 'Faltam florins: custa 80.',
        efeitos: { tesouro: -80, povo: 10, 'rel.mer': -4, almanaque: 'greve', flag: 'tabuas_assinadas', agenda: [{ evento: 'tabuas_voltam', em: 4 }] },
        resposta: [n('A tábua é pregada na parede do porto. Otília Serão, oitenta e um anos, dá a primeira martelada. A segunda acerta o dedo de Baltazar. A dezenove entra em vigor imediatamente.')],
      },
      {
        texto: 'Negociar as mais caras e assinar o resto.',
        efeitos: { tesouro: -30, povo: 4, 'rel.mer': -1, almanaque: 'greve', agenda: [{ evento: 'tabuas_voltam', em: 4 }] },
        resposta: [n('Vão para a tábua quinze, com seis para “ver no mês que vem”. Alguém escreve embaixo, pequenino: “mês que vem está escrito a lápis”.')],
      },
      {
        texto: 'Dizer que não. O porto tem de seguir.',
        efeitos: { povo: -8, 'rel.mer': 3, tensao: 1, almanaque: 'greve', flag: 'tabuas_recusadas', agenda: [{ evento: 'tabuas_voltam', em: 4 }] },
        resposta: [f('baltazar', 'triste', 'Então amanhã a carga dorme. (Pausa.) Eu queria tanto que fosse {o senhor|a senhora} a pessoa que ia assinar.'), n('No dia seguinte o cais está limpíssimo e absolutamente parado. Um silêncio desse tamanho custa caro.')],
      },
    ],
  },
  {
    id: 'nitrato', momento: 'manha', peso: 4, quando: { diaMin: 9, diaMax: 15 }, lugar: 'doca',
    falas: [
      n('No galpão sete há duas mil e setecentas toneladas de um pó branco apreendido há seis anos, de um navio que já afundou. O rótulo diz “fertilizante”. O guarda fuma na porta.'),
      n('O fiscal explica com calma: “É fertilizante. Também é outra coisa. Noventa florins para que nada aconteça. É difícil de vender isso, eu sei, porque nunca vai aparecer no jornal.”'),
    ],
    escolhas: [
      {
        texto: 'Pagar e levar tudo embora hoje.',
        requer: { min: { tesouro: 90 } }, motivo: 'Faltam florins: custa 90.',
        efeitos: { tesouro: -90, povo: 2, flag: 'nitrato_removido' },
        resposta: [n('O galpão fica vazio. Nada acontece. É a melhor coisa que você faz na semana, e ninguém nunca vai saber.'), f('iris', 'neutro', 'Eu sei. Adequado.')],
      },
      {
        texto: 'Trancar o galpão e proibir o cigarro do guarda.',
        efeitos: { tesouro: -20, agenda: [{ evento: 'nitrato_fogo', em: 4 }] },
        resposta: [n('Cadeado novo, placa nova. O guarda concorda que é perigoso e acende um cigarro para pensar no assunto.')],
      },
      {
        texto: 'Vender ao primeiro que quiser.',
        efeitos: { tesouro: 70, 'rel.liv': -3, tensao: 3 },
        resposta: [n('Some em uma noite. O comprador não quis recibo nem deu o nome. Você tem setenta florins e um motivo a mais para acordar às quatro da manhã.')],
      },
    ],
  },
  {
    id: 'quarentena', momento: 'manha', peso: 3, quando: { diaMin: 7, diaMax: 17 }, lugar: 'doca',
    falas: [
      n('Um navio de passageiros traz bandeira amarela no mastro: febre a bordo. Cento e doze pessoas, dois médicos, um padre e um cachorro que passa muito bem.'),
      f('iris', 'serio', 'Na parede do ambulatório ainda está a letra do Elias: “febre a bordo não é culpa a bordo”. O resto da frase é com {o senhor|a senhora}.'),
      n('A dra. Olímpia Noa olha pela luneta e conta os que tossem. Para no quarenta e dois. “Posso cuidar”, diz ela, “se tiver onde.”'),
    ],
    escolhas: [
      {
        texto: 'Abrir o hospital do porto para eles.',
        requer: { obra: 'hospital' }, motivo: 'Exige o Hospital.',
        efeitos: { povo: 5, 'rel.liv': 4, 'cartas.favor': 1, almanaque: 'resgate', 'estat.resgates': 1 },
        resposta: [n('No décimo dia o último sai andando. Volta para agradecer e pega um resfriado. Fica mais três dias, por comodidade.')],
      },
      {
        texto: 'Montar barracas no cais, longe das casas.',
        requer: { min: { tesouro: 40 } }, motivo: 'Faltam florins: custa 40.',
        efeitos: { tesouro: -40, povo: 1, 'rel.liv': 3, almanaque: 'resgate' },
        resposta: [n('Vigia reclama durante dois dias. No terceiro, leva sopa. No quarto, já conhece todos pelo nome e reclama de outra coisa.')],
      },
      {
        texto: 'Deixar que fiquem ao largo, com comida e remédio.',
        efeitos: { povo: -4, 'rel.liv': -2, almanaque: 'resgate' },
        resposta: [n('Fica todo mundo bem, no fim. Só que às nove da noite, por três semanas, eles acenam uma lanterna para a cidade. A cidade nunca soube se devia acenar de volta.')],
      },
    ],
  },
  {
    id: 'moeda_falsa', momento: 'manha', peso: 3, quando: { diaMin: 4, diaMax: 15 }, lugar: 'gabinete',
    falas: [
      n('Filomena Sesta, setenta e quatro anos, imprime notas falsas no quintal. O cabo Damião trouxe as provas: sete mil florins, um varal e um bolo.'),
      n('As notas são melhores do que as verdadeiras. No lugar do Ministro, Filomena pôs o próprio cachorro. Ele tem uma expressão mais honesta.'),
      f('iris', 'neutro', 'Tenho duas dessas na bolsa. Achei que eram as novas.'),
    ],
    escolhas: [
      {
        texto: 'Prender Filomena, com todo o respeito.',
        efeitos: { povo: -6, 'rel.mer': 2 },
        resposta: [n('Ela vai de braço dado com o cabo e leva o bolo. À noite a delegacia inteira come bolo e joga cartas. A próxima nota sai com o cabo no retrato.')],
      },
      {
        texto: 'Contratá-la para consertar o farol velho.',
        efeitos: { povo: 5, tesouro: 30, almanaque: 'farol' },
        resposta: [n('Filomena conserta as engrenagens, a lâmpada e a contabilidade do farol. A luz volta mais forte. A sombra de um cachorro aparece no mar de quarenta em quarenta segundos.')],
      },
      {
        texto: 'Ficar com as notas. Ninguém percebeu até agora.',
        efeitos: { tesouro: 60, 'rel.tal': -3, 'rel.mer': -3, povo: -2 },
        resposta: [n('Você paga três fornecedores com o cachorro. Um deles volta no dia seguinte, sorrindo, e pergunta se há troco em gato.')],
      },
    ],
  },
  {
    id: 'farol_patrocinado', momento: 'manha', peso: 2, quando: { diaMin: 6, diaMax: 17 }, lugar: 'farol',
    falas: [
      f('zaira', 'feliz', 'Boa notícia: a Meridiana vai patrocinar o farol! Pagamos a lâmpada, a tinta e o salário do avô da Nina.', { diaMin: 5 }),
      n('Em troca, o farol passa a piscar três vezes, pausa, uma vez. É a música do comercial do refrigerante Zênite. Dá para ouvir com os olhos.'),
      f('nina', 'bravo', 'Meu avô diz que o farol pisca para quem está perdido, não para quem está com sede. Câmbio!'),
    ],
    escolhas: [
      {
        texto: 'Aceitar. O farol precisa de lâmpada.',
        efeitos: { tesouro: 60, 'rel.mer': 4, povo: -4, almanaque: 'farol' },
        resposta: [n('Os navios de Meridiana passam assobiando. Os outros entram na baía cantando sem querer, e brigam com quem estava no leme.')],
      },
      {
        texto: 'Aceitar a lâmpada, recusar a música.',
        efeitos: { 'rel.mer': 1, tesouro: 25, almanaque: 'farol' },
        resposta: [f('zaira', 'neutro', 'Sem a música, a marca não paga o salário. Mas, vá lá, fica a lâmpada. Ela já estava embalada para presente.', { diaMin: 5 })],
      },
      {
        texto: 'Recusar e pagar a lâmpada do próprio bolso.',
        requer: { min: { tesouro: 30 } }, motivo: 'Faltam florins: custa 30.',
        efeitos: { tesouro: -30, povo: 5, 'rel.mer': -3, almanaque: 'farol' },
        resposta: [f('nina', 'feliz', 'O vovô chorou e disse que era a fumaça. Não tinha fumaça. Era a lâmpada nova. Câmbio!')],
      },
    ],
  },
  {
    id: 'retrato_galeria', momento: 'manha', peso: 3, quando: { diaMin: 5, diaMax: 12 }, lugar: 'palacio',
    falas: [
      n('Na galeria dos Guardiões, o pintor terminou o retrato que vai ficar ao lado do seu: Elias Matinas, mãos nas costas, com cara de quem espera uma balsa.'),
      n('No fundo do quadro, no meio do canal, há um barquinho de chaminé torta. Você pergunta ao pintor se foi descuido.'),
      f('iris', 'neutro', 'O pintor queria endireitar. Elias não deixou. Disse que era “um retrato de família”. Família de quem, não sei.'),
    ],
    escolhas: [
      {
        texto: 'Pendurar assim, torta como está.',
        efeitos: { povo: 3, flag: 'retrato_torto' },
        resposta: [n('Ficou na parede do fundo. Pode ser o ângulo da luz, mas o barquinho parece mais perto cada vez que você olha.')],
      },
      {
        texto: 'Pedir ao pintor que olhe o barco de perto.',
        efeitos: { 'cartas.segredo': 1 },
        resposta: [n('O pintor põe os óculos. No casco do barquinho, em letra de meio milímetro, há um nome que não é de navio: uma lista de horários de maré. Ele não lembra de ter pintado isso.')],
      },
    ],
  },
  {
    id: 'mensagens_ao_vento', momento: 'manha', peso: 3, quando: { diaMin: 9, diaMax: 18 }, lugar: 'radio',
    falas: [
      n('Num mar de guerra ao sul, os navios passaram a escrever recados no lugar do destino. A Nina lê a lista em voz alta no rádio, sem saber por que ninguém fala mais.'),
      f('nina', 'neutro', '“Só cebola.” “Tripulação toda de Pomar.” “Mãe, estou bem.” “Não somos de ninguém.” “Por favor.” Câmbio.'),
      f('iris', 'serio', 'O seguro subiu trezentos por cento esta manhã. A cebola também. O “por favor” continua de graça, e é o que mais usam.'),
    ],
    escolhas: [
      {
        texto: 'Mandar um navio de resgate até lá.',
        requer: { min: { tesouro: 60 } }, motivo: 'Faltam florins: custa 60.',
        efeitos: { tesouro: -60, 'rel.liv': 6, 'rel.sem': 4, tensao: 1, almanaque: ['mar_vermelho', 'resgate'], 'estat.resgates': 1 },
        resposta: [n('Voltam com onze tripulantes e um papagaio que agora só diz “só cebola”. Vai dar trabalho, mas menos do que o contrário.')],
      },
      {
        texto: 'Oferecer escolta de Véspera, paga por quem puder.',
        efeitos: { tesouro: 40, 'rel.mer': 2, 'rel.liv': -3, almanaque: ['mar_vermelho', 'seguro'] },
        resposta: [n('Quem podia pagar passou bem. Os outros escreveram “só cebola” com letra maior.')],
      },
      {
        texto: 'Responder a todos no rádio. Um por um.',
        efeitos: { povo: 3, 'rel.liv': 2, almanaque: ['mar_vermelho', 'seguro'] },
        resposta: [f('nina', 'feliz', '“Mãe, estou bem” respondeu! Disse que a mãe também está. Mandou um beijo para você e outro para a Torre. Câmbio!')],
      },
    ],
  },
  {
    id: 'bandeira_por_correio', momento: 'manha', peso: 2, quando: { diaMin: 5, diaMax: 14 }, lugar: 'gabinete',
    falas: [
      n('Chega pelo correio um catálogo do Cantão de Vidro, com bandeiras de registro. O Cantão não tem mar, nem rio, nem piscina pública. Tem quatrocentos navios registrados.'),
      n('“Para sua comodidade”, diz o folheto, “a sua frota pode ser nossa em duas horas. Pergunte pelo desconto familiar.”'),
      f('iris', 'serio', 'O Tácito Cristal assina o folheto. É a primeira vez que o vejo responder a alguma coisa.', { diaMin: 8 }),
    ],
    escolhas: [
      {
        texto: 'Proibir navio de bandeira comprada na Corrente.',
        efeitos: { 'rel.liv': -5, 'rel.tal': 4, 'rel.bor': 3, almanaque: ['bandeira', 'frota_fantasma'] },
        resposta: [n('O Cantão manda uma carta de quarenta páginas. Em nenhuma aparece a palavra “mar”.')],
      },
      {
        texto: 'Cobrar uma taxa especial por bandeira de catálogo.',
        efeitos: { tesouro: 50, 'rel.liv': -2, 'rel.sem': -2, almanaque: 'bandeira' },
        resposta: [n('O catálogo passa a ter uma página nova: “Válida em Vigia (consulte)”. A consulta é paga.')],
      },
      {
        texto: 'Pedir uma bandeira para Isenta.',
        efeitos: { povo: 5, 'rel.liv': 2, almanaque: 'bandeira' },
        resposta: [n('A gata passa a navegar com registro do Cantão de Vidro, número 401. Atravessa a Corrente duas vezes por dia, em situação perfeitamente legal, e continua sem pagar.')],
      },
    ],
  },
  {
    id: 'ponte', momento: 'manha', peso: 2, quando: { diaMin: 3, diaMax: 12 }, lugar: 'telefone',
    falas: [
      f('otavio', 'feliz', '{Guardião|Guardiã}! O Ministério inaugurou uma ponte sobre o canal! Fita cortada, banda, autoridade, tudo!'),
      f('iris', 'neutro', 'Falta dizer a ele que ela ficou dois metros abaixo do mastro de quase todos os navios.'),
      f('otavio', 'surpreso', 'Dois metros? Isso é muito ou pouco? Eu estava olhando a fita.'),
    ],
    escolhas: [
      {
        texto: 'Mandar os navios baixarem o mastro na hora de passar.',
        efeitos: { 'rel.liv': -2, 'rel.bor': 2, povo: 3 },
        resposta: [n('Todos passam ajoelhados. De longe parece que o mar inteiro está rezando pela ponte. A ponte retribui rangendo.')],
      },
      {
        texto: 'Pedir ao Ministério que suba dois metros. Em papel timbrado.',
        efeitos: { tesouro: -20, 'rel.tal': 1, 'rel.mer': 1 },
        resposta: [f('otavio', 'feliz', 'Aprovado! Dois metros! Vamos inaugurar a subida. Já marquei a banda.')],
      },
      {
        texto: 'Alugar a ponte para quem quiser atravessar a pé.',
        efeitos: { tesouro: 45, povo: 2 },
        resposta: [n('A primeira a atravessar é Isenta, devagar, de rabo erguido, no meio da pista. O pedágio vai à sede da concessionária e ninguém devolve o troco.')],
      },
    ],
  },
];

export const EVENTOS_AVULSOS = [...MANHA];
