// O mundo vivo: o que bate à porta da Torre de manhã, no meio do turno e quando a luz já devia estar apagada.

const f = (quem, humor, texto, quando) => (quando ? { quem, humor, texto, quando } : { quem, humor, texto });
const n = (texto, quando) => f('narrador', 'neutro', texto, quando);

// ================================================================ MANHÃ
const MANHA = [
  {
    id: 'terca_na_terca', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 2, diaMax: 6 }, lugar: 'doca',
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
    id: 'pombo', momento: ['manha', 'turno'], peso: 5, quando: { diaMin: 3, diaMax: 12 }, lugar: 'gabinete',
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
    id: 'quintal', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 3, diaMax: 13 }, lugar: 'doca',
    falas: [
      n('Abelardo Bissexto, relojoeiro, acordou, abriu a cortina e viu um navio. Mora a quarenta metros da água. O navio também, agora.'),
      n('O cargueiro entrou na horta durante a noite, de leve, sem quebrar nem um vidro. A tripulação ainda dormia. O dono da casa também.'),
      n('“Não tenho nada contra ele”, diz Abelardo. “Só queria saber se paga aluguel ou se já é da família.”'),
    ],
    escolhas: [
      {
        texto: 'Puxar o navio com o rebocador do porto.',
        requer: { obra: 'rebocador' }, motivo: 'Exige o Segundo Rebocador.',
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
    id: 'visita_escola', momento: ['manha', 'turno'], peso: 8, quando: { diaMin: 4, diaMax: 13 }, lugar: 'gabinete',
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
    id: 'mastro', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 8, diaMax: 16 }, lugar: 'doca',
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
    id: 'lagosta', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 3, diaMax: 15 }, lugar: 'gabinete',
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
    id: 'corte_em_viagem', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 9, diaMax: 18 }, lugar: 'gabinete',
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
    id: 'tabuas', momento: ['manha', 'turno'], peso: 8, quando: { diaMin: 8, diaMax: 14 }, lugar: 'doca',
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
    id: 'nitrato', momento: ['manha', 'turno'], peso: 7, quando: { diaMin: 9, diaMax: 15 }, lugar: 'doca',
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
    id: 'quarentena', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 7, diaMax: 17 }, lugar: 'doca',
    falas: [
      n('Um navio de passageiros traz bandeira amarela no mastro: febre a bordo. Cento e doze pessoas, dois médicos, um padre e um cachorro que passa muito bem.'),
      f('iris', 'serio', 'Na parede do ambulatório ainda está a letra do Elias: “febre a bordo não é culpa a bordo”. O resto da frase é com {o senhor|a senhora}.'),
      n('A dra. Olímpia Noa olha pela luneta e conta os que tossem. Para no quarenta e dois. “Posso cuidar”, diz ela, “se tiver onde.”'),
    ],
    escolhas: [
      {
        texto: 'Abrir o hospital do porto para eles.',
        requer: { obra: 'hospital' }, motivo: 'Exige o Hospital do Porto.',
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
    id: 'moeda_falsa', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 4, diaMax: 15 }, lugar: 'gabinete',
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
    id: 'farol_patrocinado', momento: ['manha', 'turno'], peso: 2, quando: { diaMin: 6, diaMax: 17 }, lugar: 'farol',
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
    id: 'retrato_galeria', momento: ['manha', 'turno'], peso: 3, quando: { diaMin: 5, diaMax: 12 }, lugar: 'palacio',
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
    id: 'mensagens_ao_vento', momento: ['manha', 'turno'], peso: 5, quando: { diaMin: 9, diaMax: 18 }, lugar: 'radio',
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
    id: 'bandeira_por_correio', momento: ['manha', 'turno'], peso: 2, quando: { diaMin: 5, diaMax: 14 }, lugar: 'gabinete',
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
    id: 'ponte', momento: ['manha', 'turno'], peso: 2, quando: { diaMin: 3, diaMax: 12 }, lugar: 'telefone',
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

// ================================================================ NO MEIO DO TURNO
const TURNO = [
  {
    id: 'encalhe', momento: 'turno', peso: 4, quando: { diaMin: 4, diaMax: 17 }, lugar: 'mar',
    falas: [
      n('O vento vira um navio de quatrocentos metros, e ele fica atravessado no canal, com o nariz numa margem e a popa na outra. Atrás dele, a fila inteira.'),
      n('A única máquina por perto é uma escavadeirinha. Ao lado do casco, parece um brinquedo que alguém esqueceu. O operador cava sem olhar para cima.'),
      f('iris', 'neutro', 'Já recebemos onze pedidos de explicação e dezenove sugestões. Uma delas é “empurrar com força”.'),
    ],
    escolhas: [
      {
        texto: 'Mandar o rebocador puxar na maré.',
        requer: { obra: 'rebocador' }, motivo: 'Exige o Segundo Rebocador.',
        efeitos: { povo: 4, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 2, almanaque: 'encalhe' },
        resposta: [n('O navio se solta com um suspiro. A fila buzina em coro. A maior parte dos aplausos vai para a escavadeirinha.')],
      },
      {
        texto: 'Parar tudo e cavar até soltar.',
        efeitos: { horas: -2, povo: 4, almanaque: 'encalhe' },
        resposta: [n('Duas horas depois a proa desliza três palmos. Basta. O operador desliga a máquina, come o sanduíche e pergunta se pode ficar com a pá.')],
      },
      {
        texto: 'Descarregar caixotes até ele boiar.',
        efeitos: { tesouro: -50, 'rel.mer': 3, 'armazem.industria': 1, almanaque: 'encalhe' },
        resposta: [n('O navio sobe como quem tira as botas. Sobram caixotes no cais, e ninguém consegue provar de quem são.')],
      },
    ],
  },
  {
    id: 'neblina', momento: 'turno', peso: 6, quando: { clima: 'nevoa', diaMin: 3 }, lugar: 'mar',
    falas: [
      n('A névoa engole a Corrente. Há seis navios lá embaixo que se ouvem e não se veem.'),
      n('As nove irmãs Novena, da pensão do porto, descem ao cais e começam a cantar. É assim desde a bisavó: quem segue a voz acha a terra.'),
      n('“Da última vez éramos dez”, diz a mais velha. “A décima se casou com um capitão que errou o cais.”'),
    ],
    escolhas: [
      {
        texto: 'Pedir que cantem a tarde toda. A Torre paga a sopa.',
        efeitos: { tesouro: -20, povo: 5, 'rel.liv': 2 },
        resposta: [n('Cinco navios acertam o cais. O sexto acerta a pensão. As irmãs voltam a ser oito, e o coro procura uma novata.')],
      },
      {
        texto: 'Usar a sirene do porto, que é mais alta.',
        efeitos: { povo: -3, tensao: -1 },
        resposta: [n('A sirene funciona e acorda até quem já estava acordado. As irmãs vão embora em fila. À noite, na pensão, a sopa da Torre vem fria.')],
      },
      {
        texto: 'Que cada um buzine por si.',
        aposta: {
          chance: 0.5,
          sucesso: { efeitos: { povo: 2 }, resposta: [n('É barulhento, é feio e dá certo. As irmãs aplaudem de luva, para não parecer apoio.')] },
          falha: { efeitos: { 'rel.mer': -4, tesouro: -30 }, resposta: [n('Dois cargueiros se cumprimentam de proa. Um amassado em cada um. As seguradoras já discutem quem disse “bom dia” primeiro.')] },
        },
      },
    ],
  },
  {
    id: 'dois_socorros', momento: 'turno', peso: 4, quando: { diaMin: 6, diaMax: 19 }, lugar: 'radio',
    falas: [
      f('nina', 'serio', 'Dois socorros ao mesmo tempo! Um iate da Meridiana, com um furo, e um pesqueiro de Coral, com quatro pessoas. Câmbio!'),
      n('Há um barco de salvamento. O dono do iate promete pagar o combustível do ano. O pesqueiro está mais longe e não promete nada.'),
      f('nina', 'triste', 'O pescador só perguntou “vocês vêm?”. Eu disse que ia perguntar. Câmbio.'),
    ],
    escolhas: [
      {
        texto: 'Ir ao pesqueiro. O iate tem bote.',
        efeitos: { 'rel.liv': 6, povo: 4, 'rel.mer': -5, almanaque: 'resgate', 'estat.resgates': 1 },
        resposta: [f('nina', 'feliz', 'Pegaram os quatro! Um deles não para de falar do peixe que escapou. Diz que era enorme! Câmbio!')],
      },
      {
        texto: 'Ir ao iate e depois correr ao pesqueiro.',
        aposta: {
          chance: 0.5,
          sucesso: { efeitos: { 'rel.mer': 5, 'rel.liv': 3, tesouro: 30, almanaque: 'resgate', 'estat.resgates': 1 }, resposta: [n('Dá tempo. No barco de volta, o dono do iate oferece vinho. Os pescadores oferecem um casaco, que era do que ele precisava.')] },
          falha: { efeitos: { 'rel.mer': 5, tesouro: 30, 'rel.liv': -7, povo: -5, almanaque: 'resgate' }, resposta: [n('Os quatro foram achados à noite por outro pescador, agarrados a uma caixa de peixe. Estão vivos. Nenhum deles perguntou pela Torre.')] },
        },
      },
      {
        texto: 'Perguntar no cais quem tem remo e coragem.',
        requer: { min: { povo: 55 } }, motivo: 'Exige Povo em 55 ou mais.',
        efeitos: { povo: 5, 'rel.liv': 4, 'rel.mer': 2, almanaque: 'resgate', 'estat.resgates': 1 },
        resposta: [n('Onze barcos saem antes de você terminar a frase. Voltam todos, com quatro pessoas a mais e um remo a menos.')],
      },
    ],
  },
  {
    id: 'mina', momento: 'turno', peso: 3, quando: { diaMin: 10, diaMax: 18 }, lugar: 'mar',
    falas: [
      n('Um pescador aponta para a água. A cinquenta metros do cais balança uma bola preta com pontas. Em cima dela, uma gaivota dorme.'),
      f('iris', 'serio', 'É da guerra de antes. Elas se soltam do fundo e vêm devagar. A paz foi assinada, mas ninguém avisou as minas.'),
    ],
    escolhas: [
      {
        texto: 'Fechar o canal e mandar desarmar.',
        efeitos: { horas: -2, povo: 4, tensao: -2, almanaque: 'minas' },
        resposta: [n('A gaivota só sai mediante pão. Desarmada e pintada, a mina vira vaso no pátio da escola. Plantam manjericão.')],
      },
      {
        texto: 'Mandar um mergulhador, com a fila andando.',
        aposta: {
          chance: 0.7,
          sucesso: { efeitos: { tesouro: -30, povo: 2, almanaque: 'minas' }, resposta: [n('Ele volta com o alicate na mão e as pernas moles. Pede um café, põe seis colheres de açúcar e não mexe.')] },
          falha: { efeitos: { tesouro: -30, tensao: 6, povo: -3, almanaque: 'minas' }, resposta: [n('Ela explode longe de todos, com o mergulhador já no bote. Ninguém se fere. As três embaixadas ligam juntas, cada uma já sabendo de quem é a culpa.')] },
        },
      },
      {
        texto: 'Não contar a ninguém. Pode ser só uma boia.',
        efeitos: { povo: -2, tensao: 2, almanaque: 'minas', noticia: 'mina_calada' },
        resposta: [n('Fica decidido que é uma boia. O pescador ouve a decisão, concorda com a cabeça e passa a voltar para casa pelo caminho mais comprido.')],
      },
    ],
  },
  {
    id: 'baleia', momento: 'turno', peso: 3, quando: { diaMin: 5, diaMax: 16 }, lugar: 'mar',
    falas: [
      n('Uma baleia branca entra no canal, encosta no cais e pede carinho. Usa um colete. No colete está escrito “Propriedade da Marinha”. O nome do país foi arrancado.'),
      f('iris', 'neutro', 'As três embaixadas acabam de informar que não perderam nenhuma baleia. Ninguém tinha perguntado.'),
    ],
    escolhas: [
      {
        texto: 'Tirar o colete e deixar a baleia ir.',
        efeitos: { povo: 6, 'rel.liv': 2, almanaque: 'navio_espiao' },
        resposta: [n('Ela dá uma volta em torno da Torre, sem pressa, e vai. No dia seguinte está de volta. Descobriu que aqui ninguém manda nela.')],
      },
      {
        texto: 'Guardar o colete e estudar o fecho.',
        efeitos: { 'cartas.segredo': 1, 'rel.bor': -2, tensao: 1, almanaque: 'navio_espiao' },
        resposta: [n('No forro há uma câmera e um bilhete de treinador: “ela gosta de arenque e de elogio”. A Boreal garante que não é a letra de ninguém de lá.')],
      },
      {
        texto: 'Contratar a baleia para o porto.',
        efeitos: { povo: 5, tesouro: -20, almanaque: 'navio_espiao' },
        resposta: [n('Cargo: baleia. Salário: arenque. Atribuições: nenhuma. É a única funcionária que cumpre a descrição inteira.')],
      },
    ],
  },
  {
    id: 'casamento', momento: 'turno', peso: 3, quando: { diaMin: 6, diaMax: 15 }, lugar: 'mar',
    falas: [
      n('Dois barcos param lado a lado bem no meio do canal. Num, a noiva. No outro, o noivo. São de países que não se falam, e o meio é o único lugar onde os dois podem estar.'),
      n('O artigo nove do Regulamento proíbe, em trânsito: festa, música e porcos. No convés há festa, música e quatro porcos de laço.'),
      f('iris', 'neutro', 'O artigo nove nasceu de outro casamento. Confiscaram os porcos. O casal está bem. Dos porcos nunca mais se soube.'),
    ],
    escolhas: [
      {
        texto: 'Suspender o artigo nove por uma hora.',
        efeitos: { horas: -1, povo: 6, 'rel.liv': 3, agenda: [{ evento: 'casamento_volta', em: 4 }] },
        resposta: [n('O juiz Anselmo Século casa os dois aos gritos, de um barco para o outro. O “sim” volta com eco e vale por dois. A fila buzina no tom da marcha.')],
      },
      {
        texto: 'Cumprir a lei e confiscar os porcos.',
        efeitos: { tesouro: 20, povo: -5, flag: 'porcos_confiscados', agenda: [{ evento: 'casamento_volta', em: 4 }] },
        resposta: [n('Lei cumprida. Os quatro porcos passam a noite na Torre, de laço, olhando para você com uma dignidade que o Regulamento não previa.')],
      },
      {
        texto: 'Assinar como testemunha e não ver porco nenhum.',
        efeitos: { povo: 4, 'rel.liv': 3, 'rel.tal': -2, agenda: [{ evento: 'casamento_volta', em: 4 }] },
        resposta: [n('O papel pergunta de que lado do canal foi a cerimônia. Você escreve “no meio”. Dois ministérios vão passar anos discutindo essa palavra.')],
      },
    ],
  },
  {
    id: 'capitao_mudo', momento: 'turno', peso: 3, quando: { diaMin: 3, diaMax: 15 }, lugar: 'mar',
    falas: [
      n('Um capitão perdeu a voz e responde desenhando. Você pergunta pela carga. Ele desenha um porco, uma lua e um cano.'),
      f('iris', 'serio', 'Se for a carga, é um circo. Se for um recado, é uma ameaça. Se for o motivo da viagem, é amor.'),
    ],
    escolhas: [
      {
        texto: 'Pegar o lápis e perguntar desenhando.',
        efeitos: { povo: 2, 'rel.liv': 4 },
        resposta: [n('É um teatro de crianças: porco de pano, lua de papelão, cano de órgão. O último desenho dele é a Torre, com você na janela. O nariz está exagerado.')],
      },
      {
        texto: 'Mandar passar. Lua não paga imposto.',
        aposta: {
          chance: 0.65,
          sucesso: { efeitos: { 'rel.liv': 3, povo: 2 }, resposta: [n('Era um teatro de crianças. No porto seguinte estreiam uma peça nova: a história de uma Torre que não fez perguntas.')] },
          falha: { efeitos: { tensao: 3, 'rel.tal': -2 }, resposta: [n('O porco era de pano, a lua era de papelão. O cano era um cano. De quatro polegadas, com rodas.')] },
        },
      },
      {
        texto: 'Pedir um depoimento completo, por escrito.',
        efeitos: { 'rel.liv': -2, 'cartas.segredo': 1 },
        resposta: [n('Sete páginas. Na terceira, sem querer, ele conta onde certos navios param no escuro para trocar de nome. Pede para riscar. Já foi carimbado.')],
      },
    ],
  },
  {
    id: 'quem_chegou_antes', momento: 'turno', peso: 3, quando: { diaMin: 4, diaMax: 16, semFlag: 'embargo_aceito' }, lugar: 'mar',
    falas: [
      n('Um navio de Talássia e um da Boreal chegaram exatamente juntos. Cada capitão tem uma testemunha, que é o próprio relógio.'),
      n('O de Talássia propõe decidir pela idade da frota. O da Boreal propõe esperar até o outro cansar. Já faz uma hora.'),
    ],
    escolhas: [
      {
        texto: 'Uma corrida de bote até a boia. Remam os capitães.',
        aposta: {
          chance: 0.6,
          sucesso: { efeitos: { povo: 5, tensao: -3 }, resposta: [n('Chegam juntos outra vez. Saem da água abraçados, sem fôlego, cada um jurando que deixou o outro empatar.')] },
          falha: { efeitos: { povo: 3, 'rel.tal': -3, 'rel.bor': 1 }, resposta: [n('O bote talassiano vira a dez metros da boia. O capitão boreal volta para pescar o rival, com calma demais.')] },
        },
      },
      {
        texto: 'Isenta decide. A gata é neutra.',
        efeitos: { povo: 4, 'rel.tal': -1, 'rel.bor': 1 },
        resposta: [n('Põem a gata no cais, entre os dois. Ela olha para um, olha para o outro e vai dormir no navio boreal, que tem aquecedor. Ninguém recorre.')],
      },
      {
        texto: 'Passar os dois juntos, casco com casco.',
        efeitos: { 'rel.tal': 2, 'rel.bor': 2, tensao: -2, horas: -1 },
        resposta: [n('Sobra um palmo entre os cascos. No meio da travessia um marinheiro passa um sanduíche para o outro lado. O tratado não previa sanduíche.')],
      },
    ],
  },
  {
    id: 'naufragos', momento: 'turno', peso: 4, quando: { diaMin: 8, diaMax: 18 }, lugar: 'mar',
    falas: [
      n('Um cargueiro traz quarenta e três pessoas sentadas em cima dos caixotes. Foram tiradas da água há onze dias. Cinco portos aceitaram os caixotes.'),
      n('O capitão mostra a lista. A mesma resposta, cinco vezes. “A carga eles querem. O resto, dizem que é com o próximo.”'),
      f('iris', 'serio', 'O próximo somos nós. É sempre alguém.'),
    ],
    escolhas: [
      {
        texto: 'Que desçam todos. Papel se faz depois.',
        efeitos: { povo: 4, 'rel.liv': 5, tesouro: -40, 'cartas.favor': 1, flag: 'refugiados_acolhidos', almanaque: 'resgate', 'estat.resgates': 1 },
        resposta: [n('Perpétua Sesta reabre a padaria às onze da noite. A última a descer é uma menina, que pergunta se aqui também é “próximo”. “Não”, diz Perpétua. “Aqui é aqui.”')],
      },
      {
        texto: 'Só as crianças e quem estiver doente.',
        efeitos: { povo: 1, 'rel.liv': 1, tesouro: -20, almanaque: 'resgate', 'estat.resgates': 1 },
        resposta: [n('Dezessete descem. Um pai entrega a filha, ajeita o casaco dela e volta para cima dos caixotes. Ele acena até você sair da janela.')],
      },
      {
        texto: 'Mandar comida e indicar o porto seguinte.',
        efeitos: { povo: -6, 'rel.liv': -4, almanaque: 'resgate' },
        resposta: [n('O cargueiro segue. O capitão tira a lista do bolso e escreve “Vigia” na sexta linha, com a mesma resposta das outras.')],
      },
    ],
  },
  {
    id: 'desertor', momento: 'turno', peso: 14, quando: { diaMin: 10, diaMax: 16 }, lugar: 'doca',
    falas: [
      n('Um marinheiro talassiano pulou do navio e se abraçou à Corrente de Ferro. Tem dezenove anos, está encharcado e diz que dali não sai.'),
      f('cassandra', 'serio', 'O rapaz assinou um papel, querid{o|a}. Eu também assinei um papel aos dezenove. Não me abracei a nada.'),
      f('baltazar', 'neutro', 'Ele perguntou de quem é a Corrente. Eu disse que é de todo mundo. Ele falou: “então é minha também”.'),
    ],
    escolhas: [
      {
        texto: 'Dar asilo, por escrito.',
        efeitos: { povo: 5, 'rel.tal': -7, tensao: 2, flag: 'desertor_asilo', agenda: [{ evento: 'desertor_carta', em: 3 }] },
        resposta: [n('Baltazar desce com um cobertor e leva vinte minutos para soltar os braços do rapaz. Não era teimosia, explica depois. Era cãibra.')],
      },
      {
        texto: 'Devolver, com um pedido de clemência.',
        efeitos: { 'rel.tal': 5, povo: -4, agenda: [{ evento: 'desertor_devolvido', em: 3 }] },
        resposta: [n('Ele vai sem brigar. Na subida para o navio, olha para trás uma vez, e não é para você. É para a Corrente.')],
      },
      {
        texto: 'Mandar um bote. Dizer que o bote voltou vazio.',
        efeitos: { 'rel.tal': -3, povo: 3, flag: 'desertor_asilo', 'cartas.segredo': 1, agenda: [{ evento: 'desertor_carta', em: 3 }] },
        resposta: [
          f('cassandra', 'neutro', 'Vazio. Que pena. (Ela olha para os dois pares de pegadas molhadas no cais.) O mar é tão grande, não é?'),
          n('Na lavanderia do porto há um funcionário novo, muito calado, que dobra lençóis como quem dobra bandeiras.'),
        ],
      },
    ],
  },
  {
    id: 'greve_gaivotas', momento: 'turno', peso: 2, quando: { diaMin: 4, diaMax: 13 }, lugar: 'doca',
    falas: [
      n('As gaivotas pararam. Não voam, não gritam, não roubam pão. Estão em pé nos guindastes, todas viradas para a Torre. O porto não consegue trabalhar com elas olhando.'),
      f('iris', 'neutro', 'Isenta aderiu à greve. Como nunca trabalhou, ninguém notou a diferença.'),
    ],
    escolhas: [
      {
        texto: 'Oferecer peixe fresco e abrir negociação.',
        efeitos: { tesouro: -20, povo: 5, almanaque: 'greve' },
        resposta: [n('O acordo é assinado com uma pegada. Cinco minutos depois há gaivota em cima de tudo, inclusive do acordo.')],
      },
      {
        texto: 'Perguntar aos estivadores o que mudou.',
        efeitos: { povo: 4, horas: -1, almanaque: 'greve' },
        resposta: [n('Mudaram a lixeira de lugar. Voltam a lixeira. As gaivotas voltam a gritar. Os estivadores anotam: “parar todo mundo junto funciona”.')],
      },
    ],
  },
  {
    id: 'corrente_emperrada', momento: 'turno', peso: 3, quando: { diaMin: 3, diaMax: 14 }, lugar: 'mar',
    falas: [
      n('A Corrente de Ferro não desce. Quarenta toneladas de engrenagem, paradas por uma bicicleta. Na cestinha há um buquê ainda fresco.'),
      f('iris', 'surpreso', 'Esquadras inteiras tentaram parar esta máquina. Isto eu não ponho no relatório.'),
    ],
    escolhas: [
      {
        texto: 'Achar o dono antes de mexer em qualquer coisa.',
        efeitos: { horas: -1, povo: 6 },
        resposta: [n('É do carteiro. Ia pedir a mão da moça do correio e parou para ver a Corrente. Devolvem bicicleta, buquê e coragem. Ela diz sim, com graxa no vestido.')],
      },
      {
        texto: 'Cortar a bicicleta. Tem fila.',
        efeitos: { povo: -3, 'rel.mer': 2, 'rel.tal': 1 },
        resposta: [n('A Corrente desce. O carteiro recolhe meia bicicleta e um buquê intacto. À tarde a cidade inteira já escolheu de que lado está.')],
      },
      {
        texto: 'Entrar na engrenagem e puxar.',
        aposta: {
          chance: 0.7,
          sucesso: { efeitos: { povo: 5, 'cartas.favor': 1 }, resposta: [n('Você sai com graxa até o cotovelo e a bicicleta inteira. O carteiro jura entregar qualquer coisa, a qualquer hora, para sempre.')] },
          falha: { efeitos: { povo: 3, tesouro: -20 }, resposta: [n('A roda se solta de repente, e você cai em cima do buquê. A Corrente desce, talvez por pena. As flores são por conta da Torre.')] },
        },
      },
    ],
  },
  {
    id: 'nadador', momento: 'turno', peso: 2, quando: { diaMin: 5, diaMax: 16 }, lugar: 'mar',
    falas: [
      n('Um homem de touca vermelha chega a nado, para diante da Corrente e pergunta quanto é o pedágio para uma pessoa.'),
      n('O Regulamento só fala em navio, por tonelada. O juiz Anselmo Século faz a conta à mão e chega a trinta e seis centavos.'),
    ],
    escolhas: [
      {
        texto: 'Cobrar os trinta e seis centavos, com recibo.',
        efeitos: { povo: 5, 'rel.liv': 2, almanaque: 'pedagio' },
        resposta: [n('Ele tira as moedas da touca e pede para emoldurar o recibo. “Sou o menor navio do mundo”, diz, e segue de costas.')],
      },
      {
        texto: 'Deixar passar de graça.',
        efeitos: { povo: 3, tesouro: -20, almanaque: 'pedagio' },
        resposta: [n('Na manhã seguinte há quarenta nadadores na fila. Um deles empurra um armário. A Torre gasta vinte florins em placas.')],
      },
    ],
  },
  {
    id: 'patinhos', momento: 'turno', peso: 3, quando: { diaMin: 5, diaMax: 14 }, lugar: 'mar',
    falas: [
      n('Um contêiner caiu e se abriu. Vinte e oito mil patos de borracha boiam no canal. Pela primeira vez o Estreito está amarelo, e ninguém sabe que cara fazer.'),
      f('iris', 'neutro', 'O dono não quer os patos de volta. Quer a dignidade.'),
      f('baltazar', 'feliz', 'Peguei doze! O maior se chama Baltazarzinho.', { diaMin: 8 }),
    ],
    escolhas: [
      {
        texto: 'Numerar alguns e ver até onde o mar os leva.',
        efeitos: { povo: 3, agenda: [{ evento: 'patinhos_mapa', em: 4 }] },
        resposta: [n('A professora Celeste Janeiro pinta números em trezentos patos, com a turma toda. É a primeira aula de correntes marítimas em que ninguém dorme.')],
      },
      {
        texto: 'Recolher tudo e vender no mercado.',
        efeitos: { tesouro: 50, povo: 2 },
        resposta: [n('Há um pato em cada janela da cidade. Quando venta, Vigia inteira faz “fuim”.')],
      },
      {
        texto: 'Multar o navio por poluição engraçada.',
        efeitos: { tesouro: 40, 'rel.mer': -3 },
        resposta: [n('O capitão paga sem discutir. Só pede que o recibo diga “carga geral”.')],
      },
    ],
  },
  {
    id: 'arenques', momento: 'turno', peso: 3, quando: { diaMin: 11, diaMax: 19 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'Tem um barulho no fundo do canal! Tipo bolha! Tipo motor! O vovô disse que é submarino! Câmbio!'),
      n('As três marinhas entram em prontidão. O perito do porto ouve a gravação, tira os fones e fica um tempo olhando para a parede.'),
      n('São arenques. Milhares de arenques, soltando gases. Segundo o perito, é assim que eles conversam.'),
    ],
    escolhas: [
      {
        texto: 'Contar a verdade às três marinhas, com calma.',
        efeitos: { tensao: -5, povo: 3, almanaque: 'navio_espiao' },
        resposta: [n('As três respondem “já sabíamos”, ao mesmo tempo. Três navios se afastam devagar, sem olhar uns para os outros.')],
      },
      {
        texto: 'Dizer que não comenta operações alheias.',
        efeitos: { tensao: 4, 'cartas.segredo': 1, almanaque: 'navio_espiao' },
        resposta: [n('Cada marinha conclui que o submarino é da outra e começa a mandar sinais cifrados ao cardume. O cardume responde, do jeito dele.')],
      },
    ],
  },
  {
    id: 'aeroporto', momento: 'turno', peso: 3, quando: { diaMin: 13, diaMax: 19 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'No mapa, todos os navios estão no aeroporto! Trinta navios na pista! Eles vão decolar? Câmbio!'),
      f('iris', 'serio', 'Alguém está embaralhando o sinal de posição. O mapa mente, e quem confia no mapa bate na pedra com toda a certeza do mundo.'),
    ],
    escolhas: [
      {
        texto: 'Guiar todos pela voz da Nina.',
        aposta: {
          chance: 0.75,
          sucesso: { efeitos: { povo: 6, tensao: -2, 'rel.liv': 2, almanaque: 'mar_vermelho' }, resposta: [f('nina', 'feliz', 'Vira para o lado do meu dente mole! Não, o outro lado! Isso! Passaram todos! E o dente caiu! Câmbio!')] },
          falha: { efeitos: { povo: 3, tesouro: -30, almanaque: 'mar_vermelho' }, resposta: [n('Dezenove passam. O vigésimo não sabia qual era o dente. Raspa numa boia e para. Paga-se a boia. A Nina pede desculpas à boia.')] },
        },
      },
      {
        texto: 'Parar o canal até o sinal voltar.',
        efeitos: { horas: -2, tensao: 1, almanaque: 'mar_vermelho' },
        resposta: [n('São duas horas de motor desligado. Num dos navios, alguém descobre que dá para olhar pela janela. A notícia se espalha.')],
      },
    ],
  },
  {
    id: 'mare_morta', momento: 'turno', peso: 4, quando: { diaMin: 7, diaMax: 18, clima: ['limpo', 'nublado'] }, lugar: 'mar',
    falas: [
      n('Há meses não chove nas cabeceiras. A água do canal baixou meio metro, e hoje só sobra uma vaga para navio grande. Há três esperando.'),
      n('Uma companhia de Zênite oferece cem florins para furar a fila. A carga dela é guarda-sol.'),
      f('iris', 'serio', 'O segundo da fila leva remédio. O capitão perguntou se a vaga dele também vai a leilão. Eu disse que ia perguntar.'),
    ],
    escolhas: [
      {
        texto: 'Fazer o leilão. A Torre também precisa comer.',
        efeitos: { tesouro: 100, povo: -5, 'rel.liv': -5, 'rel.mer': 3, almanaque: 'seca' },
        resposta: [n('Passam os guarda-sóis. O navio do remédio espera mais dois dias. No recibo não há lugar para escrever isso.')],
      },
      {
        texto: 'Primeiro o remédio. Guarda-sol espera.',
        efeitos: { povo: 5, 'rel.liv': 4, 'rel.mer': -3, almanaque: 'seca' },
        resposta: [f('zaira', 'neutro', 'Entendo perfeitamente. O cliente vai entender menos. Aqui faz sol o ano todo, e ele prometeu sombra.')],
      },
      {
        texto: 'Abrir a represa da cidade por uma tarde.',
        efeitos: { povo: -5, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 3, 'rel.liv': 3, almanaque: 'seca' },
        resposta: [n('Passam os três. Nas casas, as torneiras tossem. Na fonte seca da praça alguém pendura uma placa: “fui ver os navios”.')],
      },
    ],
  },
  {
    id: 'batidas', momento: 'turno', peso: 3, quando: { diaMin: 4, diaMax: 17 }, lugar: 'mar',
    falas: [
      n('Do porão de um cargueiro vêm batidas. Três, pausa, três. O capitão diz que é o motor. O motor está desligado.'),
      f('iris', 'serio', 'Ou é gente pedindo socorro, ou é o cozinheiro fazendo bife. Já errei para os dois lados.'),
    ],
    escolhas: [
      {
        texto: 'Mandar abrir o porão agora.',
        aposta: {
          chance: 0.5,
          sucesso: { efeitos: { povo: 5, 'cartas.favor': 1, almanaque: 'resgate', 'estat.resgates': 1 }, resposta: [n('Dois pescadores, sumidos há quatro dias, presos por engano entre o peixe. Pedem um cobertor e o resultado do jogo.')] },
          falha: { efeitos: { 'rel.liv': -2, povo: 1 }, resposta: [n('É o cozinheiro. Bate três, descansa, bate três. Ofendido, oferece um bife ao fiscal. Está excelente, e isso não ajuda em nada.')] },
        },
      },
      {
        texto: 'Bater de volta: três, pausa, três.',
        efeitos: { povo: 3, 'rel.liv': 2, horas: -1 },
        resposta: [n('Silêncio. Depois, lá de dentro, o ritmo de “parabéns para você”. É aniversário do maquinista, que se trancou para não ter de dançar.')],
      },
      {
        texto: 'Deixar passar. Deve ser o motor.',
        efeitos: { tensao: -1, povo: -3 },
        resposta: [n('O navio segue. Três, pausa, três, cada vez mais longe. Você conta até deixar de ouvir. À noite, sem querer, continua contando.')],
      },
    ],
  },
  {
    id: 'vinte_e_quatro_horas', momento: 'turno', peso: 3, quando: { diaMin: 8, diaMax: 17, semFlag: 'embargo_aceito' }, lugar: 'telefone',
    falas: [
      n('Um cruzador boreal entrou no porto com um rombo no casco. Porto neutro só abriga navio de guerra por vinte e quatro horas. Já se passaram vinte e três, e o rombo continua lá.'),
      f('anatol', 'neutro', 'Peço pouco, {nome}. Que o relógio da Torre ande hoje como a minha avó: sempre em frente, mas parando para ver as vitrines.'),
      f('cassandra', 'serio', 'Eu também tenho um relógio, querid{o|a}. O meu está certíssimo. É só um comentário.'),
    ],
    escolhas: [
      {
        texto: 'Mandar sair na hora exata.',
        efeitos: { 'rel.bor': -6, 'rel.tal': 5, almanaque: 'neutralidade' },
        resposta: [n('Ele sai com a tripulação de balde na mão. Um minuto depois do prazo está fora da baía. A regra foi cumprida. A água também entrou.')],
      },
      {
        texto: 'Mandar sair, dar uma volta na boia e entrar de novo.',
        efeitos: { 'rel.bor': 6, 'rel.tal': -4, tensao: 1, almanaque: 'neutralidade' },
        resposta: [f('iris', 'feliz', 'Ele saiu. Ele entrou. Vinte e quatro horas novinhas. Não está no espírito da lei, mas a lei não reclamou de dor.')],
      },
      {
        texto: 'Pôr o porto inteiro para consertar o casco.',
        efeitos: { 'rel.bor': 5, povo: 2, tesouro: -40, almanaque: 'neutralidade' },
        resposta: [n('Juvenal Amanhã solda em cinquenta minutos e assina com um coração torto. Em Invernal ninguém comenta o coração. Também ninguém pinta por cima.')],
      },
    ],
  },
  {
    id: 'coroas', momento: 'turno', peso: 3, quando: { diaMin: 5, diaMax: 14 }, lugar: 'doca',
    falas: [
      n('É o dia do Marinheiro Desconhecido. Três marinhas chegam ao mesmo túmulo com três coroas de flores. Cada uma tem certeza de que ele era seu.'),
      n('As três coroas são da mesma florista. Olga Outono não avisou ninguém. “Se ele é de três, que paguem três”, explica.'),
    ],
    escolhas: [
      {
        texto: 'Pôr as três coroas juntas, sem ordem.',
        efeitos: { tensao: -4, povo: 3 },
        resposta: [n('Os três marinheiros mais novos ficam em pé, lado a lado, na chuva fina. Um pergunta aos outros se ele teria irmãos. Fazem um minuto pelos irmãos também.')],
      },
      {
        texto: 'Pedir que cada um conte o que sabe dele.',
        efeitos: { tensao: -2, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 2 },
        resposta: [n('São três nomes e três infâncias. Só uma coisa se repete: ele cantava mal e muito alto. Fica decidido que era ele mesmo.')],
      },
      {
        texto: 'Cobrar taxa de cerimônia. Três cerimônias.',
        efeitos: { tesouro: 45, povo: -4 },
        resposta: [n('Pagam. Olga Outono põe uma quarta coroa, menor, por conta própria. Na fita está escrito: “desculpe”.')],
      },
    ],
  },
  {
    id: 'orquestra', momento: 'turno', peso: 4, quando: { diaMin: 15, diaMax: 20 }, lugar: 'doca',
    falas: [
      n('O maestro Firmino Compasso pede uma hora sem motores, para ensaiar a orquestra no cais. “Há três semanas”, diz ele, “só consigo ouvir almirantes.”'),
      n('São quarenta músicos e quarenta e quatro cadeiras. As quatro vazias são de quem já foi embora de Vigia, com medo. Ninguém quis tirá-las.'),
      f('iris', 'neutro', 'Uma hora são muitos navios. Só estou informando. (Ela já separou o xale de sair.)'),
    ],
    escolhas: [
      {
        texto: 'Dar a hora. Todos os motores, de todo mundo.',
        efeitos: { horas: -1, povo: 6, tensao: -4 },
        resposta: [n('Três frotas desligam as máquinas. No segundo movimento alguém num cruzador começa a assobiar junto. Está desafinado. Ninguém manda parar.')],
      },
      {
        texto: 'Dar a hora e sentar numa das cadeiras vazias.',
        requer: { min: { povo: 40 } }, motivo: 'Exige Povo em 40 ou mais.',
        efeitos: { horas: -1, povo: 8, tensao: -2, 'rel.liv': 2 },
        resposta: [n('Dão-lhe o triângulo. São duas notas em quarenta minutos. Você erra a primeira. Na segunda, o maestro fecha os olhos e sorri para o lado certo.')],
      },
      {
        texto: 'Não dá. Que ensaiem à noite, baixinho.',
        efeitos: { povo: -4, 'rel.mer': 2 },
        resposta: [n('Ensaiam à noite, baixinho. No escuro, metade da cidade está sentada na beira do cais. Ninguém bate palma, para não denunciar.')],
      },
    ],
  },
  {
    id: 'tempestade_abrigo', momento: 'turno', peso: 7, quando: { clima: 'tempestade', diaMin: 5 }, lugar: 'mar',
    falas: [
      n('O mar sobe de repente. Seis navios pedem abrigo ao mesmo tempo, e a enseada tem lugar para quatro.'),
      f('iris', 'serio', 'Quem vem fugindo do vento não tem bandeira. Eu, pelo menos, não enxergo nenhuma. Também, com esta chuva.'),
    ],
    escolhas: [
      {
        texto: 'Todos para dentro. Que se apertem.',
        efeitos: { povo: 5, 'rel.liv': 3, tesouro: -40, 'cartas.favor': 1, almanaque: 'resgate' },
        resposta: [n('A noite inteira os cascos se esbarram, e as tripulações passam pão e pano seco pela borda. De manhã há quarenta florins de amassados e nenhum inimigo.')],
      },
      {
        texto: 'Os quatro menores entram. Os grandes aguentam.',
        efeitos: { povo: 3, 'rel.liv': 4, 'rel.tal': -3, 'rel.bor': -2 },
        resposta: [n('Os grandes aguentam. De hora em hora mandam pelo rádio a altura das ondas, sem comentário, para que fique registrado.')],
      },
      {
        texto: 'Entra quem pagar mais.',
        efeitos: { tesouro: 80, povo: -5, 'rel.liv': -5, 'rel.mer': 2 },
        resposta: [n('Quatro pagam. Os outros dois passam a noite lá fora, de farol aceso, virado para a sua janela. A cortina não adianta muito.')],
      },
    ],
  },
  {
    id: 'bacalhau', momento: 'turno', peso: 3, quando: { diaMin: 6, diaMax: 16 }, lugar: 'mar',
    falas: [
      n('Dois pesqueiros brigam pelo mesmo bacalhau. Um corta a rede do outro com uma tesoura de jardim. O outro responde pelo alto-falante, com a própria tia.'),
      n('A tia já falou vinte minutos. Disse o nome completo do capitão, a rua onde ele mora e o que ele fez com o gato da vizinha. O cardume, por prudência, foi embora.'),
    ],
    escolhas: [
      {
        texto: 'Riscar uma linha no mar: metade para cada um.',
        efeitos: { 'rel.liv': 3, povo: 2, almanaque: 'bacalhau' },
        resposta: [n('Os dois aceitam a linha. Os peixes não foram consultados e ficam todos do mesmo lado.')],
      },
      {
        texto: 'Proibir a pesca até o cardume voltar.',
        efeitos: { povo: -4, 'rel.liv': -2, 'estoque.bor.comida': 1, almanaque: 'bacalhau' },
        resposta: [n('Os dois capitães, agora unidos, odeiam você. A tia manda dizer que já sabe em que rua fica a Torre.')],
      },
      {
        texto: 'Contratar a tia para o alto-falante do porto.',
        efeitos: { tesouro: -30, povo: 4, tensao: -2, almanaque: 'bacalhau' },
        resposta: [n('As brigas passam a durar quatro minutos. Basta ela dizer um nome inteiro, com os dois sobrenomes, para o cais todo endireitar as costas.')],
      },
    ],
  },
  {
    id: 'frota_de_papel', momento: 'turno', peso: 3, quando: { diaMin: 14, diaMax: 19 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'Doze navios de guerra na entrada do canal! No aparelho! Mas eu olhei pela janela e só tem uma gaivota. Câmbio?'),
      n('Doze sinais em formação de batalha e nenhum navio debaixo deles. Alguém está inventando uma frota só para ver quem se assusta primeiro.'),
    ],
    escolhas: [
      {
        texto: 'Mandar às três potências uma foto do mar vazio.',
        efeitos: { tensao: -4, 'rel.liv': 2, almanaque: 'frota_fantasma' },
        resposta: [n('É a fotografia mais tranquilizadora do mês. As três agradecem. Uma pergunta, por escrito, de que lado estava a gaivota.')],
      },
      {
        texto: 'Seguir o sinal até quem o mandou.',
        requer: { obra: 'escuta' }, motivo: 'Exige a Sala de Escuta.',
        efeitos: { 'cartas.segredo': 1, almanaque: 'frota_fantasma' },
        resposta: [n('Vem de um quarto de hotel, em Vigia mesmo: um senhor de férias, um rádio e a palavra “exercício”. Agora você sabe. Ele não sabe que você sabe.')],
      },
      {
        texto: 'Receber os doze com banda e bandeirinhas.',
        aposta: {
          chance: 0.6,
          sucesso: { efeitos: { povo: 6, tensao: -5, almanaque: 'frota_fantasma' }, resposta: [n('A banda toca para ninguém, com grande solenidade. Os doze sinais vão se apagando um a um, de vergonha.')] },
          falha: { efeitos: { povo: 3, tensao: 4, almanaque: 'frota_fantasma' }, resposta: [n('Um almirante não acha graça e manda um navio de verdade. A banda para no meio. Uma criança pergunta se aquele também é de mentira.')] },
        },
      },
    ],
  },
  {
    id: 'bolinhos', momento: 'turno', peso: 3, quando: { diaMin: 8, diaMax: 18 }, lugar: 'doca',
    falas: [
      n('Otília Serão, oitenta e um anos, vende bolinhos de barco em barco, num bote a remo. Cobra um florim. De quem acha bonito, cobra dois, “porque esse pode”.'),
      f('baltazar', 'triste', 'Mãe! Na frente da Torre! (Baixinho.) Ela não tem licença. Eu disse que ia tirar a licença. Foi em março.'),
    ],
    escolhas: [
      {
        texto: 'Comprar um bolinho e pagar dois florins.',
        efeitos: { povo: 5, 'rel.liv': 2 },
        resposta: [n('Ela examina você de cima a baixo e devolve um florim. “Dois é para bonito, meu bem.” O cais inteiro ouviu.')],
      },
      {
        texto: 'Cobrar a licença atrasada.',
        efeitos: { tesouro: 25, povo: -5 },
        resposta: [n('Ela paga na hora, em moedas, e serve um bolinho a cada pessoa da fila de cobrança. Ninguém consegue olhar para você de boca cheia.')],
      },
      {
        texto: 'Perguntar o que ela tem ouvido nos barcos.',
        efeitos: { 'cartas.segredo': 1, 'rel.sem': -1 },
        resposta: [n('Ela conta quem está triste, quem está com pressa e quem escondeu alguma coisa. “O que esconde come pouco. Olhe os pratos, não os papéis.”')],
      },
    ],
  },
  {
    id: 'vacas', momento: 'turno', peso: 2, quando: { diaMin: 3, diaMax: 12 }, lugar: 'doca',
    falas: [
      n('Um navio pede socorro: a escada do convés quebrou e há cento e noventa vacas querendo descer. Uma delas muge para a Torre. As outras respondem. Dura quatro minutos.'),
      f('iris', 'neutro', 'Existe um formulário para uma vaca. Não existe para cento e noventa. Vou precisar de cento e noventa formulários.'),
    ],
    escolhas: [
      {
        texto: 'Deixar pastar na praça até consertarem a escada.',
        efeitos: { povo: 5, 'rel.liv': 2, tesouro: -20 },
        resposta: [n('A praça nunca esteve tão bem aparada. As vacas também comeram o discurso do Ministro, que estava num púlpito. Houve quem aplaudisse.')],
      },
      {
        texto: 'Preencher os cento e noventa formulários.',
        efeitos: { horas: -1, tesouro: 40, povo: 2 },
        resposta: [n('No campo “motivo da viagem”, todas puseram “outros”. Íris guarda os formulários em ordem alfabética. Há dezessete Mimosas.')],
      },
    ],
  },
];

