// Quatorze finais. Os textos valem para qualquer caminho; o que depende de escolhas mora nos epílogos.
// `fim_<id>` é ligada pelo motor quando a partida termina, e a tela mostra todos os epílogos válidos, na ordem.
const DERROTAS = ['guerra', 'falencia', 'revolta', 'ocupacao_tal', 'ocupacao_bor', 'ocupacao_mer', 'partilha'].map((id) => `fim_${id}`);
const depois = (quando, texto) => ({ quando: { ...quando, semFlag: [...DERROTAS, ...[].concat(quando.semFlag ?? [])] }, texto });
const bilhete = (texto) => ({ quando: {}, texto: `Bilhete da Íris, preso no espelho da Torre, para quem vier depois: “${texto}”` });

const OCUPACAO_NINA = { quando: {}, texto: 'O farol continua aceso. Todas as noites uma voz de onze anos chama a Torre e, quando atende alguém que não é você, diz que foi engano.' };

export const FINAIS = {
  liga: {
    titulo: 'Estamos acordados', subtitulo: 'A Liga dos Estreitos', tipo: 'vitoria',
    pista: 'Há papéis que só valem quando alguém os lê em voz alta.',
    texto: [
      'Você leu em voz alta, folha por folha, sem enfeite. Na última linha, Cassandra fechou os olhos. Nina passou a leitura inteira pelo rádio, e cinco países pararam de remendar rede para ouvir.',
      'Às onze e cinquenta apareceu a primeira luz na boca do canal. Depois outra. Barcos de pesca, barcos de sal, um barco de maçãs, um bote a remo com um duque em pé. Ninguém trazia canhão. Todos traziam lanterna.',
      '“Torre, aqui é o farol. Eu ia contar, mas são muitos. Vieram ficar em volta da Torre. A dona Íris está na janela. Ela está acenando. Eu nem sabia que ela acenava. Câmbio.”',
      'Nenhuma frota atira numa torre cercada por gente que trouxe lanterna. À meia-noite o tratado morreu, e não aconteceu nada. Foi o nada mais bonito de que se tem notícia. De manhã, o Farol saiu com uma palavra só na primeira página: “Amanheceu.”',
    ],
    epilogos: [
      { quando: { flag: 'mirta_ok_3', semFlag: 'mirta_traida' }, texto: 'As lanternas eram novas, todas iguais. Tinham passado por você dias antes, num barco que você não abriu.' },
      { quando: { flag: 'lia_pronta' }, texto: 'Enquanto você lia a página três, o jornal já estava na rua, com os três selos em tamanho natural. Lia entregou pessoalmente o exemplar das embaixadas. Tocou a campainha e esperou.' },
      { quando: { flag: 'coral_barcos' }, texto: '“Umas centenas”, tinha dito Caio Baixamar, quando você perguntou quantos barcos havia. Ele vinha no primeiro. Contou depois que entendeu a pergunta no meio da noite e saiu acordando os vizinhos.' },
    ],
  },
  neutralidade: {
    titulo: 'Mais cinquenta anos', subtitulo: 'O tratado renovado', tipo: 'vitoria',
    pista: 'O papel velho ainda serve, se ninguém tiver vergonha de assiná-lo de novo.',
    texto: [
      'Assinaram com a caneta da Torre. Nenhuma das três potências tinha trazido uma. Cassandra assinou devagar, Anatol assinou depressa, Zaira leu as duas páginas antes, por hábito.',
      'Às onze e cinquenta, com metade das assinaturas no papel, um barco sem luzes parou no meio da baía, de proa para a Torre. Ficou à deriva, como quem espera uma ordem. Depois deu meia-volta. Íris anotou no livro: “Sem ocorrências.”',
      'De manhã, as frotas foram embora em fila. Pagaram pedágio. Um almirante perguntou o nome do café, para não pedir de novo.',
      'Cinquenta anos é o tempo de uma menina de onze ensinar o rádio à neta. Não resolve o mundo. O mundo, aliás, perguntou no dia seguinte a que horas a Corrente abria.',
    ],
    epilogos: [],
  },
  porto_livre: {
    titulo: 'Ninguém manda aqui', subtitulo: 'Porto sem bandeira', tipo: 'vitoria',
    pista: 'Quem não tem bandeira também não tem nenhuma para impor.',
    texto: [
      'À meia-noite baixaram as bandeiras, inclusive a nossa. Otávio guardou a dele dobrada no bolso do paletó. Ficou com um volume estranho até o fim da noite.',
      'Às onze e cinquenta, um barco sem luzes tinha entrado na baía e se visto cercado por trinta outros, também sem luzes. Os de Mirta fazem isso há mais tempo. Conversaram um pouco. O visitante preferiu voltar.',
      'Hoje entra quem quer. Aceitam-se três moedas e nenhuma nota fiscal. A Corrente fica no fundo, criando ostra, e as crianças de Véspera já sabem dizer “isto não estava aqui ontem” em cinco línguas.',
      'Mirta foi eleita capitã do porto por aclamação, contra o voto dela. Passou a semana assinando papéis. Nunca ninguém a viu tão infeliz. Não pediu demissão.',
    ],
    epilogos: [
      { quando: { flag: 'mirta_fica' }, texto: 'Você tinha pedido a Mirta que ficasse por perto na última noite. Ela ficou. Está ficando até hoje, e reclama disso todos os dias.' },
    ],
  },
  mar_fechado: {
    titulo: 'O mar fechado', subtitulo: 'A chave de Elias', tipo: 'amargo',
    pista: 'Existe uma chave que não abre nada.',
    texto: [
      'A cidade subiu a colina às onze, com cobertores, gaiolas e o relógio da praça. Íris foi a última a sair da Torre. Desligou o fogão, trancou a porta e levou a chave, por costume.',
      'Você girou a outra. As margens desceram devagar, quase com educação. A Torre se inclinou para olhar e foi junto. Quando a poeira baixou, havia três mares e nenhuma porta.',
      'As frotas ficaram três dias diante da pedra. Não há ultimato para pedra. Depois foram embora, cada uma pelo seu lado, dando a volta mais longa do mundo.',
      'Véspera agora tem uma praia onde nunca teve. O pão custa o dobro, em toda parte. Ninguém morreu naquela noite. Íris montou a mesa dela na colina e, toda manhã, tira o telefone do gancho para conferir. Tem sinal. Ninguém liga.',
    ],
    epilogos: [
      { quando: {}, texto: 'O farol continuou aceso. Nina explica, para quem pergunta: navio não vem mais, mas gente ainda olha. Câmbio.' },
      { quando: { flag: 'coral_abrigo' }, texto: 'O canal nunca foi fundo o bastante para afogar um país. O mar, sim. Os quatrocentos do Atol de Coral moram agora na colina, no ponto mais alto. Caio levou uma semana para dormir longe da janela.' },
    ],
  },
  protetorado_tal: {
    titulo: 'Águas calmas', subtitulo: 'Protetorado de Talássia', tipo: 'amargo',
    pista: 'Amizade demais com quem tem marinha demais.',
    texto: [
      'O barco que vinha às onze e cinquenta recebeu ordem de voltar. Não se derruba uma torre que acabou de ser sua.',
      'Trouxeram mastro próprio, para não furar o nosso. Trouxeram também os relógios deles, e a terça voltou a ser só terça-feira. Os sinos resistiram uma semana.',
      'Nunca houve tanta ordem no canal. Os navios passam em fila, por tamanho. À noite há ronda, e os rondantes são corteses. Dão boa-noite pelo nome. Pelo nome completo.',
      'Mandaram um barômetro novo para o gabinete. Marca sempre “Bom tempo”. Você bate no vidro com o dedo, todo dia, e o ponteiro não se mexe.',
    ],
    epilogos: [
      { quando: { flag: 'barometro_do_pai' }, texto: 'O barômetro velho está na sua gaveta. Cassandra pergunta por ele sem dizer a palavra. Você responde “funcionando”, e ela agradece pelo tempo.' },
    ],
  },
  protetorado_bor: {
    titulo: 'Inverno com hora marcada', subtitulo: 'Protetorado da União Boreal', tipo: 'amargo',
    pista: 'Há quem ofereça cobertor e fique segurando a outra ponta.',
    texto: [
      'O barco que vinha às onze e cinquenta recebeu ordem de voltar. Não se derruba uma torre que acabou de ser sua.',
      'Chegaram de madrugada, com carvão, enfermeiras e formulários. A escola ganhou aquecimento. A biblioteca ganhou estantes novas e perdeu alguns livros, por falta de espaço, disseram.',
      'Quem precisa de lenha recebe lenha. Quem reclama também recebe, um pouco depois dos outros. Aprendemos a reclamar no verão.',
      'Anatol liga toda noite, na hora da sopa. No fim, dá boa-noite a você e, por educação, ao homem que escuta.',
    ],
    epilogos: [
      { quando: { flag: 'empate' }, texto: 'Recomeçaram a partida. Anatol joga cada vez mais devagar. No tabuleiro dele, a torre preta está sempre protegida, embora ele jogue com as brancas.' },
    ],
  },
  protetorado_mer: {
    titulo: 'Uma amizade com cronograma', subtitulo: 'Arrendamento por noventa e nove anos', tipo: 'amargo',
    pista: 'Tudo tem preço. Alguns preços têm noventa e nove anos.',
    texto: [
      'O barco que vinha às onze e cinquenta recebeu ordem de voltar. Não se derruba uma torre que acabou de ser alugada.',
      'Trocaram o letreiro antes do café. O canal rende o triplo. Há um elevador, um refeitório com nove tipos de garfo e um guichê para sugestões, que cobra por sugestão.',
      'Ninguém foi maltratado. Baltazar ganhou um uniforme com o nome dele bordado. No verso, um número. Ele usa do avesso.',
      'São noventa e nove anos. Íris marcou a data num calendário, comprado com o próprio dinheiro. Riscou o primeiro dia e guardou o lápis na gaveta, bem apontado.',
    ],
    epilogos: [
      { quando: { flag: 'contrato_rasgado' }, texto: 'Zaira nunca explicou por que o contrato novo só tem onze páginas. Na sala dela, dentro de uma moldura, há um pedaço de papel de algodão rasgado em três.' },
    ],
  },
  partilha: {
    titulo: 'Três faixas', subtitulo: 'O Crepúsculo aconteceu como estava escrito', tipo: 'derrota',
    pista: 'Quando ninguém convence ninguém, vale o que já estava combinado.',
    texto: [
      'O mapa já chegou dobrado. Três faixas, três cores, vincos perfeitos. Alguém o carregava no bolso havia semanas.',
      'Às onze e meia, Otávio Domingos tinha contado um segredo a Baltazar Serão. Baltazar é péssimo em segredos. Atravessou a praça gritando, subiu a escada e desceu com Íris no colo, enquanto ela citava o artigo que proíbe correr na Torre. Às onze e cinquenta, a Torre caiu.',
      'Agora são dois carimbos para ir da padaria ao cais. A mesma rua tem três nomes. Os sinos tocam em três horas diferentes, e nenhuma é a nossa. A Isenta atravessa as três faixas todos os dias, sem documento.',
      'Toda noite, na hora em que a Torre existia, uma voz de criança chama no rádio: “Torre, aqui é o farol.” E toda noite alguém, em alguma das três faixas, responde: “Câmbio.”',
    ],
    epilogos: [
      { quando: { flag: 'embarcou' }, texto: 'A embaixada das figueiras tem um telefone. Tocou uma única vez, às onze e cinquenta e um. Você atendeu. Do outro lado, só o mar.' },
      { quando: { flag: 'relogio_atrasado', semFlag: 'embarcou' }, texto: 'O sinal para derrubar a Torre seguia o relógio da própria Torre, que andava sete minutos atrasado. Foi o tempo da escada.' },
      { quando: { flag: 'mirta_cumprida' }, texto: 'A culpa foi para os Sem-Bandeira, como estava escrito. Mirta mandou às três capitais um cartão agradecendo a lembrança. Assinou, pela primeira vez na vida: “Ninguém”.' },
      { quando: { flag: 'elias_encontrado' }, texto: 'Um navio de chaminé torta leva gente de uma faixa à outra, de madrugada, sem cobrar. Dizem que servem sopa. Dizem que está salgada.' },
      { quando: { flag: 'coral_abrigo', semFlag: 'embarcou' }, texto: 'O Atol de Coral escreveu para saber em qual das três faixas ficava o lugar prometido. Íris guardou a carta. Está procurando uma resposta que caiba num envelope.' },
      { quando: { flag: 'carta_escrita' }, texto: 'A sua carta foi achada no entulho por um pedreiro. Ele não era o destinatário, mas leu. Mandou dizer que a mola da cadeira também sobreviveu.' },
      bilhete('Guarde favores e segredos para a última noite. Ninguém convence nove cadeiras às onze horas com o bolso vazio.'),
    ],
  },
  guerra: {
    titulo: 'Câmbio, desligo', subtitulo: 'A guerra dos três mares', tipo: 'derrota',
    pista: 'O ponteiro da direita, quando chega ao fim.',
    texto: [
      'Ninguém sabe quem atirou primeiro. Há três certezas, uma em cada capital.',
      'Do gabinete dava para ver tudo, e durante um minuto pareceu bonito: luzes no mar inteiro, como uma festa. Depois chegou o som.',
      'Baltazar tirou a turma do cais em silêncio, por gestos. Quem estava lá diz que essa foi a parte mais assustadora. Íris fechou o livro do dia, escreveu a hora e procurou o carimbo certo. Não havia.',
      'A última mensagem do farol veio às onze e nove. “Torre, tem muito barulho. Meu avô disse que dá azar dizer isto, mas acho que agora pode. Câmbio, desligo.”',
    ],
    epilogos: [
      { quando: { flag: 'farol_avo' }, texto: 'Nina está bem. Desligou o rádio e foi para a casa da avó, em cima da padaria, como você tinha pedido. Levou o caderno dos apelidos e um pão inteiro.' },
      { quando: { flag: 'farol_aceso', semFlag: 'farol_avo' }, texto: 'O farol não apagou. Nem naquela noite nem nas seguintes. Os três lados se queixaram dele, e os três se orientaram por ele.' },
      { quando: { semFlag: ['farol_avo', 'farol_aceso'] }, texto: 'De manhã, a luz do farol ainda girava. Uma bicicleta desceu a estrada, com um rádio amarrado na garupa e uma menina muito zangada pedalando.' },
      { quando: { flag: 'anatol_silencio' }, texto: 'O telefone do gabinete tocou uma vez. Ninguém falou. Você também não. Ficaram oito minutos na linha.' },
      bilhete('O telefone também serve para acalmar. Eu devia ter tirado do gancho mais cedo e posto na sua mão.'),
    ],
  },
  falencia: {
    titulo: 'Vendida, com mobília', subtitulo: 'A Torre em leilão', tipo: 'derrota',
    pista: 'O cofre também afunda.',
    texto: [
      'O leilão foi marcado para terça. Os estrangeiros apareceram na terça-feira, à tarde. Em Véspera, terça é às nove da manhã. A única que tinha lido as instruções era a Meridiana.',
      'Venderam primeiro a Corrente, por peso. Depois a Torre, por metro. O café saiu de graça, com um pedido formal para que o levassem.',
      'No inventário, Íris Quaresma aparece entre a chaleira e o arquivo de aço. Ela leu a lista, corrigiu a grafia do próprio nome e devolveu para assinatura.',
      'Você entregou o crachá provisório no guichê. Pediram um recibo. Você também pediu. Ficaram os dois ali, esperando.',
    ],
    epilogos: [
      { quando: { flag: 'contrato_assinado' }, texto: 'A página onze do contrato foi usada como marcador de livro durante o leilão. Ninguém precisou dela. Comprar saiu mais barato do que ter preferência.' },
      { quando: { flag: 'baltazar_pago' }, texto: 'A turma da estiva fez uma vaquinha para arrematar a sua cadeira. Está no sindicato. Avisam a todo mundo sobre a mola.' },
      bilhete('Quando o capitão escreve um valor baixo demais, compre a carga e venda à noite. Foi assim que atravessamos o ano da seca.'),
    ],
  },
  revolta: {
    titulo: 'Bateram antes de entrar', subtitulo: 'A cidade sobe a escada', tipo: 'derrota',
    pista: 'A escada da Torre também serve para subir.',
    texto: [
      'Subiram a escada às sete da noite. Bateram antes de entrar. Baltazar vinha na frente, com o chapéu na mão, chorando sem fazer barulho nenhum.',
      '“A gente não veio quebrar nada, chefia. É que lá embaixo tem criança jantando café.” Alguém pôs a mão na alavanca e ergueu a Corrente. Alguém desligou o telefone.',
      'Durante onze dias, Véspera foi só dos vesperinos. Houve sopa na praça, houve baile, houve uma assembleia que durou da terça até a sexta, ou seja, três horas.',
      'No décimo segundo dia, as três potências vieram ajudar. Trouxeram farinha, soldados e um mapa dobrado em três.',
    ],
    epilogos: [
      { quando: { flag: 'baltazar_devendo' }, texto: 'Na parede do sindicato há uma conta a giz: “falta metade”. Ninguém apagou. Quarenta florins, para quem perguntar.' },
      { quando: { flag: 'greve_guarda' }, texto: 'O guarda que você tinha mandado contra a greve abriu a porta para eles. É primo de um, cunhado de outro. Aqui todo mundo é.' },
      { quando: { flag: 'iris_passeio' }, texto: 'Íris arrumou a sua mala. Pôs dentro um horário de navios, com a terça sublinhada, e nenhum comentário.' },
      bilhete('Eles perdoam conta atrasada e perdoam medo. À noite, desça à rua. Gente que é ouvida quase nunca sobe a escada.'),
    ],
  },
  ocupacao_tal: {
    titulo: 'Boas maneiras', subtitulo: 'Talássia desembarca', tipo: 'derrota',
    pista: 'Quando ela para de comentar o tempo, já é tarde.',
    texto: [
      'O almirante pediu desculpas pela hora e limpou os pés antes de entrar. Trouxe flores para a Íris. Trouxe também quatro mil homens, que limparam os pés um por um.',
      'Não houve tiro. Houve formulário. “Declaro receber de livre vontade.” Três vias, assinar onde está a cruzinha.',
      'Cassandra não veio. Mandou um guarda-chuva e um bilhete: “Avisei que ia chover. Devia ter avisado melhor.”',
    ],
    epilogos: [
      { quando: { flag: 'barometro_gabinete' }, texto: 'Encontraram o barômetro na parede, exatamente onde ela tinha sugerido. O almirante o cumprimentou, como se fosse um colega.' },
      { quando: { flag: 'regulamento_lido' }, texto: 'Um cabo de fones no pescoço pediu para conhecer a Íris. Queria saber como terminava o regulamento do porto. Ela emprestou o volume dois.' },
      OCUPACAO_NINA,
      bilhete('Nenhuma das três pode ficar esquecida. Um telefonema gentil por noite custa menos do que quatro mil pares de botas.'),
    ],
  },
  ocupacao_bor: {
    titulo: 'O norte chegou', subtitulo: 'A União Boreal desembarca', tipo: 'derrota',
    pista: 'Fome no norte vira neve no sul.',
    texto: [
      'Nevou em Véspera pela primeira vez em sessenta anos. Dizem que foi coincidência. Os navios vieram atrás da neve, sem apitar.',
      'Anatol foi o primeiro a desembarcar. Trazia a sopa. Tinha esfriado na viagem, e ele a carregava mesmo assim, com as duas mãos.',
      'Requisitaram a padaria antes da Torre. Os soldados comeram em pé, depressa, guardando a metade no casaco. Perpétua, a padeira, viu a metade no casaco e assou outra fornada.',
    ],
    epilogos: [
      { quando: { flag: 'embargo_aceito' }, texto: 'O oficial mais novo sabia de cor a data do embargo. Recitou-a sem raiva, como quem diz o próprio aniversário.' },
      { quando: { flag: 'emil_no_jornal' }, texto: 'Num refeitório de lona, alguém pregou um recorte do Farol, dobrado e desdobrado muitas vezes: “Emil Orvalho, cozinheiro”. Sem “io” no fim.' },
      OCUPACAO_NINA,
      bilhete('Olhe o mapa toda noite. Barriga vazia do outro lado do mar acaba batendo na nossa porta.'),
    ],
  },
  ocupacao_mer: {
    titulo: 'Página onze', subtitulo: 'A Meridiana toma posse', tipo: 'derrota',
    pista: 'Quem compra as suas contas compra a sua mesa.',
    texto: [
      'A frota ficou no porto deles. Quem veio foi um contador, de trem até a fronteira e de táxi até a praça. Guardou o recibo do táxi.',
      'Tinham comprado a dívida, o cais, a rua do cais e as pombas. Tudo com documento. Levou uma tarde. Os soldados só chegaram na segunda-feira, para o inventário.',
      'Zaira subiu a escada no fim do dia e ficou olhando o mar. “Que vista”, disse. Dessa vez não perguntou quanto valia. Já sabia.',
    ],
    epilogos: [
      { quando: { flag: 'contrato_assinado' }, texto: 'Emoldurada no gabinete, a sua assinatura. A legenda diz: “O começo de uma amizade.”' },
      { quando: { flag: 'placa_na_entrada' }, texto: 'A placa de latão já estava na porta. “Uma amizade Meridiana.” Só precisaram polir.' },
      { quando: { flag: 'contrato_lido' }, texto: 'A cláusula da página onze estava riscada, como você exigiu naquele dia. Usaram a doze.' },
      OCUPACAO_NINA,
      bilhete('Eles se ofendem por escrito e com antecedência. Quando a relação cair, telefone antes do carteiro.'),
    ],
  },
};

