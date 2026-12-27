// Quem fala é a Íris. Uma ideia por passo, até 150 caracteres, no dia em que a coisa destrava.
const navios = (n) => ({ dia: 1, min: { 'estat.navios': n } });

export const TUTORIAL = [
  // Dia 1: ficha, bandeira, registro, rota, carga, valor, liberar, barrar
  { id: 'ordens', gatilho: 'manha', quando: { dia: 1 }, alvo: 'regras', texto: 'As Ordens do dia dizem o que vale hoje. Leia antes do café. Principalmente antes do café.' },
  { id: 'ficha', gatilho: 'navio_chegou', quando: { dia: 1 }, alvo: 'ficha', texto: 'Esta é a ficha do navio. Tudo o que você precisa saber está nela. Nem tudo é verdade.' },
  { id: 'bandeira', gatilho: 'navio_chegou', quando: { dia: 1 }, alvo: 'bandeira', texto: 'A bandeira é o país que ele diz ser.' },
  { id: 'registro', gatilho: 'navio_chegou', quando: { dia: 1 }, alvo: 'registro', texto: 'O registro começa com três letras: TAL, BOR, MER ou LIV. Elas têm de combinar com a bandeira.' },
  { id: 'liberar', gatilho: 'navio_chegou', quando: { dia: 1 }, alvo: 'liberar', texto: 'Combinou? Libere. A Corrente desce, o navio paga o pedágio e segue.' },
  { id: 'tesouro', gatilho: 'apos_decisao', quando: navios(1), alvo: 'tesouro', texto: 'O pedágio caiu no Tesouro. Toda noite a Torre paga as contas dela com isso.' },
  { id: 'rota', gatilho: 'navio_chegou', quando: navios(1), alvo: 'rota', texto: 'De onde vem, para onde vai. A carga abastece o destino. Assim o mundo come, acende a luz e fabrica.' },
  { id: 'carga', gatilho: 'navio_chegou', quando: navios(1), alvo: 'carga', texto: 'O que ele leva e quanto. Comida, energia ou indústria: sempre falta uma delas a alguém.' },
  { id: 'barrar', gatilho: 'navio_chegou', quando: navios(1), alvo: 'barrar', texto: 'Bandeira e registro brigaram? Barre. Só não barre navio honesto: ofende um país inteiro.' },
  { id: 'relacoes', gatilho: 'apos_decisao', quando: navios(2), alvo: 'relacoes', texto: 'Aqui, o humor das três potências. Se uma delas chegar a zero, vem conversar com soldados.' },
  { id: 'valor', gatilho: 'navio_chegou', quando: navios(2), alvo: 'valor', texto: 'O pedágio é uma fatia deste valor. Quem escreve o valor é o capitão. Guarde essa informação.' },
  { id: 'tensao', gatilho: 'apos_decisao', quando: navios(3), alvo: 'tensao', texto: 'Tensão. Em cem, é guerra. Ela sobe um pouco toda noite, sozinha, como poeira.' },
  { id: 'povo', gatilho: 'apos_decisao', quando: navios(4), alvo: 'povo', texto: 'Povo. São os nossos. Se chegar a zero, eles sobem a escada, e com razão.' },

  // Dia 2: calado, horas, inspecionar, acusar, obras
  { id: 'calado', gatilho: 'navio_chegou', quando: { diaMin: 2 }, alvo: 'calado', texto: 'Campo novo: calado. Cada unidade de carga afunda o casco uma marca. Se há marca sobrando, há carga escondida.' },
  { id: 'horas', gatilho: 'navio_chegou', quando: { diaMin: 2 }, alvo: 'horas', texto: 'As horas do dia. Cada navio resolvido gasta uma. Não há pressa: o relógio espera você decidir.' },
  { id: 'inspecionar', gatilho: 'navio_chegou', quando: { diaMin: 2 }, alvo: 'inspecionar', texto: 'Na dúvida, inspecione. Custa mais uma hora e mostra tudo. Capitão honesto não gosta.' },
  { id: 'acusar', gatilho: 'navio_chegou', quando: { diaMin: 2, min: { 'estat.navios': 6 } }, alvo: 'registro', texto: 'Já sabe onde está a mentira? Toque no campo suspeito e acuse. Se acertar, é de graça. Se errar, ofende.' },
  { id: 'revelado', gatilho: 'revelado', quando: { diaMin: 2 }, alvo: 'ficha', texto: 'Descobriu. Agora escolha: deixar passar, multar, apreender ou barrar. Cada uma ofende alguém diferente.' },
  { id: 'obras', gatilho: 'noite', quando: { diaMin: 2 }, alvo: 'obras', texto: 'À noite o gabinete é seu. Aqui ficam as obras: uma por noite, e duram até o fim.' },
  { id: 'obras_painel', gatilho: 'obras', quando: { diaMin: 2 }, alvo: 'obras', texto: 'Holofotes dão mais uma hora por dia. O refeitório dá paz de espírito. Comece pelo que lhe faltou hoje.' },
  { id: 'dormir', gatilho: 'noite', quando: { diaMin: 2 }, alvo: 'dormir', texto: 'Quando terminar, apague a luz. O mundo piora um pouco e a gente recomeça de manhã.' },

  // Dia 3: carga impossível, mapa e tarifas
  { id: 'triangulo', gatilho: 'navio_chegou', quando: { diaMin: 3 }, alvo: 'carga', texto: 'Talássia só vende comida. Boreal, energia. Meridiana, máquinas. Se a origem não produz a carga, é mentira.' },
  { id: 'mapa', gatilho: 'noite', quando: { diaMin: 3 }, alvo: 'mapa', texto: 'O mapa mostra quem está abastecido e quem está sem. Quem fica sem perde a paciência conosco.' },
  { id: 'tarifas', gatilho: 'mapa', quando: { diaMin: 3 }, alvo: 'mapa', texto: 'Aqui você muda o pedágio de cada país. Barato agrada. Caro enche o cofre e azeda a conversa.' },

  // Dia 4: valor baixo, comprar, chamar da fila, armazém
  { id: 'valor_baixo', gatilho: 'navio_chegou', quando: { diaMin: 4 }, alvo: 'valor', texto: 'Compare o valor com o preço de mercado. Baixo demais? O capitão está fugindo do pedágio.' },
  { id: 'comprar', gatilho: 'navio_chegou', quando: { diaMin: 4 }, alvo: 'comprar', texto: 'Nossa lei mais bonita: você pode comprar a carga pelo valor declarado. Mentiu para menos? Azar o dele.' },
  { id: 'fila', gatilho: 'navio_chegou', quando: { diaMin: 4 }, alvo: 'fila', texto: 'Agora você pode chamar outro da fila antes deste. Quem ainda esperar ao pôr do sol se ofende.' },
  { id: 'armazem', gatilho: 'noite', quando: { diaMin: 4 }, alvo: 'armazem', texto: 'O que você compra dorme no armazém. Dali se vende, se doa ou se põe na mesa da cidade.' },
  { id: 'armazem_painel', gatilho: 'armazem', quando: { diaMin: 4 }, alvo: 'armazem', texto: 'Doar a quem está em falta rende mais amizade que qualquer discurso. E ocupa menos tempo.' },

  // Dia 5: navios de guerra, telefone
  { id: 'guerra', gatilho: 'navio_chegou', quando: { diaMin: 5 }, alvo: 'regras', texto: 'Hoje passam navios de guerra. Um por dia de cada potência é direito. O segundo é provocação: barre.' },
  { id: 'telefone', gatilho: 'noite', quando: { diaMin: 5 }, alvo: 'telefone', texto: 'O telefone está ligado. Você tem duas ações por noite, e cada chamada gasta uma.' },
  { id: 'telefone_painel', gatilho: 'telefone', quando: { diaMin: 5 }, alvo: 'telefone', texto: 'Dá para agradar, acalmar, pedir emprestado ou prometer. Promessa eles anotam.' },

  // Dia 6: transponder, a rua
  { id: 'transponder', gatilho: 'navio_chegou', quando: { diaMin: 6 }, alvo: 'transponder', texto: 'O transponder diz onde o navio está. Se está desligado, alguém não quer que você saiba de onde ele veio.' },
  { id: 'rua', gatilho: 'noite', quando: { diaMin: 6 }, alvo: 'rua', texto: 'A rua abriu. É lá que se cuida do Povo e se ouve o que ele ouviu no cais.' },
  { id: 'rua_painel', gatilho: 'rua', quando: { diaMin: 6 }, alvo: 'rua', texto: 'Festa custa dinheiro e devolve ânimo. Sussurro custa menos e aponta mentirosos de amanhã.' },

  // Dia 7: Conselho
  { id: 'delegados', gatilho: 'conselho', quando: { diaMin: 7 }, alvo: 'delegados', texto: 'Nove delegados, cada um entre o não firme e o sim firme. Escolha o seu lado e empurre os outros.' },
  { id: 'cartas', gatilho: 'conselho', quando: { diaMin: 7 }, alvo: 'cartas', texto: 'Toque numa carta e depois num delegado. Cada um tem a carta de que gosta mais, e nela cede mais.' },
  { id: 'placar', gatilho: 'conselho', quando: { diaMin: 7 }, alvo: 'placar', texto: 'O placar diz como votariam agora. Não gaste jogada com quem já está do seu lado.' },

  // Dia 8 e dia 10
  { id: 'tripulacao', gatilho: 'navio_chegou', quando: { diaMin: 8 }, alvo: 'tripulacao', texto: 'Campo novo: tripulação. Cargueiro anda com vinte e poucos. Gente demais a bordo não veio pelo mar.' },
  { id: 'passe', gatilho: 'navio_chegou', quando: { diaMin: 10 }, alvo: 'ficha', texto: 'Começaram os passes diplomáticos. Abrir um navio com passe ofende a potência. Às vezes vale a ofensa.' },
];