// ================================================================ NOITE
const NOITE = [
  {
    id: 'caneca', momento: 'noite', peso: 9, quando: { diaMin: 2, diaMax: 7 }, lugar: 'noite',
    falas: [
      n('Depois das dez, a Torre só faz barulho de Torre. Íris lava duas xícaras: a dela e uma azul, lascada, que ninguém usa.'),
      f('iris', 'neutro', 'É do Elias. Todo dia ele largava a caneca em cima do mapa. Fez um círculo bem em cima de Vigia. Agora é o único lugar do mapa que se acha rápido.'),
      n('Ela cantarola o hino enquanto seca. “Todos dormem, nós velamos, e acordados ficaremos.” Desafina no “ficaremos”, sempre no mesmo ponto.'),
    ],
    escolhas: [
      {
        texto: 'Cantar junto, mesmo sem saber a letra.',
        efeitos: { povo: 3, flag: 'hino_cantado' },
        resposta: [f('iris', 'feliz', 'É “ficaremos”. Todo mundo erra. O Elias cantava “voltaremos”, de propósito, só para me irritar.')],
      },
      {
        texto: 'Perguntar por que ela lava a caneca todo dia.',
        efeitos: { 'cartas.segredo': 1 },
        resposta: [f('iris', 'triste', 'Porque pega poeira. (Ela a põe de volta no mapa, em cima do círculo, com a asa virada para a porta.) E porque sim.')],
      },
    ],
  },
  {
    id: 'juri_da_sopa', momento: 'noite', peso: 3, quando: { diaMin: 7, diaMax: 16 }, lugar: 'doca',
    falas: [
      n('Final do concurso de sopa de Vigia. Sobraram três: a de peixe da pensão Novena, a de abóbora de Perpétua Sesta e uma anônima, numa panela muito parecida com a do seu gabinete.'),
      f('baltazar', 'serio', 'A anônima eu não sei de quem é. Só sei que é ótima e que a panela já estava assim quando eu achei.'),
      n('O regulamento diz que o empate se resolve com o voto da Torre. Está empatado há nove anos.'),
    ],
    escolhas: [
      {
        texto: 'Votar na de peixe. É ano de coragem.',
        efeitos: { povo: 4, 'rel.liv': 2 },
        resposta: [n('As nove irmãs choram em coro, em nove vozes. Perpétua cumprimenta cada uma. O pão de amanhã vai vir um pouco mais duro.')],
      },
      {
        texto: 'Votar na de abóbora. O pão depende disso.',
        efeitos: { povo: 4, tesouro: 20 },
        resposta: [n('Perpétua manda à Torre uma cesta e perdoa uma conta de vinte florins que ninguém lembrava que existia.')],
      },
      {
        texto: 'Votar na anônima e pedir a panela de volta.',
        efeitos: { povo: 6 },
        resposta: [f('baltazar', 'feliz', 'Ganhei! Quer dizer, ganhou! Quem quer que seja, deve estar emocionado! (Ele está emocionado.)')],
      },
    ],
  },
  {
    id: 'foguete', momento: 'noite', peso: 4, quando: { diaMin: 9, diaMax: 19 }, lugar: 'noite',
    falas: [
      n('Onze e quarenta. Um clarão sobe do mar, para o norte. Nos radares das três marinhas ele parece um míssil. Você tem no bolso uma carta de um instituto de meteorologia avisando de um foguete, para hoje.'),
      n('A carta era para ter sido repassada na segunda-feira. Ficou embaixo de um prato.'),
      f('iris', 'serio', 'Dá tempo de um telefonema antes que alguém decida. Um. Quem está com a mão mais perto do botão?'),
    ],
    escolhas: [
      {
        texto: 'Ligar para a Boreal.',
        aposta: {
          chance: 0.7,
          sucesso: { efeitos: { tensao: -5, 'rel.bor': 4 }, resposta: [n('Atende um oficial de plantão, com voz de sono. Ele já tinha achado estranho: “ninguém começa uma guerra com um foguete só”. Anotou, por escrito, que esperou.')] },
          falha: { efeitos: { tensao: 4, 'rel.bor': 1 }, resposta: [n('Dá ocupado: estão ligando para você. Quando a linha se cruza, dois quebra-gelos já saíram do porto. Voltam às três da manhã, sem graça.')] },
        },
      },
      {
        texto: 'Ligar para Talássia.',
        aposta: {
          chance: 0.7,
          sucesso: { efeitos: { tensao: -5, 'rel.tal': 4 }, resposta: [n('Cassandra atende no primeiro toque, já de chapéu. “Meteorologia? Que alívio. Eu ia estragar um vestido.” Em dois minutos três almirantes voltam para a cama.')] },
          falha: { efeitos: { tensao: 4, 'rel.tal': 1 }, resposta: [n('Pedem que você soletre “meteorologia”. No “r” a esquadra já está de motor ligado. Desliga às três, sem pedir desculpas ao vizinho.')] },
        },
      },
      {
        texto: 'Acender a Torre inteira e avisar no rádio, a todos.',
        efeitos: { tensao: -2, povo: -2, 'rel.liv': 2 },
        resposta: [n('A cidade acorda, os três lados escutam, e um pescador responde que o foguete está bonito. Ninguém dorme. Ninguém atira. É um bom saldo para uma terça-feira.')],
      },
    ],
  },
  {
    id: 'homem_do_navio', momento: 'noite', peso: 3, quando: { diaMin: 6, diaMax: 15 }, lugar: 'mar',
    falas: [
      n('Há um navio penhorado na enseada, por dívida. O dono sumiu. Por ordem do juiz, um marinheiro foi nomeado guardião do casco e não pode sair de lá até o processo acabar.'),
      n('O processo tem quatro anos. Ele também tem quatro anos disso. De noite acende uma lanterna, para a cidade saber que o navio tem alguém.'),
      f('iris', 'triste', 'O juiz Anselmo Século não tem pressa. Ele diz que a justiça chega. Não diz a que idade.'),
    ],
    escolhas: [
      {
        texto: 'Pagar a dívida e soltar o homem.',
        efeitos: { tesouro: -70, povo: 5, 'rel.liv': 4, agenda: [{ evento: 'navio_e_seu', em: 4 }] },
        resposta: [n('Ele desce do bote, dá dez passos em terra e para. Pergunta para onde se anda quando se pode andar para qualquer lado.')],
      },
      {
        texto: 'Assinar que a Torre guarda o navio no lugar dele.',
        efeitos: { povo: 5, 'rel.mer': -3, agenda: [{ evento: 'navio_e_seu', em: 4 }] },
        resposta: [n('Agora é você quem guarda, no papel, um casco enferrujado e um processo de quatro anos. Ele deixa a lanterna acesa, “para {o próximo|a próxima}”.')],
      },
      {
        texto: 'Mandar comida e um rádio. A lei é a lei.',
        efeitos: { tesouro: -20, povo: 1 },
        resposta: [n('Ele agradece pelo rádio todas as noites, às nove, durante uma semana. Na oitava noite ele só liga, respira um pouco e desliga.')],
      },
    ],
  },
  {
    id: 'jantar_cassandra', momento: 'noite', peso: 3, quando: { diaMin: 5, diaMax: 16 }, lugar: 'telefone',
    falas: [
      f('cassandra', 'feliz', 'Jante comigo, querid{o|a}. Cada um na sua casa, claro. Eu ponho a mesa aqui, {o senhor|a senhora} põe aí, e conversamos pelo telefone. Hoje é peixe.'),
      n('Você tem um sanduíche. Do outro lado ouve-se um talher de prata pousar num prato, e depois mais nada: nem voz, nem outro prato.'),
      f('cassandra', 'neutro', 'Trinta e um anos de embaixadas. Sabe quantas pessoas me perguntaram se eu gosto de peixe?'),
    ],
    escolhas: [
      {
        texto: '“E gosta?”',
        efeitos: { 'rel.tal': 6, 'cartas.favor': 1 },
        resposta: [f('cassandra', 'surpreso', '(Um silêncio inteiro.) Detesto. Que alívio dizer isso. Amanhã nego tudo, mas foi um jantar excelente.')],
      },
      {
        texto: 'Falar do trabalho e anotar o que ela deixar escapar.',
        efeitos: { 'cartas.segredo': 1, 'rel.tal': -2 },
        resposta: [f('cassandra', 'neutro', 'Que pergunta precisa. Ouvi o seu lápis, querid{o|a}. O lápis não estava convidado.')],
      },
      {
        texto: 'Elogiar o peixe e ouvir até o fim.',
        efeitos: { 'rel.tal': 4, 'rel.bor': -1 },
        resposta: [n('São duas horas de navios, bailes e um cachorro chamado Barão. No fim ela diz “até amanhã”, como quem confere se existe amanhã.')],
      },
    ],
  },
  {
    id: 'insonia_anatol', momento: 'noite', peso: 3, quando: { diaMin: 6, diaMax: 16 }, lugar: 'telefone',
    falas: [
      f('anatol', 'neutro', 'Não é nada urgente, {nome}. Aqui faz cinco meses que é noite, e a gente perde a hora de ter sono.'),
      f('anatol', 'triste', 'Nasci a três mil quilômetros da água. Mandei muitos navios ao mar. Nunca vi o mar. Descreva para mim. Devagar. Não tenho nada até quarta.'),
    ],
    escolhas: [
      {
        texto: '“É grande, está escuro e não para de chegar.”',
        efeitos: { 'rel.bor': 6, tensao: -2 },
        resposta: [f('anatol', 'neutro', 'Como a fila do pão. (Pausa.) Não. Melhor. A fila do pão a gente sabe onde acaba. Obrigado. Vou tentar dormir com o seu.')],
      },
      {
        texto: 'Abrir a janela e pôr o telefone para fora.',
        efeitos: { 'rel.bor': 7, povo: 1 },
        resposta: [n('Fica o telefone no parapeito, e as ondas na linha internacional. Quarenta minutos depois você ouve um ronco. Ninguém tem coragem de desligar primeiro.')],
      },
      {
        texto: '“Venha ver. Eu deixo a Corrente baixa.”',
        efeitos: { 'rel.bor': 4, 'cartas.promessa': 1, 'rel.tal': -2 },
        resposta: [f('anatol', 'surpreso', 'Cuidado. No meu país um convite desses é documento. Vou guardar na gaveta das coisas que talvez aconteçam. É a gaveta mais vazia.')],
      },
    ],
  },
  {
    id: 'cafeteira_zaira', momento: ['noite', 'manha'], peso: 3, quando: { diaMin: 6, diaMax: 16 }, lugar: 'doca',
    falas: [
      n('Em março a Meridiana deu ao porto uma cafeteira. Linda. Só hoje alguém leu a etiqueta embaixo: “cada xícara servida renova este acordo por igual período”.'),
      f('baltazar', 'triste', 'Quanto é “igual período”? É que a gente toma bastante café. A gente é um porto.', { diaMin: 8 }),
      f('zaira', 'feliz', 'Fizemos a conta! São onze mil anos de fornecimento exclusivo. Parabéns, é o nosso contrato mais longo!'),
    ],
    escolhas: [
      {
        texto: 'Beber mais uma e pedir para ler o resto.',
        efeitos: { 'cartas.segredo': 1, 'rel.mer': 2 },
        resposta: [n('Na página quarenta, uma cláusula diz que o acordo cai se a cafeteira fizer chá. Ninguém em Zênite jamais imaginou isso. Você guarda um saquinho na gaveta.')],
      },
      {
        texto: 'Devolver a cafeteira, com escolta.',
        efeitos: { 'rel.mer': -4, povo: 3, 'rel.liv': 2 },
        resposta: [f('zaira', 'neutro', 'Devolver é possível. Há uma taxa de saudade. (Pausa.) Brincadeira. Não há. Ainda não há. Vou sugerir.')],
      },
      {
        texto: 'Vender café a todo navio que passa e dividir o lucro.',
        efeitos: { tesouro: 60, 'rel.mer': 4, povo: -3, 'rel.tal': -2 },
        resposta: [n('O negócio vai muito bem. O acordo já passa de quarenta mil anos. O cais reclama que agora paga pelo café que era de graça.')],
      },
    ],
  },
  {
    id: 'chantagem_vassoura', momento: ['noite', 'manha'], peso: 4, quando: { diaMin: 8, diaMax: 16, semFlag: 'suborno_aceito' }, lugar: 'gabinete',
    falas: [
      n('Um homem de chapéu põe três fotografias na mesa. Nelas, você recebe um pacote comprido de um capitão, à noite, olhando para os lados. “Duzentos florins”, diz ele, “ou o jornal.”'),
      f('iris', 'neutro', 'É a vassoura. {O senhor|A senhora} comprou uma vassoura. Eu tenho o recibo e tenho a vassoura.'),
    ],
    escolhas: [
      {
        texto: 'Mandar publicar. Com o recibo ao lado.',
        efeitos: { povo: 7, 'rel.sem': -1 },
        resposta: [n('Sai na primeira página: “Torre compra vassoura”. No dia seguinte o dono do armazém vende trinta. O homem do chapéu compra uma.')],
      },
      {
        texto: 'Perguntar quem encomendou as fotografias.',
        aposta: {
          chance: 0.65,
          sucesso: { efeitos: { 'cartas.segredo': 1 }, resposta: [n('Ele não conta. Mas pede recibo da passagem de trem, por hábito, e no recibo está o nome de quem paga. Íris já copiou.')] },
          falha: { efeitos: { tensao: 1, povo: -2 }, resposta: [n('Ele se ofende, sai e espalha que você ameaçou o chapéu. Metade da cidade acredita. A outra metade quer saber como era o chapéu.')] },
        },
      },
      {
        texto: 'Dar-lhe a vassoura e pedir que comece pela escada.',
        efeitos: { povo: 3, tesouro: 20 },
        resposta: [n('Ele varre, por vergonha. Varre bem. Na saída deixa vinte florins “pelo incômodo” e pergunta se há vaga.')],
      },
    ],
  },
  {
    id: 'chantagem_envelope', momento: ['noite', 'manha'], peso: 8, quando: { diaMin: 5, diaMax: 18, flag: 'suborno_aceito' }, lugar: 'gabinete',
    falas: [
      n('Um homem de chapéu põe uma fotografia na mesa. É você, contando um dinheiro que não era da Torre. O foco está ótimo.'),
      n('“Cem florins”, diz ele. “Não é caro. Eu pesquisei o preço de um navio de mentira. Sai mais barato ser honesto, mas agora é tarde.”'),
      f('iris', 'serio', '(Ela olha a fotografia, olha para você e sai para fazer chá. Não pergunta se você quer.)'),
    ],
    escolhas: [
      {
        texto: 'Pagar e queimar a fotografia.',
        efeitos: { tesouro: -100, agenda: [{ evento: 'chantagem_volta', em: 4 }] },
        resposta: [n('Queima bem. O homem agradece, conta as notas e, já na porta, comenta que toda fotografia tem um negativo. Deseja um bom descanso.')],
      },
      {
        texto: 'Ir ao cais e contar tudo, antes dele.',
        efeitos: { povo: -7, 'rel.liv': 3, tiraFlag: 'suborno_aceito', flag: 'suborno_confessado' },
        resposta: [
          n('Você conta em pé, sem papel. Ninguém bate palma. Depois de um tempo Perpétua Sesta diz: “bom, agora a gente sabe”. E abre a padaria na hora de sempre.'),
          f('iris', 'neutro', 'O chá está na mesa. Fiz para dois.'),
        ],
      },
      {
        texto: 'Entregar um segredo no lugar do dinheiro.',
        requer: { min: { 'cartas.segredo': 1 } }, motivo: 'Exige 1 carta Segredo.',
        efeitos: { 'cartas.segredo': -1, tensao: 3 },
        resposta: [n('Ele lê, assobia e deixa a fotografia. “Isto vale mais do que {o senhor|a senhora}”, diz, com respeito. Em algum lugar, alguém vai pagar pelo seu descuido.')],
      },
    ],
  },
  {
    id: 'cupula_pensao', momento: 'noite', peso: 4, quando: { diaMin: 9, diaMax: 16 }, lugar: 'conselho',
    falas: [
      n('Os cinco delegados das Nações Livres se reúnem em segredo na cozinha da pensão Novena. São cinco países e quatro cadeiras. Discutem há uma hora quem fica em pé.'),
      f('pomar', 'serio', 'Se a gente não consegue dividir quatro cadeiras, como vai dividir um mar?'),
      f('salina', 'neutro', 'Um duque não se senta em caixote. (Pausa.) De que madeira é o caixote?'),
      f('cardume', 'bravo', 'Eu fico em pé. Pescadora fica em pé. Mas alguém me passe o pão.'),
    ],
    escolhas: [
      {
        texto: 'Ficar em pé também e propor um voto só, dos cinco.',
        efeitos: { 'rel.liv': 7, 'rel.tal': -2, 'rel.bor': -2, 'rel.mer': -2, flag: 'cinco_cadeiras', almanaque: 'nao_alinhados' },
        resposta: [f('coral', 'feliz', 'Cinco pequenos em pé ocupam o mesmo espaço que um grande sentado. Alguém anota isso? É para pôr na nossa bandeira, a gente ainda está escolhendo.')],
      },
      {
        texto: 'Mandar buscar a sua cadeira na Torre.',
        efeitos: { 'rel.liv': 5, povo: 2, 'cartas.favor': 1, almanaque: 'nao_alinhados' },
        resposta: [f('salina', 'surpreso', 'A mola morde. Do lado esquerdo. (Ele se ajeita, com dignidade.) É uma cadeira que ensina humildade. Vou recomendá-la à minha família.')],
      },
      {
        texto: 'Ouvir atrás da porta e não entrar.',
        efeitos: { 'cartas.segredo': 1, 'rel.liv': -2, almanaque: 'nao_alinhados' },
        resposta: [n('Você ouve o plano inteiro. Ouve também a irmã Novena mais velha dizer, bem alto, que quem escuta atrás da porta podia ao menos lavar a louça.')],
      },
    ],
  },
  {
    id: 'caderneta', momento: ['noite', 'manha'], peso: 3, quando: { diaMin: 4, diaMax: 17 }, lugar: 'doca',
    falas: [
      n('Perpétua Sesta põe a caderneta do fiado na sua frente. Metade de Vigia está ali, a lápis. O navio da farinha atrasou, e agora é ela quem deve.'),
      n('“Não vou cobrar de quem não tem”, diz. “Só queria que alguém lesse comigo. Sozinha, a conta parece maior.”'),
    ],
    escolhas: [
      {
        texto: 'Pagar o fiado inteiro, sem contar a ninguém.',
        efeitos: { tesouro: -60, povo: 7 },
        resposta: [n('De manhã há sessenta famílias com a conta zerada e nenhuma explicação. Desconfiam do padre, que não desmente.')],
      },
      {
        texto: 'Ler com ela, nome por nome.',
        efeitos: { povo: 4, 'cartas.segredo': 1 },
        resposta: [n('Há um embaixador na caderneta. Três pães por dia, desde maio, sem falta. Paga aluguel de palácio e não tem para o pão. Perpétua já sabia. Nunca disse.')],
      },
      {
        texto: 'Sugerir que ela cobre juros.',
        efeitos: { povo: -5, 'rel.mer': 2 },
        resposta: [n('Ela olha para você por um tempo, põe um pão num saco e entrega. “Este é de graça”, diz. É a coisa mais cara que você ouve na semana.')],
      },
    ],
  },
  {
    id: 'gata_no_tratado', momento: 'noite', peso: 3, quando: { diaMin: 6, diaMax: 17 }, lugar: 'gabinete',
    falas: [
      n('Isenta deitou em cima do tratado que você ia assinar hoje. O prazo termina à meia-noite. São onze e quinze, e ela acabou de fechar os olhos.'),
      f('otavio', 'surpreso', 'Como assim, “tem uma gata”? O Ministério não prevê gata! Empurre a gata!'),
      f('iris', 'serio', 'Eu trabalho com ela há onze anos. Ninguém empurra a gata.'),
    ],
    escolhas: [
      {
        texto: 'Pedir adiamento “por motivo de força felina”.',
        efeitos: { povo: 5, tensao: -2 },
        resposta: [n('As três potências aceitam em dez minutos. Todas tinham dúvidas sobre o tratado. Nenhuma tinha uma gata.')],
      },
      {
        texto: 'Assinar na margem que sobrou.',
        efeitos: { 'rel.tal': 2, 'rel.mer': 2, povo: -1 },
        resposta: [n('A sua assinatura contorna uma pata. O documento vira a peça mais visitada do arquivo. O artigo quarto continua ilegível, com pelos.')],
      },
      {
        texto: 'Aproveitar e ler o que está escrito em volta dela.',
        efeitos: { 'cartas.segredo': 1 },
        resposta: [n('Lido assim, aos pedaços, aparece uma frase escondida no meio das outras. Ninguém teria visto. Ela deitou exatamente em cima do resto.')],
      },
    ],
  },
  {
    id: 'sete_minutos', momento: ['turno', 'noite'], peso: 40, quando: { diaMin: 17, diaMax: 19, semFlag: 'relogio_atrasado' }, lugar: 'gabinete',
    falas: [
      n('As três marinhas marcaram exercícios para a meia-noite em ponto, no mesmo lugar, com munição de verdade. Todas acertam a hora pelo relógio da Torre. É costume. Tem cento e dez anos.'),
      n('Abelardo Bissexto, relojoeiro, sobe os degraus sem fôlego. “Eu nunca atrasei um relógio na vida”, diz. “Mas sei onde fica o parafuso.”'),
    ],
    escolhas: [
      {
        texto: 'Atrasar o relógio sete minutos.',
        efeitos: { flag: 'relogio_atrasado', tensao: -6, povo: 3 },
        resposta: [n('Os relógios de bordo dizem uma coisa, a Torre diz outra. Três almirantes esperam a hora certa, e a maré vira antes dela. Abelardo não dorme a noite inteira. Diz que valeu.')],
      },
      {
        texto: 'Deixar bater na hora e apagar o farol.',
        efeitos: { tensao: -3, 'rel.tal': -2, 'rel.bor': -2, almanaque: 'farol' },
        resposta: [n('Meia-noite em ponto e nada para ver. No escuro ninguém sabe onde está o outro, e ninguém quer ser o primeiro a acender a luz.')],
      },
      {
        texto: 'Não mexer. A hora é a única coisa em que concordam.',
        efeitos: { tensao: 3, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 2 },
        resposta: [n('Os três exercícios começam juntos, terminam juntos e quase se encostam. Na praça, Abelardo ouve as doze batidas com a mão no peito.')],
      },
    ],
  },
  {
    id: 'ultima_barca', momento: ['turno', 'noite'], peso: 14, quando: { diaMin: 16, diaMax: 20 }, lugar: 'doca',
    falas: [
      n('A última barca para fora de Vigia sai às seis da manhã e tem quarenta lugares. Há três listas na sua mesa: a do Ministério, a do hospital e uma folha de caderno, com nomes de crianças.'),
      f('otavio', 'triste', 'A minha lista tem gente importante. (Pausa.) Eu li a outra. A de caderno. Não consegui dizer isso ao Ministro.'),
    ],
    escolhas: [
      {
        texto: 'As crianças.',
        efeitos: { povo: 7, 'rel.tal': -2, 'rel.mer': -2 },
        resposta: [n('Quarenta crianças e um acordeão. Tito Recreio desembarca no último minuto e senta no cais, ao lado da mãe. “Agora cabe mais um”, explica.')],
      },
      {
        texto: 'Os doentes do hospital.',
        efeitos: { povo: 5, 'rel.liv': 3 },
        resposta: [n('Vão deitados, em fila, com a dra. Olímpia Noa de pé no meio. Ela promete voltar na mesma barca. Ninguém tinha pedido.')],
      },
      {
        texto: 'Ninguém. Se a cidade vir a barca cheia, acabou.',
        efeitos: { povo: -4, tensao: -4 },
        resposta: [n('A barca sai vazia, às seis em ponto, de luz acesa. Das três frotas veem que Vigia não está fugindo. Em algumas casas, uma mala feita passa o dia em cima da cama.')],
      },
      {
        texto: 'Pôr as três listas numa caixa e sortear.',
        efeitos: { povo: 2, 'rel.mer': 1, 'rel.liv': 1 },
        resposta: [n('O sorteio é justo, e ninguém consegue gostar dele. Saem um banqueiro, uma parteira e três irmãos que tinham lugar para dois. Desistem os três.')],
      },
    ],
  },
  {
    id: 'maes_ao_telefone', momento: 'noite', peso: 4, quando: { diaMin: 6, diaMax: 18, min: { 'estat.barrados': 4 } }, lugar: 'telefone',
    falas: [
      n('O telefone que toca não é nenhum dos três. É o da portaria. “Boa noite. Meu filho é cozinheiro num navio que devia ter passado por aí. Mandaram voltar.”'),
      n('“Não estou reclamando”, diz ela. “Só queria saber se ele estava com o casaco. Ele diz que está sempre com o casaco.”'),
    ],
    escolhas: [
      {
        texto: 'Procurar o navio na lista e dizer onde ele está.',
        efeitos: { povo: 3, 'rel.liv': 3 },
        resposta: [n('Você acha a rota e lê para ela, porto por porto. Ela anota. No fim lê tudo de volta, devagar, como quem confere uma receita.')],
      },
      {
        texto: '“Estava. E de luz acesa.”',
        efeitos: { povo: 5 },
        resposta: [n('Você não viu casaco nenhum. Do outro lado, alguém solta o ar. Na noite seguinte ligam mais duas mães, perguntando se é aí que sabem dos casacos.')],
      },
      {
        texto: 'Explicar as razões. Havia razões.',
        efeitos: { povo: -2, tensao: -1 },
        resposta: [n('Ela ouve tudo com educação. “Entendo”, diz. “A senhora sua mãe deve ter muito orgulho.” Você passa um bom tempo sem saber o que isso quis dizer.')],
      },
    ],
  },
  {
    id: 'numeros_no_ar', momento: 'noite', peso: 3, quando: { diaMin: 7, diaMax: 17 }, lugar: 'radio',
    falas: [
      f('nina', 'surpreso', 'Tem uma moça no rádio que só fala número! Toda noite, na mesma hora! “Quatro, quatro, nove, um”! E hoje ela espirrou! Câmbio!'),
      f('iris', 'serio', 'Uma estação de números. Alguém lê, alguém longe anota. Eu ouço essa voz há vinte anos. Nunca tinha espirrado.'),
    ],
    escolhas: [
      {
        texto: 'Deixar a Nina dizer “saúde”.',
        efeitos: { povo: 3, 'cartas.favor': 1 },
        resposta: [n('“Saúde! Câmbio!” Três segundos de chiado. Depois, no meio dos números, bem depressa: “obrigada”. No dia seguinte a moça lê a sequência inteira sorrindo. Dá para ouvir.')],
      },
      {
        texto: 'Anotar os números e procurar o livro.',
        requer: { obra: 'arquivo' }, motivo: 'Exige o Arquivo Diplomático.',
        efeitos: { 'cartas.segredo': 2 },
        resposta: [n('A chave é uma lista telefônica de Vigia, edição antiga. Página, linha, letra. A mensagem diz onde e quando. Também diz “comprar leite”.')],
      },
      {
        texto: 'Anotar os números e mandar às três embaixadas.',
        efeitos: { tensao: -2, 'rel.tal': 1, 'rel.bor': 1, 'rel.mer': 1 },
        resposta: [n('As três agradecem e juram que nunca ouviram falar. Na noite seguinte há três moças novas no rádio, em três horários, e nenhuma delas espirra.')],
      },
    ],
  },
  {
    id: 'tres_motoristas', momento: 'noite', peso: 3, quando: { diaMin: 8, diaMax: 17 }, lugar: 'doca',
    falas: [
      n('Enquanto os três embaixadores não se falam lá dentro, os três motoristas jogam cartas no capô do carro do meio. Falta um quarto jogador. Olham para você.'),
      n('“A gente não discute política”, avisa o da Boreal. “Só o que ouviu no banco de trás.”'),
    ],
    escolhas: [
      {
        texto: 'Sentar e jogar para ganhar.',
        aposta: {
          chance: 0.5,
          sucesso: { efeitos: { tesouro: 40, 'cartas.segredo': 1 }, resposta: [n('Você ganha quarenta florins, um isqueiro e uma frase: “o meu está com medo do seu”. Os três dizem a mesma, cada um sobre o próprio patrão.')] },
          falha: { efeitos: { tesouro: -40, tensao: -2 }, resposta: [n('Você perde quarenta florins e a gravata. Os três voltam para casa de bom humor, e na manhã seguinte três embaixadores estranham o assobio.')] },
        },
      },
      {
        texto: 'Sentar e jogar para perder.',
        efeitos: { tesouro: -30, 'cartas.favor': 1, tensao: -1 },
        resposta: [n('Perder bem dá trabalho. O da Meridiana percebe na terceira mão e não diz nada. Guarda o seu telefone “para quando for a minha vez de perder”.')],
      },
      {
        texto: 'Mandar café e deixar os três em paz.',
        efeitos: { povo: 2, tensao: -2 },
        resposta: [n('Às duas da manhã os embaixadores saem, cada um por uma porta. Os motoristas se despedem com um aceno pequeno, abaixo da janela.')],
      },
    ],
  },
  {
    id: 'pedra_do_meio', momento: 'noite', peso: 3, quando: { diaMin: 5, diaMax: 15 }, lugar: 'mar',
    falas: [
      n('No meio do canal há uma pedra do tamanho de um quarto. Numa noite Talássia finca ali uma bandeira. Na outra a Boreal vem, tira a bandeira e põe a dela. Faz isso há quarenta anos.'),
      n('O pescador que leva as patrulhas conta o resto: quem tira a bandeira dobra com cuidado e deixa uma garrafa embaixo. Vinho de uns, licor de outros. A garrafa nunca foi para o relatório.'),
    ],
    escolhas: [
      {
        texto: 'Deixar tudo como está. É a guerra que dá certo.',
        efeitos: { tensao: -3, 'cartas.segredo': 1 },
        resposta: [n('Na noite seguinte há uma garrafa a mais embaixo da pedra. No rótulo, a lápis: “para a Torre”. Alguém sabe que você sabe.')],
      },
      {
        texto: 'Pôr lá a bandeira de Véspera e uma garrafa.',
        efeitos: { povo: 5, 'rel.tal': -2, 'rel.bor': -2, tensao: 1 },
        resposta: [n('A bandeira dura até quinta-feira. É devolvida pelo correio, lavada e passada, sem remetente. A garrafa não voltou.')],
      },
      {
        texto: 'Dividir a pedra ao meio, com tinta.',
        efeitos: { 'rel.tal': 3, 'rel.bor': 3, povo: -2 },
        resposta: [n('Fica resolvido, em ata, um problema de quarenta anos. Nenhuma das patrulhas volta. O pescador perde o serviço e passa a olhar a pedra como quem perdeu um parente.')],
      },
    ],
  },
  {
    id: 'linhas_cruzadas', momento: 'noite', peso: 5, quando: { diaMin: 13, diaMax: 19 }, lugar: 'telefone',
    falas: [
      n('Desde que cortaram o cabo, as chamadas passam por onde dá. Hoje, no lugar de um almirante, atende uma senhora chamada Ivone, que está fazendo doce.'),
      n('Na mesma linha há um rapaz ligando para a namorada, um açougue e alguém que respira e não diz de que país é. Todos podem ouvir todos.'),
    ],
    escolhas: [
      {
        texto: 'Pedir silêncio e resolver tudo de uma vez.',
        efeitos: { tensao: -3, povo: 3, almanaque: 'cabos' },
        resposta: [n('O almirante aparece na linha e pede desculpas a Ivone. O rapaz é aceito. O açougue anota tudo. Quem respirava diz “com licença”, com um sotaque que ninguém comenta.')],
      },
      {
        texto: 'Ficar em silêncio e escutar.',
        efeitos: { 'cartas.segredo': 1, povo: -1, almanaque: 'cabos' },
        resposta: [n('Às dez, quem respirava pensa que está só e lê uma lista de navios em voz alta. Às dez e cinco Ivone pergunta se ele está comendo direito.')],
      },
      {
        texto: 'Anotar a receita do doce.',
        efeitos: { povo: 4, tensao: -1, almanaque: 'cabos' },
        resposta: [n('Um quilo de açúcar, dois de paciência. No meio da receita o almirante entra e pergunta se pode ser com menos açúcar. Não pode.')],
      },
    ],
  },
  {
    id: 'joelho', momento: ['noite', 'manha'], peso: 3, quando: { diaMin: 7, diaMax: 18 }, lugar: 'farol',
    falas: [
      f('nina', 'serio', 'A vovó disse que o joelho esquerdo dela está doendo. Vem temporal amanhã. O joelho nunca erra. Câmbio.'),
      n('O serviço de meteorologia das três potências prevê sol. São seis satélites, quarenta computadores e um comunicado conjunto, o primeiro em dez anos. Contra eles, o joelho de Eulália Vigília.'),
    ],
    escolhas: [
      {
        texto: 'Confiar no joelho e recolher os barcos.',
        aposta: {
          chance: 0.75,
          sucesso: { efeitos: { povo: 7, 'rel.liv': 3 }, resposta: [n('Às cinco da manhã o céu cai. Nenhum barco de Vigia está na água. As três potências pedem, por canal oficial, o telefone do joelho.')] },
          falha: { efeitos: { povo: -2, tesouro: -20 }, resposta: [n('Sol o dia inteiro. Dona Eulália examina o joelho com severidade e conclui que era o outro. “O outro é para visita.”')] },
        },
      },
      {
        texto: 'Confiar nos satélites.',
        aposta: {
          chance: 0.3,
          sucesso: { efeitos: { tesouro: 30, 'rel.mer': 2 }, resposta: [n('Fez sol. Os barcos saem, o mercado enche. Dona Eulália diz que sol também pode ser temporal, só que por dentro.')] },
          falha: { efeitos: { povo: -5, tesouro: -30 }, resposta: [n('O temporal chega às cinco, pontual. Ninguém se machuca, mas três barcos vão parar na praça. A Nina não diz “eu avisei”. Diz só “câmbio”.')] },
        },
      },
    ],
  },
  {
    id: 'mala_postal', momento: ['noite', 'manha'], peso: 4, quando: { diaMin: 8, diaMax: 18 }, lugar: 'gabinete',
    falas: [
      n('Na limpeza do porão acharam uma mala do correio, perdida há cinquenta anos. Dentro, trezentas e doze cartas secas, seladas, nunca entregues.'),
      n('Três são da mesma mão, para os três palácios. “Sou o oficial que deu o primeiro tiro”, diz a que está rasgada. “Foi engano. Apoiei a mão no lugar errado. Por favor, parem.”'),
      f('iris', 'triste', 'Aquela guerra durou seis anos.'),
    ],
    escolhas: [
      {
        texto: 'Entregar todas. Cinquenta anos depois, mas entregar.',
        efeitos: { povo: 6, 'rel.liv': 2, tesouro: -20 },
        resposta: [n('O carteiro leva onze dias. Uma mulher de setenta anos lê um pedido de casamento em pé, no portão. Depois entra, põe o batom e pergunta ao carteiro se o remetente ainda mora lá.')],
      },
      {
        texto: 'Ler a dos três palácios para os três, hoje à noite.',
        efeitos: { tensao: -7 },
        resposta: [n('Ninguém interrompe. No fim, os três dizem que não conhecem a letra. Dizem isso depressa demais, e os três baixam a voz ao mesmo tempo.')],
      },
      {
        texto: 'Guardar as três cartas. Podem servir.',
        efeitos: { 'cartas.segredo': 2, povo: -2 },
        resposta: [f('iris', 'neutro', 'Servir, servem. Também serviam há cinquenta anos. (Ela guarda a mala ao lado da mesa, onde você tropeça todo dia.)')],
      },
    ],
  },
  {
    id: 'panela_do_emil', momento: ['turno', 'manha', 'noite'], peso: 60, quando: { diaMin: 10, diaMax: 13 }, lugar: 'doca',
    falas: [
      n('Um pescador entrega na Torre uma panela de ferro, achada na rede. É grande, para vinte e três pratos. No fundo, riscado a prego: “Emil. Não mexer.”'),
      f('iris', 'triste', 'O cozinheiro do Paciência. Os botes já estavam na água, e ele voltou para buscar isto.'),
      f('anatol', 'triste', 'A mãe dele me escreveu, {nome}. Quer saber se sofreu. Quer saber da panela. Só a segunda eu sei responder, e só se {o senhor|a senhora} deixar.'),
    ],
    escolhas: [
      {
        texto: 'Entregar a panela a Anatol, para a família.',
        efeitos: { flag: 'panela_devolvida', 'rel.bor': 7, tensao: -2 },
        resposta: [f('anatol', 'neutro', 'O avião oficial tem compartimento de carga. Não vou usar. Vou com ela no colo.')],
      },
      {
        texto: 'Pedir licença à mãe para usá-la na sopa do cais.',
        efeitos: { flag: 'panela_no_cais', povo: 7, 'rel.bor': 2 },
        resposta: [
          n('A resposta vem por telegrama: “Usem. Ele odiava panela vazia. Pouco sal.”'),
          n('Toda noite, às seis, vinte e três pessoas do cais comem dela primeiro. Ninguém combinou o número.'),
        ],
      },
    ],
  },
  {
    id: 'outro_canal', momento: 'noite', peso: 3, quando: { diaMin: 9, diaMax: 19 }, lugar: 'telefone',
    falas: [
      n('Quem liga é a guardiã de outro canal, do outro lado do mundo. Vocês nunca se viram. Ela pergunta logo: “conselho ou biscoito?”'),
      n('“É que às vezes a gente quer conselho”, explica, “e às vezes só quer que alguém diga que também está cansado, comendo um biscoito.”'),
    ],
    escolhas: [
      {
        texto: '“Conselho.”',
        efeitos: { 'cartas.segredo': 1, 'rel.liv': 1 },
        resposta: [n('“Quando os três gritam, repare em quem parou. É esse que vai se mexer.” Ouve-se um biscoito. “Isso levou nove anos. De nada.”')],
      },
      {
        texto: '“Biscoito.”',
        efeitos: { povo: 3, tensao: -2 },
        resposta: [n('Ficam os dois lados da linha mastigando em silêncio. No fim ela diz: “aqui também”. Você não perguntou nada. Era isso mesmo.')],
      },
      {
        texto: '“O seu canal está para vender?”',
        efeitos: { tesouro: 20, 'rel.mer': 2, povo: -1 },
        resposta: [n('Ela ri tanto que derruba o telefone. Depois manda vinte florins pelo correio, “para comprar juízo”.')],
      },
    ],
  },
];