const SEM_NAVIO = 'fim_mar_fechado';
const PROTEGIDO = ['fim_protetorado_tal', 'fim_protetorado_bor', 'fim_protetorado_mer'];

// Só aparecem quando Véspera chega inteira à manhã seguinte.
export const EPILOGOS_GERAIS = [
  // Elias
  depois({ flag: 'elias_volta' }, 'Elias desembarcou naquela noite, de camisa nova e sem os óculos. Estavam na testa. Íris disse “está atrasado” e pôs mais um prato na mesa.'),
  depois({ flag: 'elias_encontrado', semFlag: 'elias_volta' }, 'Elias aparece aos domingos, para jantar. Traz as palavras cruzadas da semana e leva a panela lavada. Diz que não quer a cadeira de volta. Diz isso toda semana, sem ninguém perguntar.'),
  depois({ flag: 'elias_sinal', semFlag: 'elias_encontrado' }, 'Uma noite, muito longe, uma luz de cozinha piscou três vezes na direção do farol. Nina respondeu. Íris fez uma panela a mais e deixou a tampa por perto.'),
  depois({ semFlag: ['elias_encontrado', 'elias_sinal'] }, 'As palavras cruzadas continuam chegando ao Farol, sem remetente. Na semana passada, a sete vertical dizia: “O que se pede a quem ficou”. Seis letras. Íris preencheu à caneta: “perdão”.'),

  // Otávio
  depois({ flag: 'otavio_exposto' }, 'Otávio Domingos perdeu o cargo e abriu uma casa de bolos do outro lado da praça. O de laranja é excelente. O jornal usou a foto antiga.'),
  depois({ flag: 'otavio_perdoado' }, 'A ata da Conferência registra que Otávio Domingos votou em voz alta. O escrivão pediu que ele repetisse. Ele repetiu. Depois pediu uma cópia.'),
  depois({ flag: 'otavio_calado' }, 'Otávio foi reeleito. Cumprimenta você de longe, com muito respeito. A página cinco está na gaveta, e a gaveta, desta vez, está emperrada de verdade.'),
  depois({ semFlag: 'elias_encontrado' }, 'Das cinco folhas do Protocolo, uma nunca apareceu: a das assinaturas. Naquele ano, pela primeira vez, Otávio Domingos não mandou cartões de Natal.'),

  // Íris e o prego na parede
  depois({ flag: 'iris_passeio', semFlag: SEM_NAVIO }, 'Íris embarcou na terça, ou seja, às nove. Voltou na sexta, ou seja, ao meio-dia. Declarou que o mar, visto de dentro, é “adequado”. Já comprou outra passagem.'),
  depois({ semFlag: ['iris_passeio', SEM_NAVIO] }, 'O prego no fim da fila ganhou um retrato. Você saiu com cara de quem espera troco. Íris endireita o quadro todos os dias, mesmo quando ele está reto.'),

  // Nina
  depois({ semFlag: [SEM_NAVIO, 'fim_liga'] }, 'Nina fez doze anos. Pediu uma antena maior e um bolo menor. Ganhou os dois. No caderno dela, na página das pessoas, há um nome só, sem apelido: {nome}.'),

  // Quem veio jantar no dia 20
  depois({ flag: 'torre_devolvida', semFlag: 'fim_protetorado_bor' }, 'A partida terminou empatada, e os dois recomeçaram no mesmo dia. Anatol agora joga com três: você, ele e uma voz que se diz “um amigo da Torre” e sempre pede mais sal.'),
  depois({ flag: 'empate', semFlag: ['torre_devolvida', 'fim_protetorado_bor'] }, 'Anatol ainda liga na hora da sopa. Começaram outra partida. Ele diz que está perdendo e que nunca dormiu tão bem.'),
  depois({ flag: 'emil_no_jornal', semFlag: 'empate' }, 'Em Invernal, uma cantina de porto mudou de nome. A placa diz “Emil”. Alguém tentou acrescentar “io”, e alguém raspou.'),
  depois({ flag: 'cassandra_hesita', semFlag: PROTEGIDO }, 'Cassandra foi chamada a Porto Nereu para explicar uma tosse. Explicou por duas horas. Voltou promovida, porque ninguém entendeu, e trouxe pastilhas.'),
  depois({ flag: 'barometro_do_pai', semFlag: PROTEGIDO }, 'O barômetro continua na parede. Uma vez por ano, Cassandra sobe sem avisar, olha o ponteiro e não comenta o tempo.'),
  depois({ flag: 'zaira_palavra', semFlag: PROTEGIDO }, 'Num arquivo de Zênite há uma pasta com o seu nome, a única vazia. Na etiqueta, a letra de Zaira: “Combinado de boca. Não cobrar.”'),

  // A cidade
  depois({ flag: 'greve_guarda' }, 'Baltazar voltou ao trabalho e nunca tocou no assunto. Fala baixo com você. Foi assim que a cidade inteira soube que ele ficou magoado.'),
  depois({ flag: 'vigilia', semFlag: 'fim_liga' }, 'As lanternas da vigília ficaram no cais. Baltazar jurou guardar segredo sobre quem as acende toda noite. É ele. Ele contou.'),
  depois({ flag: 'coral_abrigo', semFlag: SEM_NAVIO }, 'Na primavera chegaram quatrocentas pessoas e um sino. O sino era mesmo pesado. Agora Véspera tem cinco sinos, e o quinto toca quando a maré vira.'),
  depois({ flag: 'refugiados_acolhidos' }, 'As famílias que você deixou descer abriram uma lavanderia na rua do cais. No letreiro pintaram um navio pequeno, com a popa sem nome. O nome elas contam a quem pergunta.'),
  depois({ flag: 'desertor_asilo', semFlag: 'refugiados_acolhidos' }, 'O marinheiro que pediu asilo trabalha na padaria. Amassa pão às quatro da manhã e diz que é a primeira ordem que cumpre com gosto.'),
  depois({ flag: 'mirta_traida', semFlag: 'fim_porto_livre' }, 'A lâmpada do gabinete nunca mais apareceu acesa sozinha. Às vezes, de madrugada, você se levanta para conferir.'),

  // O relógio, a chave e a carta
  depois({ flag: 'plantao_dois' }, 'Na escala de plantão há sempre dois nomes, desde aquela noite. O regulamento continua não prevendo. Também continua não proibindo.'),
  depois({ flag: 'chave_no_mar' }, 'De vez em quando um pescador traz uma chave na rede e pergunta de quem é. Você olha, diz que não conhece e devolve ao mar. Já foram quatro. Nenhuma era aquela.'),
  depois({ flag: 'entrevista_verdade', semFlag: 'fim_liga' }, 'Lia emoldurou a frase dos botes: quarenta e oito toques, com aspas. Embaixo, a lápis, acrescentou: “Ainda queremos.”'),
  depois({ flag: 'relogio_atrasado', semFlag: ['fim_mar_fechado', 'fim_porto_livre', 'fim_liga'] }, 'Pelo relógio do mundo, assinaram à meia-noite e três: tarde demais. Pelo relógio da Torre, eram onze e cinquenta e seis. O documento cita o relógio da Torre. Íris cuidou disso.'),
  depois({ flag: 'carta_escrita' }, 'A sua carta continua na gaveta destrancada, para quem vier depois. Começa pela mola da cadeira. Termina assim: “Pergunte o nome antes do documento.”'),
];
