// As ligações da noite. `sim`: a conversa rende tudo. `nao`: você já ligou com o mesmo assunto há pouco, ou a resposta é outra.

export const TELEFONE = {
  tal: {
    atende: {
      frio: [
        'Embaixada de Talássia. Ah. É {o senhor|a senhora}. Um momento, vou me sentar para isto.',
        'Que surpresa. Não disse boa. Disse surpresa.',
        'Estou de saída, querid{o|a}. Não, não há festa. Estou de saída desta conversa.',
        'O barômetro caiu quando o telefone tocou. Deve ser coincidência.',
        'Boa noite. Reparou que eu disse “boa” por educação?',
      ],
      morno: [
        'Boa noite, querid{o|a}. Pontual. Ou insone. Em diplomacia é quase a mesma coisa.',
        'Estava justamente escrevendo sobre {o senhor|a senhora}. Coisas neutras. Por enquanto.',
        'Fale. O chá está quente, e eu também estou disposta a ficar.',
        'Ligou na hora certa. O embaixador ao lado acabou de contar a mesma história pela terceira vez.',
        'Embaixada de Talássia, Cassandra. Diga, antes que a banda recomece.',
      ],
      quente: [
        'Querid{o|a}! Mandei parar a banda para ouvir direito.',
        'Que bom. Hoje só me ligou gente que queria alguma coisa. {O senhor|A senhora} também quer, mas pede bonito.',
        'Vento a favor! Eu disse à minha sobrinha: hoje Vigia telefona.',
        'Já tirei os sapatos e o título. Fale com a Cassandra.',
        'Guardei para {o senhor|a senhora} a melhor fofoca da semana. Primeiro o assunto, depois a sobremesa.',
      ],
    },
    cortesia: {
      sim: [
        'Ligou só para saber como estou? (Pausa.) Estou bem. Que pergunta perigosa. Obrigada.',
        'Vou contar em Porto Nereu que Vigia tem boas maneiras. Eles vão pedir para ver o documento.',
        'Uma gentileza sem recibo. Vou guardar no cofre, junto com a outra.',
        'Elogiou o hino! Ninguém elogia o hino. Dura onze minutos, querid{o|a}.',
        'Bem dito. O rei adora ser lembrado. Eu lembro a ele que foi {o senhor|a senhora}.',
      ],
      nao: [
        'De novo o clima? O clima está como ontem, querid{o|a}. Só a intenção é que mudou.',
        'Gentileza repetida perde o verniz. Mas a madeira é boa. Obrigada.',
        'Duas vezes na mesma semana? Assim vão achar que estamos noivos.',
        'Já me disse isso, com as mesmas palavras. Eu gostei mais na primeira.',
      ],
    },
    acalmar: {
      sim: [
        'Está bem. Vou dizer ao almirante que a maré não ajuda. Ele acredita na maré. Em mim, menos.',
        'Tirar dois navios da janela? Posso. Digo que a vista estava pesada.',
        'Calma é uma palavra tão elegante. Vou usá-la amanhã, no café, bem alto.',
        'Dê-me uma noite. Os homens que gritam também precisam dormir. É quando eu trabalho.',
      ],
      nao: [
        'Já acalmei todos eles anteontem, querid{o|a}. Não sobrou almirante calmo para acalmar.',
        'Eu peço outra vez. Mas pedido repetido, em Porto Nereu, soa como nervoso.',
        'Um pouco, talvez. O chá de camomila do almirantado acabou na terça.',
        'Faço o que posso. O que posso hoje é menor do que o que pude ontem.',
      ],
    },
    credito: {
      sim: [
        'Duzentos florins. Não é empréstimo, é um vento emprestado. Em cinco dias ele volta para casa. Com juros.',
        'O Tesouro de Sua Majestade confia em Vigia. Confia por escrito e em três vias.',
        'Está feito. Não me agradeça. Agradecer é barato, e isto custa duzentos e sessenta.',
        'Assino agora. Dever a uma rainha dos mares é quase uma condecoração, querid{o|a}. Quase.',
      ],
      nao: [
        'Hoje não. O cofre está em luto por um tio do rei.',
        'Dinheiro entre nós, neste momento? Ficaria tão feio na fotografia.',
        'Primeiro a dívida antiga, depois a dança nova.',
        'O nosso banqueiro ouviu o seu nome e foi buscar os óculos. Ainda não voltou.',
      ],
    },
    segredo: {
      sim: [
        'Não diga. Diga. (Uma xícara pousa no pires.) Que horror. Que maravilha. Repita o final.',
        'Eu já suspeitava. Não suspeitava de nada, mas agora vou dizer que suspeitava.',
        'Vou fingir surpresa quando sair no jornal. Já estou ensaiando. Como ficou?',
        'Isso vale mais do que pérola, querid{o|a}. Pérola a gente não pode usar contra ninguém.',
      ],
      nao: [
        'Isso já passou por três jantares, querid{o|a}. Chegou frio.',
        'Um segredo que eu já conheço é só uma lembrança.',
        'Guarde este. Quando amadurecer, telefone.',
        'Hoje não quero saber. Tenho de cumprimentar essa pessoa amanhã.',
      ],
    },
    promessa: {
      sim: [
        'Dois dias sem mãos nos nossos porões. Vou pôr a sua palavra na cristaleira, onde se veem as rachaduras.',
        'Aceito. Em Talássia, promessa se escreve a tinta e se cobra a prata.',
        'Que coragem, prometer por telefone. Eu ouvi. A telefonista também.',
        'Então os nossos navios passam sem que ninguém lhes conte as malas. Gosto disso. Lembre-se amanhã de que disse isso.',
      ],
      nao: [
        'Mais uma promessa? Ainda não terminei de conferir a outra.',
        'Hoje eu preferia um navio. Promessa não carrega nada.',
        'Não prometa com sono, querid{o|a}. É assim que nascem os reinos.',
        'Guarde a palavra. Está valendo mais guardada.',
      ],
    },
  },

  bor: {
    atende: {
      frio: [
        'Sim. (Silêncio.) Não desliguei. É só o silêncio.',
        'Invernal. Anatol. Aqui está frio, e não falo do tempo.',
        '{nome}. Eu ia dormir. Mas ia dormir mal de qualquer jeito.',
        'Fale devagar. Quando estou magoado, traduzo mais lentamente.',
        'O gelo aqui também faz esse barulho antes de rachar. Fale.',
      ],
      morno: [
        'Anatol. O chá está no fogo, a noite está no meio. Temos tempo.',
        'Ah, {nome}. Achei que era o Ministério. O Ministério respira diferente.',
        'Boa noite. Aqui é boa há cinco meses. A noite, digo.',
        'Diga. Estou só escolhendo entre dois casacos iguais.',
        'O telefone tocou, e ninguém gritou. Já é uma boa ligação.',
      ],
      quente: [
        '{nome}! Espere, vou fechar a porta. Pronto. Agora só o gato escuta, e ele não tem patente.',
        'Pus duas xícaras na mesa. Sei que é por telefone. Ficou mais simétrico.',
        'Eu estava pensando em Vigia. Não em estratégia. Na sopa.',
        'Que bom ouvir alguém que não quer carvão. Ou quer? Tudo bem se quiser.',
        'Minha mãe pergunta se está comendo direito. Não me deixa falar de tratado enquanto não responder.',
      ],
    },
    cortesia: {
      sim: [
        'Ligou para nada. (Pausa longa.) Isso me comoveu. Não conte a ninguém, eu tenho um cargo.',
        'Perguntou da minha mãe pelo nome. Isso vale dois tratados e meio.',
        'Vocês do sul dizem coisas gentis como se não custassem. Vou anotar que custaram.',
        'Obrigado. Aqui a gente demora a responder um carinho. Deve chegar na quinta-feira.',
        'Vou contar ao meu gato. Ele também gosta de quem liga sem pedir.',
      ],
      nao: [
        'Você já foi gentil esta semana, {nome}. Aqui temos racionamento.',
        'Muito açúcar no mesmo chá. Eu bebo, mas o dentista vai perguntar.',
        'Outra gentileza? Alguém morreu? Pode dizer, eu estou sentado.',
        'Obrigado. Este eu guardo para fevereiro. Em fevereiro ninguém liga.',
      ],
    },
    acalmar: {
      sim: [
        'Vou falar com os generais. Eles têm o ouvido ruim, mas o joelho pior. Ninguém quer marchar.',
        'Pedir calma à Boreal é pedir neve à neve. Está bem. Tiramos o dedo do gatilho e pomos a luva.',
        'Um passo atrás. No xadrez isso também é lance. Só ninguém aplaude.',
        'Digo a eles que você pediu. E digo que estava frio. O segundo argumento é o que funciona.',
      ],
      nao: [
        'Já recuamos ontem. Se recuarmos mais, saímos do mapa pelo outro lado.',
        'Eu digo de novo. Mas o general já reconhece a minha cara de “calma”.',
        'Um pouco. Meio passo. É um país grande, demora a virar.',
        'A paciência também tem estoque, {nome}. Vou ver o que sobrou na prateleira.',
      ],
    },
    credito: {
      sim: [
        'Duzentos florins. Não pergunto para quê. Pergunto só quando voltam. Cinco dias. Eu espero acordado.',
        'O tesouro da Boreal é uma caixa de ferro muito fria. Está aberta. Não encoste a língua.',
        'Está bem. Empréstimo é como neve: chega leve, e depois alguém tem de tirar da porta.',
        'Assinado. A minha caneta congelou no meio do nome, mas o nome vale.',
      ],
      nao: [
        'Não posso. A caixa está congelada. Não é metáfora, é a fechadura.',
        'Ainda há uma conta aberta, {nome}. Aqui a gente fecha a porta antes de abrir a janela.',
        'Se eu emprestasse hoje, o ministro das finanças ia chorar. E ele chora alto.',
        'Hoje não. Peça-me sopa. Sopa eu consigo aprovar sozinho.',
      ],
    },
    segredo: {
      sim: [
        '(Um longo silêncio. Uma gaveta.) Já anotei. E já comi o papel. O jantar aqui é cedo.',
        'Então é isso que eles fazem quando dizem que não fazem nada. Obrigado. Dormirei pior, mas dormirei sabendo.',
        'Uma peça que eu não via no tabuleiro. Estava atrás da xícara o tempo todo.',
        'Não vou perguntar como você sabe. Vou só trancar a minha própria janela.',
      ],
      nao: [
        'Isso nós já sabíamos. Fomos nós que espalhamos.',
        'Não me conte hoje. Tenho um jantar com ele e sou um péssimo ator.',
        'Segredo velho é como pão velho. Serve, mas dói.',
        'Guarde. Um dia vai precisar mais do que eu.',
      ],
    },
    promessa: {
      sim: [
        'Dois dias. Meu avô esperou onze anos por uma promessa. Ela veio. Por isso eu existo.',
        'Então dois dias sem botas no nosso convés. Os marinheiros vão poder varrer uma vez só.',
        'Aceito. Aqui não se aperta a mão pelo telefone. A gente fica quieto um instante. Pronto.',
        'Promessa é ponte de gelo, {nome}. É bonita e aguenta. Só não pule em cima.',
      ],
      nao: [
        'Ainda estou em cima da outra ponte. Uma de cada vez.',
        'Não prometa hoje. Você está com voz de quem não jantou.',
        'Eu acredito. Os generais é que pedem para ver. Melhor deixar para depois.',
        'Palavra demais derrete. Deixe uma guardada no frio.',
      ],
    },
  },

  mer: {
    atende: {
      frio: [
        'Meridiana, Zaira falando. Sua ligação é importante. Estou lendo isso num cartão.',
        'Boa noite. Antes de começar: esta conversa pode ser usada contra a nossa parceria.',
        'Oi. O sistema marcou o seu número em vermelho. Não fui eu, foi o sistema.',
        'Tenho três minutos. Eram cinco, mas o seu índice de satisfação caiu.',
        'Zaira. Se for reclamação, aperte um. Se for desculpa, estou ouvindo.',
      ],
      morno: [
        'Boa noite! Zaira, da Meridiana. O sol já se pôs, mas o expediente não.',
        'Oi, oi! Só um instante, vou sair desta reunião. Era sobre reuniões.',
        'Que bom que ligou! Eu ia ligar às nove e quinze. Está na agenda, com um coraçãozinho corporativo.',
        'Meridiana, onde é sempre meio-dia! Aqui são onze da noite. Diga.',
        'Fale, {Guardião|Guardiã}! Já abri uma planilha com o seu nome.',
      ],
      quente: [
        '{nome}! Você está no meu painel de favoritos. É um painel de verdade, tem luzinha.',
        'Que alegria! Cancelei um almoço de amanhã só para esta conversa ficar mais comprida.',
        'Oi! Hoje ninguém bateu meta, todo mundo bateu porta. Fale comigo.',
        'Parceria do mês! Não existe esse prêmio. Vou propor que exista.',
        'Você ligou, e eu nem precisei mandar pesquisa de satisfação. Dez! Eu dou dez!',
      ],
    },
    cortesia: {
      sim: [
        'Ligou só para conversar? Sem pauta? (Barulho de caneta caindo.) Desculpe. É que eu não tenho campo para isso.',
        'Que gentil! Vou registrar como “visita técnica”, senão me pedem o retorno do investimento.',
        'Perguntou se eu almocei. Não almocei! Ninguém pergunta! Vou almoçar agora, às onze da noite.',
        'Adorei. Vou encaminhar o elogio à diretoria, com cópia para a minha mãe.',
        'Isso foi muito humano. Digo no bom sentido. Temos um treinamento sobre isso.',
      ],
      nao: [
        'Outra ligação simpática! O sistema achou suspeito e pediu para eu confirmar que você existe.',
        'Obrigada! O bônus de simpatia só vale uma vez por semana. Está no regulamento, na parte cinza.',
        'Que amor. Mas já usei o seu elogio na reunião de ontem. Tem outro modelo?',
        'Você é ótim{o|a}. Agora fiquei com medo de ser uma promoção.',
      ],
    },
    acalmar: {
      sim: [
        'Reduzir a tensão? Ótima notícia para o seguro! Vou chamar de “otimização de canhões”.',
        'Consigo segurar dois navios no porto. Digo que é inventário. Ninguém discute com inventário.',
        'Guerra é péssima para o trimestre. Vou pôr isso num gráfico com seta para baixo. Eles respeitam seta.',
        'Feito. Mandei um comunicado: “calma é o novo verde”. Não quer dizer nada, mas acalma.',
      ],
      nao: [
        'Já otimizei a calma esta semana. Se eu otimizar mais, vira férias.',
        'Posso tentar. Mas a palavra “calma” já está gasta, a diretoria criou alergia.',
        'Um pouquinho! O pacote completo de serenidade só renova daqui a uns dias.',
        'Segurei um navio. Um. O outro saiu com pressa e com brinde.',
      ],
    },
    credito: {
      sim: [
        'Aprovado! Duzentos florins na conta. Você devolve duzentos e quarenta em cinco dias. Viu? Nem doeu. Ainda.',
        'Crédito é confiança com data marcada! Parabéns pela confiança. Não perca a data.',
        'Pronto. O contrato tem só uma página. A letra é que tem dezoito.',
        'Que felicidade! Sai com juros amigos. Amigos nossos, no caso.',
      ],
      nao: [
        'O sistema disse não. Eu disse “mas”. O sistema disse não de novo, em outra cor.',
        'Ainda há uma parcela em aberto. É como sobremesa: só depois do prato principal.',
        'Hoje não consigo. A sua pontuação está de bruços.',
        'Não posso. Mas posso oferecer um calendário! Vem com o vencimento marcado.',
      ],
    },
    segredo: {
      sim: [
        'Espere. (Uma porta fecha.) Isso é informação privilegiada. Adoro. Digo, condeno. Continue.',
        'Uau. Vou guardar numa pasta chamada “receitas de bolo”. Ninguém abre, ninguém cozinha.',
        'Isso muda a apresentação de amanhã inteira. Eu tinha quarenta páginas. Agora tenho uma. Que alívio.',
        'Não vou perguntar a fonte. Vou só mandar uma cesta de frutas em nome de ninguém.',
      ],
      nao: [
        'Isso já está no nosso boletim, na seção “curiosidades”.',
        'Se eu souber disso, tenho de declarar. Vamos fingir que caiu a ligação? Alô? Alô?',
        'Ótimo material, mas o mercado já sabia. O mercado sempre diz que já sabia.',
        'Guarde para o fim do trimestre. É quando mais falta novidade.',
      ],
    },
    promessa: {
      sim: [
        'Dois dias de passagem livre! Vou imprimir a sua palavra em papel reciclado e plastificar.',
        'Promessa registrada! Não temos categoria para isso. Criei uma. Só tem você nela.',
        'Maravilha. Avisei os capitães. Um deles perguntou onde estava a pegadinha. Não tem, não é?',
        'Aceito! Aqui a gente chama de “garantia estendida”. A sua é a primeira que eu queria que durasse.',
      ],
      nao: [
        'Já temos uma promessa ativa. Não é cumulativa com outras promoções.',
        'Hoje, não. O jurídico está sem dormir desde a última palavra que alguém deu.',
        'Prefiro não abrir outra. Se você quebrar, quem preenche o formulário sou eu.',
        'Guarde essa! Promessa em excesso desvaloriza. Aprendi num curso, custou caro.',
      ],
    },
  },
};