// ================================================================ O QUE VOLTA: consequências marcadas para outro dia
const CHAMADOS = [
  {
    id: 'pombo_volta', momento: 'chamado', quando: { diaMax: 20 }, lugar: 'gabinete',
    falas: [
      n('O pombo voltou. Na pata traz outro canudinho: “Torre toma cavalo. Xeque. Obrigado pelo milho.”'),
      f('iris', 'neutro', 'Investiguei. São dois senhores aposentados, um em Invernal, outro em Porto Nereu. Jogam por pombo há trinta anos. Os governos deles não se falam há vinte e nove.'),
    ],
    escolhas: [
      {
        texto: 'Mandar o pombo seguir viagem, com selo da Torre.',
        efeitos: { tensao: -3, povo: 2 },
        resposta: [n('É a única correspondência entre os dois países que ainda chega no prazo. O cabo Damião bate continência para o pombo. O pombo, desta vez, corresponde.')],
      },
      {
        texto: 'Sugerir uma jogada melhor.',
        efeitos: { 'rel.bor': 3, 'rel.tal': -2 },
        resposta: [n('A resposta vem em três dias, de Porto Nereu: “Quem é o intrometido? Era a minha chance.” No verso, com outra letra: “Diga ao intrometido que venha jantar.”')],
      },
    ],
  },
  {
    id: 'quintal_pousada', momento: 'chamado', lugar: 'doca',
    falas: [
      n('O navio encalhado na horta de Abelardo Bissexto agora tem nome na porta: “Pousada Maré Alta”. São onze quartos, café incluído e uma fila de hóspedes.'),
      n('A maré alta chegou ontem à noite. Podia ter levado o navio. Os hóspedes, de pijama, seguraram as cordas.'),
    ],
    escolhas: [
      { texto: 'Cobrar imposto de pousada, como qualquer outra.', efeitos: { tesouro: 40, povo: 1 }, resposta: [n('Abelardo paga com gosto e pede recibo no nome do navio. O capitão, que ainda mora no quarto três, assina como testemunha.')] },
      { texto: 'Reservar um quarto para a dona Íris descansar.', efeitos: { povo: 4, tesouro: -10 }, resposta: [f('iris', 'neutro', 'Fui. Dormi. Às cinco já tinha reorganizado a recepção. (Pausa.) A cama era adequada.')] },
    ],
  },
  {
    id: 'redacao_tito', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('A professora Celeste Janeiro manda uma redação. “Minha visita à Torre”, por Tito Recreio, 9 anos. Nota nove. Perdeu um ponto por falar da gata em todas as linhas.'),
      n('“{O Guardião|A Guardiã} disse que quem tem medo parece bravo de longe. Ontem meu vizinho gritou comigo. Fui olhar de perto. Era medo mesmo. Era da minha bola.”', { flag: 'tito_verdade' }),
      n('“{O Guardião|A Guardiã} disse que os países gostam da gente e não sabem falar. Eu também não sei falar com a Júlia. Vou mandar um navio.”', { flag: 'tito_doce' }),
      n('“Eu mandei a Corrente descer e ela desceu. Um navio enorme ficou me esperando. Quando eu crescer quero que as pessoas grandes esperem as pequenas.”', { flag: 'tito_corrente' }),
    ],
    escolhas: [
      { texto: 'Pregar a redação na parede do gabinete.', efeitos: { povo: 4, tensao: -1 }, resposta: [f('iris', 'feliz', 'Pus entre o mapa e o tratado. É o único dos três que se entende.')] },
      { texto: 'Mandar cópias às três embaixadas. Sem comentário.', efeitos: { tensao: -4 }, resposta: [n('Nenhuma responde. Mas na semana seguinte um cruzador talassiano dá passagem a um bote a remo e espera, muito educado, sem que ninguém tenha mandado.')] },
    ],
  },
  {
    id: 'tabuas_voltam', momento: 'chamado', lugar: 'doca',
    falas: [
      f('baltazar', 'feliz', 'As tábuas estão na parede, {Guardião|Guardiã}! O pessoal descarregou onze navios antes do almoço, só para mostrar. Minha mãe fez discurso.', { flag: 'tabuas_assinadas' }),
      f('baltazar', 'triste', 'O pessoal pintou mais uma tábua. Tem só uma palavra. Não é palavrão, eu conferi. É “ainda”.', { semFlag: ['tabuas_assinadas', 'tabuas_recusadas'] }),
      f('baltazar', 'serio', 'A carga dormiu quatro noites no cais. O pessoal também. Trouxe a tábua de volta. Eles disseram que {o senhor|a senhora} podia querer ler de novo, mais devagar.', { flag: 'tabuas_recusadas' }),
    ],
    escolhas: [
      { texto: 'Dar a tarde de folga. Com sopa.', quando: { flag: 'tabuas_assinadas' }, efeitos: { povo: 5, tesouro: -20, 'cartas.favor': 1 }, resposta: [n('A folga dura vinte minutos. Depois alguém ouve uma buzina, e metade volta “só para ajudar”.')] },
      { texto: 'Assinar o que faltava.', quando: { semFlag: 'tabuas_assinadas' }, efeitos: { tesouro: -60, povo: 9, flag: 'tabuas_assinadas' }, resposta: [f('baltazar', 'feliz', 'Vinte e uma! (Ele abraça você, a tábua e o cabo Damião, nessa ordem, sem soltar ninguém.)')] },
      { texto: 'Prometer para depois da crise.', quando: { semFlag: 'tabuas_assinadas' }, efeitos: { povo: -4, 'cartas.promessa': 1 }, resposta: [f('baltazar', 'neutro', 'Depois da crise. Está bem. Vou pintar isso também. Com que tinta? A que sai ou a que não sai?')] },
      { texto: 'Agradecer e voltar ao trabalho.', quando: { flag: 'tabuas_assinadas' }, efeitos: { 'rel.mer': 3, povo: 2, tesouro: 30 }, resposta: [n('O cais cheio rende trinta florins a mais. No fim do dia alguém pendurou na tábua uma medalha feita de tampa de garrafa. É para você.')] },
    ],
  },
  {
    id: 'nitrato_fogo', momento: 'chamado', quando: { semFlag: 'nitrato_removido' }, lugar: 'doca',
    falas: [
      n('Quatro da manhã. Fumaça no galpão seis. O galpão sete, o do pó branco, fica parede com parede. O guarda está bem. Estava lá fora, fumando.'),
      n('A cidade dorme. A dra. Olímpia Noa já está de sapato. Ninguém disse a palavra em voz alta.'),
    ],
    escolhas: [
      {
        texto: 'Acordar o cais e fazer fila de baldes.',
        aposta: {
          chance: 0.8,
          sucesso: { efeitos: { povo: 8, flag: 'nitrato_removido', tesouro: -30 }, resposta: [n('Trezentas pessoas, uma fila até a água. Às seis o fogo é só cheiro. Às sete já não há pó nenhum em Vigia: levaram embora em carrinho de mão, cantando baixo.')] },
          falha: { efeitos: { povo: -5, tesouro: -80, flag: 'nitrato_removido', 'armazem.comida': -1, 'armazem.energia': -1, 'armazem.industria': -1 }, resposta: [n('Salvam o sete. Perdem o seis, o cinco e o telhado do oito. Todas as janelas da rua, sentadas no chão. Todas as pessoas, em pé.')] },
        },
      },
      {
        texto: 'Mandar evacuar a rua do porto.',
        efeitos: { povo: -3, tesouro: -50, flag: 'nitrato_removido' },
        resposta: [n('Saem todos, de cobertor, com os gatos. O fogo para a três metros da parede, sozinho, como quem lembrou de um compromisso. De manhã você manda tirar o pó. Todo.')],
      },
    ],
  },
  {
    id: 'casamento_volta', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('Os noivos do meio do canal estão na sua porta, de mãos dadas e com uma dúvida. Não têm onde morar: a casa dele é proibida para ela, a dela é proibida para ele.'),
      n('“E os porcos?”, pergunta a noiva. “Estão bem?” Os porcos estão bem. Estão no porão, engordaram, e Íris já os separou por nome.', { flag: 'porcos_confiscados' }),
      n('Os quatro porcos vieram junto. Continuam de laço.', { semFlag: 'porcos_confiscados' }),
    ],
    escolhas: [
      { texto: 'Dar a eles a casinha do antigo faroleiro.', efeitos: { povo: 5, 'rel.liv': 3, almanaque: 'farol' }, resposta: [n('Pintam a porta de duas cores, metade de cada um. O correio dos dois países passa a chegar ali. É o único endereço que ambos reconhecem.')] },
      { texto: 'Contratar os dois: ela no rádio, ele no cais.', efeitos: { tesouro: -30, povo: 3, 'cartas.favor': 1 }, resposta: [n('Brigam pelo rádio, em código, durante o expediente. Os capitães acham que é instrução de manobra. Até agora ninguém bateu.')] },
      { texto: 'Desejar sorte. Vigia já está cheia.', efeitos: { povo: -4 }, resposta: [n('Voltam para o barco e jogam âncora no meio do canal, no mesmo lugar onde se casaram. De noite a luz deles atrapalha um pouco o farol. Ninguém tem coragem de reclamar.')] },
    ],
  },
  {
    id: 'desertor_carta', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('O rapaz da lavanderia, o que se abraçou à Corrente, deixou uma carta na sua mesa. É para a mãe, em Porto Nereu. Ele não sabe se pode mandar.'),
      n('“Mãe, estou bem. Aqui dobro lençol. Um homem enorme me ensinou a fazer sopa. Não fiz nada de errado, só não fiz o que mandaram. Guarde o meu quarto.”'),
    ],
    escolhas: [
      { texto: 'Mandar por Cassandra. Em mãos.', efeitos: { 'rel.tal': 3, 'cartas.favor': 1 }, resposta: [f('cassandra', 'triste', 'Eu não li, querid{o|a}. (Pausa.) Está bem, eu li. Diga a ele que vou entregar de sapato baixo, para a vizinhança não ouvir.')] },
      { texto: 'Mandar pelo correio dos Sem-Bandeira.', efeitos: { 'rel.sem': 4, 'rel.tal': -1, povo: 2 }, resposta: [n('Chega em seis dias, dentro de um queijo. A resposta volta no mesmo queijo: um par de meias e a chave do quarto.')] },
      { texto: 'Dizer que ainda é perigoso. Guardar a carta.', efeitos: { povo: -2, tensao: -1 }, resposta: [n('Ele entende. É muito bom em entender, foi treinado. No dia seguinte os lençóis estão dobrados em forma de envelope.')] },
    ],
  },
  {
    id: 'desertor_devolvido', momento: 'chamado', lugar: 'telefone',
    falas: [
      f('cassandra', 'neutro', 'O rapaz da Corrente. Achei que ia querer saber. Leram o seu pedido de clemência em voz alta. Três vezes, porque o juiz é meio surdo.'),
      f('cassandra', 'triste', 'Dois anos numa ilha de faróis, contando navios. Não é o pior. Eu providenciei para que não fosse o pior. Não me agradeça, eu estou irritada.'),
    ],
    escolhas: [
      { texto: 'Perguntar o endereço da ilha.', efeitos: { povo: 2, 'rel.tal': 2, almanaque: 'farol' }, resposta: [n('Todo mês sai da Torre um pacote: meias, um livro, uma lata de sopa. No terceiro volta um cartão, sem assinatura: “Hoje contei quarenta. Um acenou.”')] },
      { texto: 'Pedir que ela consiga menos de dois anos.', requer: { min: { 'cartas.favor': 1 } }, motivo: 'Exige 1 carta Favor.', efeitos: { 'cartas.favor': -1, povo: 5, 'rel.tal': 4 }, resposta: [f('cassandra', 'feliz', 'Seis meses. E uma janela para o mar. Fiz o juiz ouvir direitinho, desta vez falei perto do ouvido bom.')] },
      { texto: 'Dizer que a lei é a lei.', efeitos: { 'rel.tal': 2, povo: -3 }, resposta: [f('cassandra', 'serio', 'É. Eu também costumo dizer isso. Em geral à noite, em voz alta, para ver se convence.')] },
    ],
  },
  {
    id: 'patinhos_mapa', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('Os patos numerados chegaram às praias, e a turma da professora Celeste marcou tudo num mapa. Duzentos e noventa seguiram a corrente. Dez foram parar numa enseada que não existe em carta nenhuma.'),
      f('iris', 'serio', 'Eu conheço essa enseada só de ouvir falar. É onde os Sem-Bandeira dormem. As três marinhas procuram isso há trinta anos. A segunda série achou com brinquedo.'),
    ],
    escolhas: [
      { texto: 'Apagar os dez patos do mapa.', efeitos: { 'rel.sem': 7, 'cartas.favor': 1 }, resposta: [n('A turma jura segredo com o dedo mindinho. Dois dias depois há dez patos na janela da escola, cada um com um chapeuzinho de lona.')] },
      { texto: 'Guardar o mapa na gaveta.', efeitos: { 'cartas.segredo': 2, 'rel.sem': -2 }, resposta: [n('A gaveta emperra. Dentro dela agora há um mapa que vale uma guerra, pintado com lápis de cor.')] },
      { texto: 'Vender às três marinhas.', efeitos: { tesouro: 100, 'rel.sem': -9, povo: -3, tensao: -2 }, resposta: [n('As três chegam à enseada na mesma manhã. Está vazia, varrida. No meio, um pato de borracha com um bilhete: “segunda série, nota dez”.')] },
    ],
  },
  {
    id: 'navio_e_seu', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('O juiz Anselmo Século enfim terminou o processo do navio penhorado. A sentença tem uma linha: “O dono não apareceu. O navio fica com quem cuidou dele.”'),
      n('O marinheiro que passou quatro anos naquele casco lê a folha três vezes. Agora é dono de um navio. Do único lugar do mundo onde não queria estar.'),
    ],
    escolhas: [
      { texto: 'Comprar o casco dele pelo valor justo.', efeitos: { tesouro: -50, 'rel.liv': 5, povo: 3, 'armazem.industria': 1 }, resposta: [n('Ele compra uma passagem para casa e, com o que sobra, um relógio. “Para saber que passou”, diz. O casco vira ferro bom para o porto.')] },
      { texto: 'Perguntar o que ele quer fazer.', efeitos: { povo: 5, 'cartas.favor': 1 }, resposta: [n('Ninguém tinha perguntado isso em quatro anos. Ele pensa até o chá esfriar. “Quero que vire abrigo”, diz. “Para quem chega sem ter para onde.” Põe a primeira cama ele mesmo.')] },
    ],
  },
  {
    id: 'chantagem_volta', momento: 'chamado', quando: { flag: 'suborno_aceito' }, lugar: 'gabinete',
    falas: [
      n('O homem do chapéu voltou. Trouxe a mesma fotografia, agora ampliada. “Achei outro negativo”, diz, com sincera surpresa. “Cem florins. O papel subiu.”'),
      f('iris', 'serio', 'Posso dizer uma coisa? Isso não acaba quando se paga. Acaba quando se conta.'),
    ],
    escolhas: [
      { texto: 'Contar ao cais, hoje, com a foto na mão.', efeitos: { povo: -6, tiraFlag: 'suborno_aceito', flag: 'suborno_confessado', 'cartas.favor': 1 }, resposta: [n('Você prega a foto no mural do porto com as próprias mãos. Embaixo, a lápis, alguém escreve: “pelo menos saiu bem”. No dia seguinte, três capitães confessam os envelopes deles.')] },
      { texto: 'Pagar outra vez.', efeitos: { tesouro: -100, tensao: 1 }, resposta: [n('Ele agradece e pergunta se quinta-feira é um bom dia para passar sempre. Você descobre que está em prestações.')] },
      { texto: 'Mandar o cabo Damião prendê-lo.', aposta: { chance: 0.55, sucesso: { efeitos: { povo: 3, 'cartas.segredo': 1, tiraFlag: 'suborno_aceito' }, resposta: [n('Na maleta dele há retratos de meia capital, por ordem alfabética. O cabo folheia, empalidece e pede para tirar um da letra D.')] }, falha: { efeitos: { povo: -8 }, resposta: [n('Ele sai algemado, sorrindo. A fotografia já estava no jornal desde a manhã. Página três, embaixo da receita.')] } } },
    ],
  },
  {
    id: 'circo_na_praca', momento: 'chamado', lugar: 'doca',
    falas: [
      n('O Grande Circo Anoitecer voltou, só por uma noite. A elefanta Pluma fez questão. Está na praça, com a tromba encostada na janela do refeitório das docas.'),
      f('otavio', 'surpreso', 'Tem um elefante na praça! O Ministério quer saber de que país é o elefante!'),
    ],
    escolhas: [
      { texto: 'Dar a noite de graça para as crianças.', efeitos: { tesouro: -30, povo: 7 }, resposta: [n('No número final, Pluma ergue a pata diante da Torre. O mestre do circo garante que não ensinou isso. Tito Recreio garante que é continência.')] },
      { texto: 'Cobrar entrada e dividir com o circo.', efeitos: { tesouro: 50, povo: 3 }, resposta: [n('Casa cheia. Pluma descobre a caixa do dinheiro, senta em cima e não sai até ganhar um repolho. Contabiliza-se o repolho.')] },
      { texto: 'Pedir que ela puxe o guindaste emperrado.', efeitos: { povo: 4, 'rel.liv': 2, tesouro: 20 }, resposta: [n('Ela puxa com dois passos. Baltazar tira o chapéu. É a primeira vez que alguém no cais o faz parecer pequeno, e ele fica emocionado.', { diaMin: 7 }), n('Ela puxa com dois passos. Os estivadores tiram o chapéu, todos juntos, e alguém pergunta se ela tem sindicato.', { diaMax: 6 })] },
    ],
  },
  {
    id: 'noiva_perseguida', momento: 'chamado', lugar: 'mar',
    falas: [
      n('Dez minutos depois, um navio talassiano chega a toda a velocidade, com a proa cheia de fitas. No convés há um noivo, um padre e o conselho de administração de uma companhia de navegação.'),
      n('“Passou por aqui uma noiva?”, pergunta o noivo. Lê a pergunta num papel. O conselho confere se ele leu certo.'),
    ],
    escolhas: [
      { texto: '“Passou uma gaivota enorme, de véu.”', efeitos: { povo: 4, 'rel.tal': -2, 'cartas.favor': 1 }, resposta: [n('O conselho anota “gaivota”. O noivo olha para o horizonte e, pela primeira vez no dia, sorri. “Que voe bem”, diz. Essa parte não estava no papel.')] },
      { texto: 'Dizer a verdade e apontar a direção.', efeitos: { 'rel.tal': 5, povo: -4 }, resposta: [n('Partem atrás dela. À noite o rádio conta o final: alcançaram o veleiro, e a noiva entregou ao conselho o bolo, o anel e a carta de demissão. Ele ficou com o bolo.')] },
      { texto: 'Inspecionar o navio do noivo. Com toda a calma.', efeitos: { povo: 5, 'rel.tal': -4 }, resposta: [n('Nunca se conferiu fita com tanto cuidado. Quando termina, o veleiro é um ponto branco. O noivo aperta a sua mão e segura um pouco mais do que o necessário.')] },
    ],
  },
  {
    id: 'livro_atrasado', momento: 'chamado', lugar: 'gabinete',
    falas: [
      n('A bibliotecária sobe pessoalmente até o gabinete. “Falta um livro. Retirado há nove anos, prazo de quinze dias. O nome na ficha é E. Matinas.”'),
      f('iris', 'surpreso', 'Eu achei que era dele. Estava calçando a mesa. (Ela puxa o livro, e a mesa inclina. Chama-se “Quinhentos anagramas para noites longas”.)'),
      n('Na contracapa, a lápis, alguém escreveu o próprio nome de vários jeitos. As mesmas cinco letras, em ordens diferentes. A mais usada tem um círculo.'),
    ],
    escolhas: [
      { texto: 'Devolver o livro e pagar a multa.', efeitos: { tesouro: -20, 'rel.liv': 5, flag: 'anagramas_vistos' }, resposta: [n('Nove anos de atraso dão vinte florins. Ela carimba “devolvido”, com alívio profissional. Antes de sair, passa o dedo na contracapa e diz: “ele nunca apagava nada”.')] },
      { texto: 'Pedir para renovar por mais quinze dias.', efeitos: { 'cartas.segredo': 1, 'rel.liv': -1, flag: 'anagramas_vistos' }, resposta: [n('Você passa a noite lendo as margens. Ele treinava nomes como quem treina uma assinatura nova. Todos caberiam na popa de um navio.')] },
    ],
  },
  {
    id: 'pomar_revota', momento: 'chamado', lugar: 'conselho',
    falas: [
      f('pomar', 'serio', 'Votamos outra vez. Quarenta urnas, não quarenta e uma. Em Pomar ninguém dormiu, e o resultado mudou por onze votos.', { diaMin: 8 }),
      f('pomar', 'neutro', 'Metade do meu país quer lhe dar uma medalha por ter aberto aquela urna. A outra metade quer lhe dar com a medalha. Eu trouxe a medalha. O uso é livre.'),
    ],
    escolhas: [
      { texto: 'Aceitar e guardar na gaveta.', efeitos: { 'rel.liv': 4, povo: 2 }, resposta: [f('pomar', 'feliz', 'Na gaveta é o melhor lugar. As nossas outras medalhas estão no peito de gente que não abriu urna nenhuma.')] },
      { texto: 'Devolver. Contar votos é trabalho, não façanha.', efeitos: { 'rel.liv': 6, 'cartas.favor': 1 }, resposta: [f('pomar', 'surpreso', 'Posso citar isso? Vou citar isso. Vou dizer que foi um provérbio, assim a oposição não reclama.')] },
    ],
  },
  {
    id: 'rua_no_atol', momento: 'chamado', lugar: 'conselho',
    falas: [
      f('coral', 'feliz', 'Trouxe uma fotografia! É a nossa rua nova. Tem quarenta metros. A areia passou pela sua Corrente. A gente pôs o seu nome numa das pontas, a que fica seca.', { diaMin: 8 }),
      n('Na foto há uma placa, três crianças e um cachorro. Atrás deles o mar, muito perto, com cara de quem não assinou nada.'),
    ],
    escolhas: [
      { texto: 'Pedir que ponham na placa o nome da capitã.', efeitos: { 'rel.liv': 5, povo: 2 }, resposta: [f('coral', 'surpreso', 'Ela vai morrer de vergonha. Ótimo! Então a outra ponta fica sem nome, para quem trouxer mais areia.')] },
      { texto: 'Mandar mais areia, por conta da Torre.', efeitos: { tesouro: -40, 'rel.liv': 7, 'rel.mer': -2 }, resposta: [f('coral', 'feliz', 'Dá para uma praça! Pequena. Do tamanho de duas pessoas conversando. É o que a gente mais precisa.')] },
    ],
  },
  {
    id: 'cassino_inaugura', momento: 'chamado', lugar: 'mar',
    falas: [
      n('O cassino flutuante foi inaugurado. A roleta tem duzentos metros, e nela pousam aviões. No letreiro de néon falta uma letra: “CASSIN”. Ninguém teve pressa de consertar.'),
      f('anatol', 'serio', 'Vocês deixaram passar um porta-aviões de smoking, {nome}. Aqui não rimos. Quer dizer, rimos, mas depois contamos os aviões.'),
      f('zaira', 'feliz', 'É um cassino! Tem até caça-níquel. São caças. Os níqueis vêm depois.'),
    ],
    escolhas: [
      { texto: 'Exigir licença de cassino. Com fiscal a bordo.', efeitos: { tesouro: 60, 'rel.mer': -5, tensao: -3 }, resposta: [n('O fiscal passa três dias a bordo e volta com um relatório curto: “Não há fichas. Há fichários. Todos vermelhos.” A licença é negada por falta de garçom.')] },
      { texto: 'Avisar as outras duas do que há a bordo.', efeitos: { 'rel.bor': 3, 'rel.tal': 3, 'rel.mer': -4, tensao: 1 }, resposta: [n('As duas agradecem e perguntam, com inveja mal disfarçada, quanto custa um letreiro de néon.')] },
      { texto: 'Ir à inauguração e apostar no preto.', efeitos: { tesouro: 40, povo: -3, 'rel.mer': 3 }, resposta: [n('Você ganha quarenta florins e uma vista muito boa das asas. Há uma foto. Há sempre uma foto.')] },
    ],
  },
];

export const EVENTOS_AVULSOS = [...MANHA, ...TURNO, ...NOITE, ...CHAMADOS];
