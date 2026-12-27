// As crises: a última conversa antes de cada derrota, e o que acontece com as pessoas quando falta o que o navio trazia.

const f = (quem, humor, texto, quando) => (quando ? { quem, humor, texto, quando } : { quem, humor, texto });
const n = (texto, quando) => f('narrador', 'neutro', texto, quando);

const semDinheiro = 'Os outros caminhos custam o que você não tem.';

export const EVENTOS_CRISE = [
  // ------------------------------------------------------------ Tensão
  {
    id: 'crise_tensao', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { min: { tensao: 85 } }, lugar: 'telefone',
    falas: [
      n('Os três telefones param de tocar ao mesmo tempo. É a primeira vez que você sente falta do barulho.'),
      f('iris', 'serio', 'Quando brigam, ligam. Quando param de ligar, estão falando com os almirantes.'),
      f('iris', 'serio', 'Há navios dos três lados com o motor ligado e a luz apagada. Alguém precisa dar a eles outra coisa para olhar.'),
    ],
    escolhas: [
      {
        texto: 'Fechar o Estreito por uma noite. Para todos.',
        efeitos: { tensao: -22, tesouro: -60, 'estoque.tal.energia': -1, 'estoque.bor.comida': -1, 'estoque.mer.energia': -1, 'rel.liv': -3 },
        resposta: [
          n('A Corrente sobe e fica. Sem ter por onde passar, os almirantes ficam sem ter o que comandar.'),
          f('iris', 'neutro', 'Três capitais furiosas com a mesma pessoa. É quase uma aliança.'),
        ],
      },
      {
        texto: 'Pedir às Nações Livres que fiquem no meio, como testemunhas.',
        requer: { min: { 'cartas.favor': 1 } }, motivo: 'Exige 1 carta Favor.',
        efeitos: { 'cartas.favor': -1, tensao: -20, 'rel.liv': 4 },
        resposta: [
          n('Às dez da noite, cinquenta barcos de pesca acendem as luzes entre as três frotas. Um deles leva o avô de alguém, de cadeira.'),
          f('iris', 'surpreso', 'Ninguém atira num avô de cadeira. Pelo menos não na frente do outro.'),
        ],
      },
      {
        texto: 'Ir de bote até o meio do canal, com uma lanterna.',
        aposta: {
          chance: 0.65,
          sucesso: {
            efeitos: { tensao: -18, povo: 6 },
            resposta: [
              n('Você rema mal, e os três lados veem. Um holofote acende para ajudar. Depois outro, depois o terceiro. Ninguém aponta um canhão para onde também está iluminando.'),
              f('iris', 'triste', 'Da próxima vez, avise. Eu teria mandado {o senhor|a senhora} levar um casaco.'),
            ],
          },
          falha: {
            efeitos: { tensao: -8, povo: -4, tesouro: -20 },
            resposta: [
              n('O bote vira no meio do canal. Os três lados mandam resgate, os três resgates se batem. Pelo menos discutiram com remos.'),
              f('iris', 'serio', 'Uma toalha. Um chá. Nenhum comentário.'),
            ],
          },
        },
      },
    ],
  },
  {
    id: 'crise_tensao_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { min: { tensao: 85 }, viu: 'crise_tensao' }, lugar: 'telefone',
    falas: [
      n('Os três telefones tocam juntos. Você atende um, dois, três. Alguém trocou os fios: os três estão na mesma linha.'),
      n('Ninguém fala. Dá para ouvir três pessoas respirando, e a de Talássia tem asma. Nenhum dos outros sabia.'),
      f('voce', 'serio', '(Você tem a linha aberta com os três e uma frase, talvez duas.)'),
    ],
    escolhas: [
      {
        texto: '“Quem desligar primeiro começou a guerra.”',
        efeitos: { tensao: -16, 'rel.tal': -3, 'rel.bor': -3, 'rel.mer': -3 },
        resposta: [
          n('Ninguém desliga. Ficam os três na linha até as quatro da manhã, primeiro de raiva, depois de sono. Às quatro alguém ronca. Os outros baixam a voz.'),
        ],
      },
      {
        texto: '“Tenho um segredo sobre um de vocês. Os outros vão adorar.”',
        requer: { min: { 'cartas.segredo': 1 } }, motivo: 'Exige 1 carta Segredo.',
        efeitos: { 'cartas.segredo': -1, tensao: -24 },
        resposta: [
          n('Silêncio. Depois, três desculpas muito educadas, quase ao mesmo tempo. Cada um achou que era sobre si, e cada um tinha razão.'),
          f('iris', 'neutro', 'Um segredo para três. É assim que se faz economia.'),
        ],
      },
      {
        texto: 'Ler em voz alta os nomes dos tripulantes que estão na água hoje.',
        aposta: {
          chance: 0.7,
          sucesso: {
            efeitos: { tensao: -20, povo: 4 },
            resposta: [n('No quadragésimo nome, alguém diz “esse é meu sobrinho”. Você não sabe de que lado veio. Nem precisa. Os motores vão parando, um por um.')],
          },
          falha: {
            efeitos: { tensao: -7 },
            resposta: [n('No décimo segundo nome, cai uma das linhas. As outras duas ficam até o fim. É pouco, mas dois é mais do que nenhum.')],
          },
        },
      },
    ],
  },

  // ------------------------------------------------------------ Povo
  {
    id: 'crise_povo', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { max: { povo: 12 } }, lugar: 'doca',
    falas: [
      n('Na porta da Torre há umas trezentas velas. Todas apagadas. Ninguém grita. Vieram mostrar que estão ali e que não vão acender.'),
      f('baltazar', 'triste', 'Eu disse para trazerem cartazes. Eles disseram que quem está de um lado da porta sabe o que quem está do outro fez.', { diaMin: 7 }),
      f('iris', 'serio', 'Raiva tem conserto. Isto é cansaço. Amanhã eles não vêm mais, e aí a Torre só tem paredes.'),
    ],
    escolhas: [
      {
        texto: 'Abrir os armazéns e o cofre para a cidade.',
        requer: { min: { tesouro: 90 } }, motivo: 'Faltam florins: custa 90.',
        efeitos: { tesouro: -90, povo: 18 },
        resposta: [
          n('Carvão, farinha e o aluguel de um mês. Uma senhora pega a sacola, olha para você e acende a vela dela no fósforo do guarda.'),
        ],
      },
      {
        texto: 'Fechar meio dia e receber cada um, um por um.',
        efeitos: { povo: 14, 'estoque.tal.industria': -1, 'estoque.mer.comida': -1, tensao: 4 },
        resposta: [
          n('São onze horas de cadeira dura. Você ouve sobre um filho no norte, um telhado, um noivo, um cachorro. Anota tudo. Promete três coisas e cumpre duas antes do jantar.'),
          f('iris', 'neutro', 'Do outro lado do canal reclamaram do atraso. Eu disse que a Torre estava trabalhando.'),
        ],
      },
      {
        texto: 'Descer, sentar no degrau e não dizer nada.',
        aposta: {
          chance: 0.6,
          sucesso: {
            efeitos: { povo: 13 },
            resposta: [n('Passa uma hora. Alguém traz um banco. Alguém traz sopa. Às tantas um menino pergunta se você também está de castigo. Riem todos, e com o riso acende-se a primeira vela.')],
          },
          falha: {
            efeitos: { povo: 5 },
            resposta: [n('Passa uma hora. As pessoas vão embora devagar. A última, uma senhora, deixa a vela na sua mão, apagada. “Para o senso”, diz ela. Você decide que é um começo.')],
          },
        },
      },
    ],
  },
  {
    id: 'crise_povo_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { max: { povo: 12 }, viu: 'crise_povo' }, lugar: 'doca',
    falas: [
      n('Desta vez não há velas. Há malas. Metade do cais está com a mala pronta, e a outra metade ajuda a carregar.'),
      n('Tito Recreio, nove anos, segura um gato numa caixa de sapato. “A minha mãe disse que Vigia não gosta mais da gente. Vigia é {o senhor|a senhora}?”'),
      f('iris', 'triste', 'Uma cidade pode aguentar três potências. Não aguenta ficar sem ninguém para acender o fogão.'),
    ],
    escolhas: [
      {
        texto: '“Fiquem até domingo. Se domingo for igual, eu carrego as malas.”',
        efeitos: { povo: 11, 'cartas.promessa': 1, tensao: 3 },
        resposta: [n('Ninguém desfaz a mala. Mas ninguém embarca. O gato sai da caixa e se instala na sua cadeira como quem pega a senha.')],
      },
      {
        texto: 'Vender o que houver na Torre e dividir o dinheiro no cais.',
        requer: { min: { tesouro: 60 } }, motivo: 'Faltam florins: custa 60.',
        efeitos: { tesouro: -60, povo: 15, 'rel.mer': -2 },
        resposta: [
          n('Vai embora o tapete, vai embora o lustre, vai embora o retrato de um Guardião que ninguém sabia o nome. O cais fica.'),
          f('iris', 'neutro', 'Nunca gostei daquele lustre.'),
        ],
      },
      {
        texto: 'Pedir às Nações Livres que recebam quem quiser ir.',
        efeitos: { povo: 8, 'rel.liv': 5, 'rel.tal': -3, 'rel.bor': -3 },
        resposta: [n('Vão quarenta famílias. As outras olham o barco sumir na curva e desfazem a mala devagar. Quem ficou, ficou por escolha, e isso muda a cara de um cais.')],
      },
    ],
  },

  // ------------------------------------------------------------ Talássia
  {
    id: 'crise_talassia', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { max: { 'rel.tal': 12 } }, lugar: 'gabinete',
    falas: [
      f('cassandra', 'triste', 'Vim me despedir, querid{o|a}. Na minha terra a gente se despede antes, porque depois fica sem jeito.', { diaMin: 3 }),
      n('Pela janela, onze navios talassianos entram em fila no horizonte, com a mesma distância entre um e outro. Como talheres.'),
      f('cassandra', 'serio', 'Não é uma ameaça. É uma mesa posta. Só estou perguntando se {o senhor|a senhora} tem fome.', { diaMin: 3 }),
    ],
    escolhas: [
      {
        texto: 'Convidar o almirante para jantar. Na mesma mesa posta.',
        requer: { min: { tesouro: 80 } }, motivo: 'Faltam florins: custa 80.',
        efeitos: { tesouro: -80, 'rel.tal': 20, tensao: -3, 'rel.bor': -4 },
        resposta: [n('São nove pratos e uma banda. Entre o peixe e o doce, o almirante pergunta como se dobra aquele guardanapo. Às duas da manhã os onze navios voltam, um a um, na mesma distância.')],
      },
      {
        texto: 'Entregar a Talássia o próximo carregamento da Boreal.',
        efeitos: { 'rel.tal': 22, 'rel.bor': -9, 'estoque.tal.energia': 2, 'estoque.bor.industria': -1 },
        resposta: [
          f('cassandra', 'feliz', 'Que gesto. Vou dizer lá em casa que foi ideia sua.', { diaMin: 3 }),
          n('No outro telefone, alguém em Invernal acaba de ler a mesma notícia e pôs a xícara na mesa com muito cuidado.'),
        ],
      },
      {
        texto: 'Subir a Corrente e esperar a resposta deles.',
        efeitos: { tensao: 9, 'rel.tal': 9, povo: 5 },
        resposta: [n('A Corrente sobe rangendo. Os onze navios param. Ninguém recua, mas ninguém avança, e em Vigia isso já entrou para o cardápio como “jantar à moda da casa”.')],
      },
    ],
  },
  {
    id: 'crise_talassia_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { max: { 'rel.tal': 12 }, viu: 'crise_talassia' }, lugar: 'telefone',
    falas: [
      n('O mesmo barômetro, na mesma parede, marca “tempestade” com céu limpo. Embaixo, um cartão: “Desta vez sem despedida. C.”'),
      f('cassandra', 'serio', 'Já pedi por gentileza uma vez. Duas vezes a pessoa parece mal-educada.', { diaMin: 3 }),
    ],
    escolhas: [
      {
        texto: 'Mandar um segredo de Talássia para o jornal. Assinado.',
        requer: { min: { 'cartas.segredo': 1 } }, motivo: 'Exige 1 carta Segredo.',
        efeitos: { 'cartas.segredo': -1, 'rel.tal': 14, 'rel.liv': 3, tensao: 2 },
        resposta: [n('Não chega a sair. O almirantado liga às cinco da manhã para pedir desculpas por um incidente que ainda não aconteceu.')],
      },
      {
        texto: 'Pedir desculpas em público, na praça, com banda.',
        efeitos: { 'rel.tal': 16, povo: -6 },
        resposta: [n('A banda toca, você se curva, Talássia aplaude. Na volta, um senhor na calçada diz “eu não teria ido”, baixo o bastante para você ouvir.')],
      },
      {
        texto: 'Dizer a verdade: não aguentamos mais um inimigo.',
        aposta: {
          chance: 0.6,
          sucesso: {
            efeitos: { 'rel.tal': 13 },
            resposta: [f('cassandra', 'neutro', 'Essa é a primeira frase inteira que eu ouço em meses. Vou guardar os talheres.')],
          },
          falha: {
            efeitos: { 'rel.tal': 5 },
            resposta: [n('Um longo silêncio, e uma xícara pousando num pires a quinhentos quilômetros dali. Os navios ficam onde estão. Ainda não é o pior.')],
          },
        },
      },
    ],
  },

  // ------------------------------------------------------------ Boreal
  {
    id: 'crise_boreal', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { max: { 'rel.bor': 12 } }, lugar: 'telefone',
    falas: [
      f('anatol', 'triste', 'Hoje guardei as peças do xadrez. Cada uma no seu lugar, com a tampa. Não é bom sinal, {nome}. Eu nunca ponho a tampa.', { diaMin: 4 }),
      n('Dois quebra-gelos boreais estão parados no canal. Não há gelo no canal. É isso que assusta.'),
      f('anatol', 'serio', 'Tenho uma ordem na mesa e um copo em cima dela. Enquanto o copo estiver cheio, eu não consigo ler.', { diaMin: 4 }),
    ],
    escolhas: [
      {
        texto: 'Mandar comida ao norte sem pedir recibo.',
        requer: { min: { tesouro: 70 } }, motivo: 'Faltam florins: custa 70.',
        efeitos: { tesouro: -70, 'rel.bor': 20, 'estoque.bor.comida': 2, 'rel.tal': -3 },
        resposta: [
          f('anatol', 'neutro', 'Sem recibo. Vocês do sul são muito estranhos. Um momento, vou encher o copo.', { diaMin: 4 }),
          n('Na manhã seguinte os quebra-gelos vão embora de ré. Demora. Ninguém no cais ri.'),
        ],
      },
      {
        texto: 'Deixar a Boreal escolher quem entra na próxima semana.',
        efeitos: { 'rel.bor': 22, 'rel.tal': -6, 'rel.mer': -6 },
        resposta: [
          f('anatol', 'surpreso', 'Se me dão a caneta, vou escrever. Depois não digam que a letra é feia.', { diaMin: 4 }),
          n('A lista chega em menos de uma hora. Está escrita à máquina, em ordem, e o primeiro nome é o navio do sobrinho de alguém.'),
        ],
      },
      {
        texto: 'Mandar de volta o relógio que eles deram à Torre em 1890.',
        efeitos: { 'rel.bor': 8, tensao: 5, povo: 5 },
        resposta: [n('É um relógio de parede, enorme, sempre atrasado. A Boreal o recebe de pé. Ninguém entende se foi insulto ou carinho, e enquanto discutem não fazem outra coisa.')],
      },
    ],
  },
  {
    id: 'crise_boreal_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { max: { 'rel.bor': 12 }, viu: 'crise_boreal' }, lugar: 'telefone',
    falas: [
      f('anatol', 'serio', 'O copo está vazio, {nome}. Bebi sem pensar, enquanto lia o jornal. É assim que as guerras começam, com alguém com sede.', { diaMin: 4 }),
      n('Na linha dá para ouvir neve batendo na janela, e um homem que gostaria de fazer outra coisa.'),
    ],
    escolhas: [
      {
        texto: '“Encha outro. Eu fico na linha até você terminar.”',
        requer: { min: { 'cartas.favor': 1 } }, motivo: 'Exige 1 carta Favor.',
        efeitos: { 'cartas.favor': -1, 'rel.bor': 18 },
        resposta: [f('anatol', 'triste', 'Ninguém fica na linha. Todos têm compromisso. Está bem. É um copo grande.')],
      },
      {
        texto: 'Abrir o armazém e mandar o que houver.',
        requer: { min: { 'armazem.comida': 1 } }, motivo: 'Exige 1 de comida no armazém.',
        efeitos: { 'armazem.comida': -1, 'estoque.bor.comida': 1, 'rel.bor': 15 },
        resposta: [n('Um caixote vai no próximo trem, com um bilhete de Íris: “o queijo é bom, a intenção também”. Invernal responde com um telegrama de uma palavra só: “Recebido.” É carinho.')],
      },
      {
        texto: 'Lembrar a ele o cozinheiro que voltou pela panela.',
        quando: { diaMin: 9 },
        efeitos: { 'rel.bor': 12, tensao: -3 },
        resposta: [f('anatol', 'neutro', 'Emil. Ele fazia um caldo que tirava a gente da cama. (Pausa.) Diga aos meus almirantes que hoje não. Não, eu digo.')],
      },
      {
        texto: 'Esperar. Ele também está esperando.',
        efeitos: { 'rel.bor': 7, povo: -3 },
        resposta: [n('Vocês dois ficam em silêncio por cinquenta minutos, em ligação internacional. A conta é enorme. A ordem continua embaixo do copo vazio.')],
      },
    ],
  },

  // ------------------------------------------------------------ Meridiana
  {
    id: 'crise_meridiana', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { max: { 'rel.mer': 12 } }, lugar: 'gabinete',
    falas: [
      f('zaira', 'serio', 'O conselho aprovou a aquisição de Véspera. Falta só um detalhe: avisar Véspera.', { diaMin: 5 }),
      n('Chega uma caixa com crachás novos para a Torre inteira. O seu diz “Gerente regional (interino)”. A foto está ótima, o que é ainda mais ofensivo.'),
      f('iris', 'bravo', 'O meu diz “Recursos humanos”. Eu nunca gerenciei recurso nenhum. Só gente.'),
    ],
    escolhas: [
      {
        texto: 'Oferecer a eles tarifa zero por uma semana.',
        requer: { min: { tesouro: 60 } }, motivo: 'Faltam florins: custa 60.',
        efeitos: { tesouro: -60, 'rel.mer': 20, 'rel.bor': -4, 'rel.tal': -4 },
        resposta: [f('zaira', 'feliz', 'Uma promoção! Adoramos promoção. Vou reabrir a negociação. A aquisição fica em espera, que é onde ela fica mais barata.', { diaMin: 5 })],
      },
      {
        texto: 'Ler a proposta inteira. Inclusive a letra miúda.',
        efeitos: { 'rel.mer': 16, povo: -6, tensao: 2 },
        resposta: [
          n('São noventa páginas. Na oitenta e sete há um prazo de vinte dias para responder. Você responde no vigésimo. É preciso ler muito para ganhar tempo.'),
          f('iris', 'neutro', 'Li todas também. A sua assinatura está na linha errada. Foi sem querer, espero.'),
        ],
      },
      {
        texto: 'Devolver os crachás, bem lavados, com um bilhete.',
        efeitos: { 'rel.mer': 8, povo: 7, tensao: 4 },
        resposta: [n('O bilhete diz: “Agradecemos a oferta. A Torre não está à venda, mas pode cadastrar o seu interesse.” Em Zênite, alguém ri. Depois lembra que não devia.')],
      },
    ],
  },
  {
    id: 'crise_meridiana_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { max: { 'rel.mer': 12 }, viu: 'crise_meridiana' }, lugar: 'telefone',
    falas: [
      f('zaira', 'neutro', 'A diretoria mudou de ideia. Não vão mais comprar Véspera. Vão esperar que ela fique barata. Eu devia dizer isso com mais ânimo.', { diaMin: 5 }),
      n('Do outro lado, um ventilador, um telefone tocando e, muito longe, uma sirene de turno.'),
    ],
    escolhas: [
      {
        texto: 'Perguntar quanto ela cobra para mudar a ideia de volta.',
        requer: { min: { 'cartas.promessa': 1 } }, motivo: 'Exige 1 carta Promessa.',
        efeitos: { 'cartas.promessa': -1, 'rel.mer': 18 },
        resposta: [f('zaira', 'surpreso', 'Uma promessa? Ninguém nunca me ofereceu uma promessa. Eu não sei onde lançar isso. (Pausa.) Vou lançar em “ativos”.')],
      },
      {
        texto: 'Mandar um relatório: por que Véspera não vai ficar barata.',
        efeitos: { 'rel.mer': 13, tesouro: -20, 'rel.liv': 2 },
        resposta: [n('Doze páginas, um gráfico, uma fotografia do cais com gente. A diretoria não entende a fotografia. É a única coisa que mandam emoldurar.')],
      },
      {
        texto: 'Dizer a ela que não precisa ter ânimo.',
        efeitos: { 'rel.mer': 10 },
        resposta: [f('zaira', 'triste', 'Obrigada. (Um silêncio que não consta da ata.) Vou dizer a eles que o relatório de vocês atrasou. Posso atrasar bastante um relatório.')],
      },
    ],
  },

  // ------------------------------------------------------------ Tesouro
  {
    id: 'crise_tesouro', momento: ['manha', 'turno', 'noite'], prioridade: 50, quando: { max: { tesouro: -1 } }, lugar: 'gabinete',
    falas: [
      n('Íris abre o cofre. Dentro há uma traça, um botão e um bilhete: “vou ali e já volto”. É do cofre.'),
      f('iris', 'serio', 'Três noites assim e a Torre fecha. É o único processo que o Ministério despacha no prazo.'),
      f('otavio', 'triste', 'Eu tenho uma conta. É pequena. Era para o telhado de minha casa. Quer que eu diga o número?', { diaMin: 2 }),
    ],
    escolhas: [
      {
        texto: 'Pedir emprestado à Meridiana.',
        efeitos: { tesouro: 100, 'rel.mer': 4, 'rel.tal': -5, 'rel.bor': -5 },
        resposta: [
          f('zaira', 'feliz', 'Sem juros! No primeiro dia. Bem-vind{o|a} à família.', { diaMin: 5 }),
          n('O dinheiro chega em vinte minutos. Nunca uma ambulância veio tão rápido.'),
        ],
      },
      {
        texto: 'Passar o chapéu no cais.',
        quando: { min: { povo: 40 } },
        aposta: {
          chance: 0.75,
          sucesso: {
            efeitos: { tesouro: 75, povo: 3 },
            resposta: [n('Volta cheio: moedas, um anel, um vale de padaria e quarenta florins de um capitão que você multou na semana passada. Ele diz que foi engano. Não foi.')],
          },
          falha: {
            efeitos: { tesouro: 30, povo: -4 },
            resposta: [n('Volta com trinta florins e o próprio chapéu, que também serve. A senhora da padaria diz que da próxima vez avise antes do pagamento, não depois.')],
          },
        },
      },
      {
        texto: 'Vender os móveis e trabalhar de pé.',
        efeitos: { tesouro: 60, povo: -3 },
        resposta: [
          f('iris', 'neutro', 'Fiquei com a minha cadeira. Quarenta e um anos nela. O leiloeiro perguntou o preço e eu perguntei o dele.'),
          n('A Torre passa a noite com eco. Amanhã há de haver navio.'),
        ],
      },
    ],
  },
  {
    id: 'crise_tesouro_2', momento: ['manha', 'turno', 'noite'], prioridade: 80, quando: { max: { tesouro: -1 }, viu: 'crise_tesouro' }, lugar: 'gabinete',
    falas: [
      n('O cofre está tão vazio que Isenta mora nele agora. Fecha a porta com a pata. Por educação, vocês batem antes de olhar.'),
      f('iris', 'serio', 'Já vendi o que era de vender. Agora só dá para vender o que é de não vender.'),
    ],
    escolhas: [
      {
        texto: 'Vender o barômetro, o relógio e o retrato do cais.',
        efeitos: { tesouro: 80, 'rel.tal': -4, povo: -2 },
        resposta: [n('O antiquário leva tudo num carrinho. No fundo do retrato havia um recibo de 1911: a Torre tinha comprado o mesmo quadro duas vezes. Pagaram as duas.')],
      },
      {
        texto: 'Trocar um favor por dinheiro vivo.',
        requer: { min: { 'cartas.favor': 1 } }, motivo: 'Exige 1 carta Favor.',
        efeitos: { 'cartas.favor': -1, tesouro: 110 },
        resposta: [n('O dinheiro vem num saco de farinha, com farinha. O mensageiro pede que você conte longe da janela e devolva o saco.')],
      },
      {
        texto: 'Adiar os salários e explicar o porquê em voz alta.',
        efeitos: { tesouro: 45, povo: -7 },
        resposta: [
          n('Você explica no meio do cais, sem papel. Ninguém bate palma. Ninguém vai embora também. O cabo Damião pergunta se é até sexta. Você diz que sim e escreve “sexta” na mão.'),
        ],
      },
    ],
  },

  // ------------------------------------------------------------ Escassez: Talássia
  {
    id: 'falta_tal_energia', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.tal.energia': 1 } }, lugar: 'telefone',
    falas: [
      n('Chega de Porto Nereu uma carta endereçada “à pessoa da Corrente”. Dentro, uma vela pela metade e a letra redonda de uma menina.'),
      n('“A outra metade está acesa aqui. No hospital, meu tio respira por turnos: ele e mais três na mesma máquina. Trocam a cada dez minutos. Eu conto em voz alta.”'),
      f('cassandra', 'serio', 'Minha sobrinha não devia ter escrito. Eu pedi que não. Mas ela já sabe contar até seiscentos, e isso não se desaprende.', { diaMin: 3 }),
    ],
    escolhas: [
      {
        texto: 'Mandar a energia do armazém, sem fila.',
        requer: { min: { 'armazem.energia': 1 } }, motivo: 'Exige 1 de energia no armazém.',
        efeitos: { 'armazem.energia': -1, 'estoque.tal.energia': 2, 'rel.tal': 8, povo: 3, almanaque: 'ormuz' },
        resposta: [n('Dois dias depois chega outra carta, muito curta: “Agora ninguém precisa contar. Eu ainda conto, por hábito.” E a metade da vela que faltava.')],
      },
      {
        texto: 'Tirar da reserva da Meridiana e mandar para lá.',
        efeitos: { 'estoque.mer.energia': -1, 'estoque.tal.energia': 2, 'rel.tal': 6, 'rel.mer': -7, tensao: 2, almanaque: 'ormuz' },
        resposta: [
          n('Um apartamento acende em Porto Nereu. Em Zênite, uma escada rolante para, e muita gente descobre que sabe subir escada.'),
          f('zaira', 'serio', 'Só quero saber quem decidiu que a nossa luz era a mais fácil de apagar.', { diaMin: 5 }),
        ],
      },
      {
        texto: 'Não há o que mandar. Responder a carta à mão.',
        efeitos: { 'rel.tal': 2, povo: -4, tensao: -1, almanaque: 'ormuz' },
        resposta: [n('Você escreve que está tentando. Rasga. Escreve que ainda não conseguiu. Manda essa. É a mais difícil das duas, e a única verdadeira.')],
      },
    ],
  },
  {
    id: 'falta_tal_industria', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.tal.industria': 1 } }, lugar: 'gabinete',
    falas: [
      n('Nos estaleiros de Porto Nereu não há mais peça para nada. Para não mandarem ninguém para casa, o mestre dá vassoura aos aprendizes.'),
      n('São noventa aprendizes. Varrem o mesmo chão há oito dias. Está um espelho. De manhã alguém joga areia de propósito.'),
      f('cassandra', 'neutro', 'Sabe qual é o som de um estaleiro sem martelo, querid{o|a}? O de um relógio que parou e ninguém quer ser o primeiro a dizer.', { diaMin: 3 }),
    ],
    escolhas: [
      {
        texto: 'Mandar o que houver de peças no armazém.',
        requer: { min: { 'armazem.industria': 1 } }, motivo: 'Exige 1 de indústria no armazém.',
        efeitos: { 'armazem.industria': -1, 'estoque.tal.industria': 2, 'rel.tal': 8 },
        resposta: [n('O primeiro martelo bate às seis e dez. Os aprendizes aplaudem um martelo. O mestre confisca as vassouras e tranca o armário, com cerimônia.')],
      },
      {
        texto: 'Encomendar de Zênite, pagando a pressa.',
        requer: { min: { tesouro: 60 } }, motivo: 'Faltam florins: custa 60.',
        efeitos: { tesouro: -60, 'estoque.tal.industria': 2, 'rel.tal': 6, 'rel.mer': 3 },
        resposta: [n('As peças chegam com um catálogo e um cartão: “Obrigado pela preferência.” Os aprendizes usam o catálogo para calçar a mesa da merenda.')],
      },
      {
        texto: 'Nada a mandar. Pedir que aguentem mais uma semana.',
        efeitos: { 'rel.tal': -3, 'estoque.tal.industria': 1, povo: -1 },
        resposta: [n('Aguentam. Um dos aprendizes conserta a máquina de fazer peças com pedaço de vassoura. Não devia funcionar. Funciona a semana inteira, por orgulho.')],
      },
    ],
  },

  // ------------------------------------------------------------ Escassez: Boreal
  {
    id: 'falta_bor_comida', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.bor.comida': 1 } }, lugar: 'telefone',
    falas: [
      n('Em Invernal a fila do pão dá a volta no teatro. Às sete da noite o teatro abre as portas do fundo para a fila ver a peça, enquanto anda.'),
      n('Contam que ninguém viu o final. O final é quando o pão acaba, e nessa hora todos saem ao mesmo tempo.'),
      f('anatol', 'triste', 'Fui à fila. Ministro não vai, mas fui. Uma senhora me deu o lugar dela, porque eu parecia pior.', { diaMin: 4 }),
    ],
    escolhas: [
      {
        texto: 'Mandar a comida do armazém hoje mesmo.',
        requer: { min: { 'armazem.comida': 1 } }, motivo: 'Exige 1 de comida no armazém.',
        efeitos: { 'armazem.comida': -1, 'estoque.bor.comida': 2, 'rel.bor': 9, povo: 3, almanaque: 'graos' },
        resposta: [
          n('Naquela noite o pão não acaba antes da peça. O público descobre que ela termina com um casamento e fica muito irritado por não ter sabido antes.'),
        ],
      },
      {
        texto: 'Segurar uma remessa da Meridiana e virar para o norte.',
        efeitos: { 'estoque.mer.comida': -1, 'estoque.bor.comida': 2, 'rel.bor': 7, 'rel.mer': -7, almanaque: 'graos' },
        resposta: [
          f('anatol', 'surpreso', 'Trigo de Zênite. Na embalagem há um sol sorrindo. Minha gente come o pão e guarda o sol.', { diaMin: 4 }),
        ],
      },
      {
        texto: 'Não há comida. Mandar lenha para quem espera na fila.',
        requer: { min: { tesouro: 25 } }, motivo: 'Faltam florins: custa 25.',
        efeitos: { tesouro: -25, 'rel.bor': 4, almanaque: 'graos' },
        resposta: [n('Fogueiras em volta do teatro. Fome continua sendo fome, mas agora a fila conversa. Uma peça nova começa ali, sem palco, com o elenco todo de gorro.')],
      },
      {
        texto: 'Não há o que mandar.',
        efeitos: { 'rel.bor': -4, tensao: 3, povo: -2, almanaque: 'graos' },
        resposta: [f('anatol', 'neutro', 'Entendo. Eu também digo isso todo dia, a muita gente. Não fica mais fácil. Não deveria ficar.', { diaMin: 4 }), n('A linha cai. Amanhã a fila dá duas voltas no teatro.')],
      },
    ],
  },
  {
    id: 'falta_bor_industria', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.bor.industria': 1 } }, lugar: 'telefone',
    falas: [
      n('Sem peça, as caldeiras de Invernal vão parando, uma por bairro. A biblioteca central é a única com lareira. Agora fecha às sete, e às nove já está cheia outra vez.'),
      n('Dormem entre as estantes, por ordem alfabética do sobrenome, porque o bibliotecário só sabe organizar assim.'),
      f('anatol', 'neutro', 'Eu fico na letra V. Durmo ao lado da poesia. Ronca menos que a filosofia.', { diaMin: 4 }),
    ],
    escolhas: [
      {
        texto: 'Mandar peças do armazém para as caldeiras.',
        requer: { min: { 'armazem.industria': 1 } }, motivo: 'Exige 1 de indústria no armazém.',
        efeitos: { 'armazem.industria': -1, 'estoque.bor.industria': 2, 'rel.bor': 8 },
        resposta: [n('As caldeiras voltam. Um terço da cidade continua dormindo na biblioteca. Diz que pegou o hábito de ler antes de dormir, e agora falta saber o final.')],
      },
      {
        texto: 'Mandar o mecânico Juvenal consertar o que der.',
        aposta: {
          chance: 0.65,
          sucesso: {
            efeitos: { 'estoque.bor.industria': 1, 'rel.bor': 7, 'cartas.favor': 1 },
            resposta: [n('Juvenal Amanhã volta em quatro dias com três casacos, um acordeão e uma noiva de sessenta e dois anos. “Consertei nove caldeiras. A décima eu deixei, para ter desculpa.”')],
          },
          falha: {
            efeitos: { 'rel.bor': 3, tesouro: -20 },
            resposta: [n('Juvenal conserta sete caldeiras e quebra a do ministério. Com honestidade, conta a todos. Em Invernal acham graça, o que lá é um movimento de sobrancelha.')],
          },
        },
      },
      {
        texto: 'Não há peça. Mandar cobertores e livros.',
        efeitos: { 'rel.bor': 3, povo: -2 },
        resposta: [n('Vigia esvazia as estantes. Entre os livros vai um manual de instruções da Corrente de Ferro. Em Invernal acham que é romance e esperam a continuação.')],
      },
    ],
  },

  // ------------------------------------------------------------ Escassez: Meridiana
  {
    id: 'falta_mer_energia', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.mer.energia': 1 } }, lugar: 'telefone',
    falas: [
      n('Os fornos de Zênite apagam às três da tarde. Pela primeira vez em quarenta anos dá para ver as estrelas do parque industrial. Ninguém comemora.'),
      n('Dez mil operários ficam na calçada, de marmita na mão, sem saber se o almoço ainda é de hoje.'),
      f('zaira', 'triste', 'Eu não preparei um slogan para isso. Cheguei a abrir o bloco de notas. Está em branco.', { diaMin: 5 }),
    ],
    escolhas: [
      {
        texto: 'Mandar a energia do armazém para os fornos.',
        requer: { min: { 'armazem.energia': 1 } }, motivo: 'Exige 1 de energia no armazém.',
        efeitos: { 'armazem.energia': -1, 'estoque.mer.energia': 2, 'rel.mer': 8 },
        resposta: [n('Os fornos voltam às cinco da manhã. Um turno inteiro fica na calçada mais dez minutos, olhando para cima, antes de a luz apagar as estrelas.')],
      },
      {
        texto: 'Desviar um petroleiro que ia para Talássia.',
        efeitos: { 'estoque.tal.energia': -1, 'estoque.mer.energia': 2, 'rel.mer': 7, 'rel.tal': -7, tensao: 2 },
        resposta: [
          f('zaira', 'feliz', 'Entrega prevista, entrega cumprida! Vou pôr {o senhor|a senhora} no mural de parceiros. É um bom lugar, perto do bebedouro.', { diaMin: 5 }),
          n('Em Porto Nereu o vento continua a soprar a favor. Só não tem quem o ligue na tomada.'),
        ],
      },
      {
        texto: 'Não há energia. Pedir que mantenham o pagamento do pessoal.',
        efeitos: { 'rel.mer': -3, 'rel.liv': 3, povo: 2 },
        resposta: [
          f('zaira', 'neutro', 'Isso não é um pedido comercial. Não sei em que formulário entra. (Pausa.) Vou fazer um.', { diaMin: 5 }),
          n('Pagam metade. É metade a mais do que tinham combinado.'),
        ],
      },
    ],
  },
  {
    id: 'falta_mer_comida', momento: ['manha', 'noite'], prioridade: 70, quando: { diaMin: 3, max: { 'estoque.mer.comida': 1 } }, lugar: 'telefone',
    falas: [
      n('Em Zênite, no fim do almoço, os operários passam a mão no bolso. Dentro, embrulhado no guardanapo da fábrica, metade do pão.'),
      n('O supervisor vê. A regra diz que comida do refeitório não sai. Ele olha para o relógio, para a porta e para o próprio bolso.'),
      f('zaira', 'triste', 'A diretoria me pediu uma medida contra o desvio de pão. Eu sugeri não olhar. É a nossa primeira política de empresa honesta.', { diaMin: 5 }),
    ],
    escolhas: [
      {
        texto: 'Mandar a comida do armazém direto aos refeitórios.',
        requer: { min: { 'armazem.comida': 1 } }, motivo: 'Exige 1 de comida no armazém.',
        efeitos: { 'armazem.comida': -1, 'estoque.mer.comida': 2, 'rel.mer': 8, 'rel.liv': 2, almanaque: 'graos' },
        resposta: [n('O refeitório serve prato inteiro. Por hábito, ainda se vê gente com a mão no bolso. No dia seguinte alguém devolve um guardanapo lavado e passado.')],
      },
      {
        texto: 'Convencer a Boreal a vender um pouco do que falta a ela.',
        aposta: {
          chance: 0.55,
          sucesso: {
            efeitos: { 'estoque.mer.comida': 2, 'estoque.bor.comida': -1, 'rel.mer': 6, 'rel.bor': 2 },
            resposta: [n('A Boreal manda sessenta sacas de cevada e uma receita de sopa. No fim da receita, à mão: “dá para vinte, se ninguém tiver pressa”.')],
          },
          falha: {
            efeitos: { 'rel.bor': -4, 'rel.mer': 1 },
            resposta: [n('A resposta de Invernal cabe numa linha: “Vamos dividir a nossa fome? Já dividimos.” Você lê de pé e depois sentando.')],
          },
        },
      },
      {
        texto: 'Não há comida. Pedir a Zênite que não olhe os bolsos.',
        efeitos: { 'rel.mer': 2, povo: 3, tensao: 1 },
        resposta: [n('A política é publicada no mural, sem nome: “o refeitório confia em você”. É a única folha do mural em que ninguém desenha bigode.')],
      },
    ],
  },
];
