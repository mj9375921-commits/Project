// O jornal de Vigia, O Farol. Manchetes reagem ao estado do mundo; notas reagem ao estado da gata.

const manchete = (id, peso, titulo, linha, quando, extra) => ({ id, tipo: 'manchete', peso, titulo, linha, ...(quando && { quando }), ...extra });
const nota = (id, peso, titulo, linha, quando, extra) => ({ id, tipo: 'nota', peso, titulo, linha, ...(quando && { quando }), ...extra });
const sempre = { repete: true };

const ATO1 = { ato: 1 };
const ATO2 = { ato: 2 };
const ATO3 = { ato: 3 };

export const NOTICIAS = [
  // ============================================================ MANCHETES
  // O que acabou de acontecer
  manchete('m_primeiro_dia', 200, 'A Torre tem {guardião novo|guardiã nova}, e a cadeira ainda morde', 'A posse foi de surpresa, até para quem tomou posse. Fontes garantem que já sabe onde fica o café.', { dia: 1 }),
  manchete('m_segundo_dia', 60, 'Primeiro dia na Torre termina com a Torre no lugar', 'Especialistas esperavam menos. A Corrente desceu, subiu e não quis dar entrevista.', { dia: 2 }),
  manchete('m_conselho_limite', 90, 'Conselho limita navios de guerra a um por dia', 'As três marinhas aplaudem e perguntam, cada uma, a que horas passa o seu.', { dia: 8, flag: 'tonelagem_sim' }),
  manchete('m_conselho_sem_limite', 90, 'Conselho não limita nada, e o canal fica mais estreito', 'Votação termina sem acordo. O preço da tinta cinza sobe nas três capitais.', { dia: 8, flag: 'tonelagem_nao' }),
  manchete('m_paciencia', 200, 'O “Paciência” não chegou', 'Vinte e três a bordo, vinte e dois nos botes. Emil Orvalho, cozinheiro, voltou pela panela.', { dia: 9 }),
  manchete('m_embargo_sim', 90, 'Véspera fecha a porta à Boreal', 'Em Invernal ninguém gritou. Lá, quando é grave, falam mais baixo.', { diaMin: 9, diaMax: 11, flag: 'embargo_aceito' }),
  manchete('m_embargo_nao', 90, 'Torre diz não ao embargo, e diz sentada', 'Talássia lamenta em papel timbrado. A Boreal agradece por telegrama, em uma palavra.', { diaMin: 9, diaMax: 11, flag: 'embargo_recusado' }),
  manchete('m_entrevista_verdade', 90, '“Os botes desceram antes”, diz a Torre', 'Lia Alvorada pergunta o que três capitais preferiam que ninguém perguntasse.', { diaMin: 10, diaMax: 12, flag: 'entrevista_verdade' }),
  manchete('m_entrevista_calma', 90, 'Torre fala em acidente; cidade fala em voz baixa', '“O canal continua aberto”, diz a nota. No cais, contaram os botes outra vez.', { diaMin: 10, diaMax: 12, flag: 'entrevista_calma' }),
  manchete('m_cabo', 120, 'Cabo cortado: Véspera fica muda para meio mundo', 'O corte é reto. “Peixe não corta reto”, diz a peixeira Zulmira Madrugada, que entende do assunto.', { dia: 13 }),
  manchete('m_cabo_novo', 70, 'Nações Livres voltam à linha e falam todas ao mesmo tempo', 'Cabo consertado. A primeira ligação foi engano. A segunda durou quatro horas.', { diaMin: 14, diaMax: 17, flag: 'cabo_consertado' }),
  manchete('m_cabo_prova', 70, 'Quem pagou pelo corte? A Torre sabe e não diz', 'Fontes falam em três envelopes. As três embaixadas negam ter envelopes.', { diaMin: 13, diaMax: 16, flag: 'cabo_prova' }),
  manchete('m_forca_sim', 90, 'Conselho aprova força de paz para o Estreito', 'Os soldados da paz chegam armados. É um detalhe, explicam, da parte da força.', { dia: [15, 16], flag: 'forca_sim' }),
  manchete('m_forca_nao', 90, 'Força de paz fica sem força', 'O Conselho rejeita a proposta. As frotas ouviram o resultado bem de perto.', { dia: [15, 16], flag: 'forca_nao' }),
  manchete('m_vigilia', 200, 'Ontem à noite Vigia não dormiu. Foi por vontade própria', 'Do cais à Torre, a cidade ficou acordada junto. Nenhum dos três lados soube o que fazer com aquilo.', { dia: 19, flag: 'vigilia' }),
  manchete('m_greve', 180, 'O cais parou, e deu para ouvir o mar', 'Estivadores cruzam os braços. São braços grandes. O mundo inteiro reparou.', { dia: 19, flag: 'greve' }),
  manchete('m_ultimato_nao', 200, 'Ultimato chega com selo, volta com “não”', 'A Torre respondeu no mesmo papel, no verso. Economia, explicou dona Íris.', { dia: 20, flag: 'ultimato_recusado' }),
  manchete('m_ultimato_sim', 200, 'Torre aceita o ultimato. A cidade lê devagar', 'O texto fala em “ajuda temporária”. O jornal procurou a data do fim. Não consta.', { dia: 20, flag: 'ultimato_aceito' }),
  manchete('m_conferencia', 300, 'Hoje à noite: seis cadeiras, um canal, uma chance', 'A conferência começa ao anoitecer. O jornal de amanhã está em branco, à espera.', { dia: 21 }),
  manchete('m_otavio_exposto', 110, 'Primeiro-ministro assinou o que não leu. Ou leu', 'A assinatura é a dele. A foto é antiga, de quando era mais magro. Foi o único pedido que ele fez.', { diaMin: 18, diaMax: 21, flag: 'otavio_exposto' }),

  // O que está para acontecer
  manchete('m_tensao_50', 25, 'Três marinhas anunciam exercícios de paz, com munição', 'Coincidem na data, no lugar e no adjetivo: “rotineiros”.', { min: { tensao: 45 }, max: { tensao: 64 } }),
  manchete('m_tensao_50b', 20, 'Almirantes trocam cartas; carteiro troca de emprego', '“Pesavam demais”, explicou. Não falava do papel.', { min: { tensao: 45 }, max: { tensao: 74 } }),
  manchete('m_tensao_65', 45, 'Escolas ensaiam como descer ao porão em silêncio', 'A turma da professora Celeste fez em dois minutos. Tito Recreio levou um baralho.', { min: { tensao: 65 }, max: { tensao: 84 } }),
  manchete('m_tensao_65b', 35, 'Acabaram as velas, os fósforos e a vontade de conversar', 'Nas vendas de Vigia sobrou confete. Ninguém soube explicar a encomenda.', { min: { tensao: 65 } }),
  manchete('m_tensao_85', 90, 'Se esta edição chegou até você, ainda não começou', 'O jornal imprimiu metade da tiragem. A outra metade do papel, guardou.', { min: { tensao: 85 } }),
  manchete('m_tensao_baixa', 25, 'Almirante é visto pescando. Com vara', 'As três frotas descansam. Um cruzador estendeu roupa no varal.', { max: { tensao: 14 }, diaMin: 5 }),
  manchete('m_tensao_baixa2', 25, 'Trégua sem querer completa uma semana', 'Ninguém assinou, ninguém anunciou. Pede-se aos leitores que não comentem alto.', { max: { tensao: 24 }, diaMin: 9 }),
  manchete('m_povo_alto', 25, 'Vigia pendura bandeiras, e são todas da casa', 'Um turista perguntou se era feriado. Disseram que ainda não.', { min: { povo: 78 } }),
  manchete('m_povo_alto2', 20, 'Cidade batiza pão com o nome da Torre', 'É alto, firme e um pouco torto. Sai do forno às seis, em ponto.', { min: { povo: 70 }, diaMin: 5 }),
  manchete('m_povo_baixo', 40, 'Porta da Torre amanhece com recados', 'Os educados estão em cima. Quem é mais baixo leu os outros.', { max: { povo: 35 } }),
  manchete('m_povo_baixo2', 60, 'No cais, já não cumprimentam a Torre', 'Antes acenavam por costume. O jornal passou a manhã na janela, contando.', { max: { povo: 24 } }),

  // Relações
  manchete('m_tal_alto', 18, 'Porto Nereu manda uma banda e uma estátua', 'A estátua é da Corrente. Ficou parecida com um colar. Dizem que foi de propósito.', { min: { 'rel.tal': 75 } }),
  manchete('m_tal_baixo', 28, 'Talássia retira o embaixador; Cassandra retira a queixa', '“Fui retirada para a sala ao lado”, esclareceu ela, servindo chá.', { max: { 'rel.tal': 30 }, diaMin: 4 }),
  manchete('m_bor_alto', 18, 'Boreal chama Véspera de “tolerável”', 'Em Invernal é o maior elogio desde a guerra. Houve quem chorasse no plenário.', { min: { 'rel.bor': 75 } }),
  manchete('m_bor_baixo', 28, 'Boreal deixa de responder telegramas', 'O último veio em branco. Peritos discutem se é ameaça ou nevasca.', { max: { 'rel.bor': 30 }, diaMin: 4 }),
  manchete('m_mer_alto', 18, 'Meridiana elege Véspera “parceira do trimestre”', 'O troféu é de acrílico e toca música. Não se sabe como desligar.', { min: { 'rel.mer': 75 } }),
  manchete('m_mer_baixo', 28, 'Meridiana revê contratos com Vigia, em vermelho', 'A caneta foi patrocinada. O tom, não.', { max: { 'rel.mer': 30 }, diaMin: 4 }),
  manchete('m_liv_alto', 18, 'Cinco pequenos assinam um grande abraço', 'Nações Livres elogiam a Torre em cinco línguas e uma dança.', { min: { 'rel.liv': 75 } }),
  manchete('m_liv_baixo', 28, 'Nações Livres perguntam para quem o canal é livre', 'A carta chegou de barco a remo. Ficou na fila três dias.', { max: { 'rel.liv': 30 } }),

  // Escassez e preço
  manchete('m_falta_tal_energia', 45, 'Porto Nereu apaga os lampiões da orla', 'Os namorados aprovam. Os hospitais, não.', { max: { 'estoque.tal.energia': 2 } }),
  manchete('m_falta_bor_comida', 45, 'Fila do pão em Invernal ganha cadeiras', 'E número, e chamada, e um senhor que toca acordeão. Pão, ainda não.', { max: { 'estoque.bor.comida': 2 } }),
  manchete('m_falta_mer_energia', 45, 'Zênite desliga o letreiro do sol', 'Pela primeira vez em quarenta anos, a capital do meio-dia soube que horas eram.', { max: { 'estoque.mer.energia': 2 } }),
  manchete('m_falta_industria', 40, 'Fornos frios, casacos remendados', 'Faltam peças em Porto Nereu e em Invernal. Sobra quem saiba consertar.', { ou: [{ max: { 'estoque.tal.industria': 2 } }, { max: { 'estoque.bor.industria': 2 } }] }),
  manchete('m_falta_mer_comida', 45, 'Refeitórios de Zênite servem porção “compacta”', 'É a mesma sopa. O prato é que ficou maior.', { max: { 'estoque.mer.comida': 2 } }),
  manchete('m_tesouro_alto', 18, 'Cofre da Torre não fecha mais, de tão cheio', 'Três ministérios descobrem, no mesmo dia, uma enorme saudade da Torre.', { min: { tesouro: 600 } }),
  manchete('m_tesouro_baixo', 25, 'Torre economiza: dona Íris reutiliza um envelope de 11 anos', 'O envelope passa bem. O orçamento segue em observação.', { max: { tesouro: 40 }, diaMin: 3 }),

  // O que a Torre fez
  manchete('m_infracoes', 22, 'Navio entra com um nome e sai com outro', 'A Torre diz que confere tudo. O navio disse o mesmo.', { min: { 'estat.infracoes': 8 } }),
  manchete('m_olho_vivo', 22, 'Contrabandista elogia fiscal: “estragou minha carreira”', 'Capitães relatam que na Torre há alguém que lê até o fim.', { min: { 'estat.acusacoesCertas': 8 } }),
  manchete('m_suborno', 30, 'Envelope é visto entrando na Torre', 'Não foi visto saindo. O jornal só está contando envelopes.', { flag: 'suborno_aceito', diaMin: 4 }),
  manchete('m_confessou', 80, '“Aceitei”, diz a Torre, em pé, no meio do cais', 'Não havia palanque nem banda. Perpétua Sesta abriu a padaria na hora de sempre.', { flag: 'suborno_confessado' }),
  manchete('m_acolheu', 40, 'Vigia tem vizinhos novos e já briga por quem vai jantar onde', 'Chegaram sem bagagem. No domingo já havia cobertor sobrando.', { flag: 'refugiados_acolhidos' }),
  manchete('m_desertor', 40, 'Marinheiro se abraça à Corrente, e a cidade abraça o marinheiro', 'Talássia pede de volta. O cais pergunta de volta o quê.', { flag: 'desertor_asilo' }),
  manchete('m_panela', 45, 'Sopa do cais tem panela nova. Nova, não', 'Pertenceu a um cozinheiro. Serve vinte e três pratos por vez. Ninguém pede para mudar.', { flag: 'panela_no_cais' }),
  manchete('m_panela2', 45, 'Panela atravessa o mundo no colo de um embaixador', 'O avião oficial tinha compartimento de carga. Anatol Geada disse que não.', { flag: 'panela_devolvida' }),
  manchete('m_relogio', 80, 'Relógio da Torre atrasa pela primeira vez em 110 anos', 'Foram sete minutos. O relojoeiro não comenta. Está dormindo, enfim.', { flag: 'relogio_atrasado' }),
  manchete('mina_calada', 0, 'Pescadores mudam de caminho e não dizem por quê', 'Perguntada sobre um objeto redondo perto do cais, a Torre respondeu que é uma boia.'),
  manchete('pomar_posse', 0, 'Pomar tem governo novo: 41 urnas aprovam', 'A comissão eleitoral havia comprado quarenta. A diferença, dizem, é entusiasmo.'),

  // Genéricas do Ato I
  manchete('g1_corrente', 6, 'Corrente de Ferro completa mais um dia de ferro', 'Sobe às oito, desce quando a Torre manda. O mundo depende disso e prefere não pensar no assunto.', ATO1, sempre),
  manchete('g1_quinto', 6, 'Um quinto do comércio do mundo passa pela nossa janela', 'Os outros quatro quintos passam por outras janelas e não sabem o que perdem.', ATO1, sempre),
  manchete('g1_tratado', 6, 'Tratado de Vigia fecha em três semanas; contagem começa', 'Faltam {faltam} dias para a renovação. Por enquanto, todos sorriem. São muitos dentes.', ATO1),
  manchete('g1_embaixadas', 6, 'Três embaixadas compram binóculos na mesma loja', 'O dono jura que não comentou com nenhuma. Comentou com o jornal.', ATO1),
  manchete('g1_elias', 6, 'Sumiço de Elias Matinas completa mais um dia sem resposta', 'A caneca continua na Torre. O chapéu, não. O Ministério diz que investiga.', { ato: 1, diaMin: 2 }),
  manchete('g1_preco', 6, 'Preço do frete sobe; sogras adiam visitas', 'Economistas veem um lado bom. Não quiseram ser identificados.', ATO1),
  manchete('g1_mapa', 6, 'Mapa novo mostra Véspera maior do que o dedo', 'Vitória diplomática: até o ano passado, um dedo cobria o país inteiro, com folga.', ATO1),
  manchete('g1_fila', 6, 'Fila de navios já pode ser vista da casa da minha tia', 'E a casa é longe. O redator foi conferir e ficou para o almoço.', ATO1),
  // Genéricas do Ato II
  manchete('g2_oleo', 6, 'Mancha de óleo chega à praia dos namorados', 'Voluntários lavam pedra por pedra. As gaivotas supervisionam.', { ato: 2, diaMin: 9 }),
  manchete('g2_culpa', 6, 'Três inquéritos chegam a três culpados', 'Nenhum culpado coincide. Os três relatórios têm a mesma fonte tipográfica.', { ato: 2, diaMin: 9 }, sempre),
  manchete('g2_seguro', 6, 'Seguro de navio passa a custar quase um navio', 'Um armador perguntou se não sai mais barato segurar o seguro.', ATO2, sempre),
  manchete('g2_livres', 6, 'Países pequenos descobrem que são muitos', 'Contaram-se na semana passada, na cozinha de uma pensão. Contaram duas vezes, de alegria.', ATO2),
  manchete('g2_neutro', 6, 'Neutralidade: modo de usar', 'Manter em local seco, longe de almirantes. Agitar bandeira branca antes de abrir.', ATO2),
  manchete('g2_navios', 6, 'Chegam mais navios de guerra; acabam os lugares à sombra', 'As marinhas pedem vagas numeradas. O porto oferece senha.', ATO2),
  manchete('g2_exportar', 6, 'Um tiro aqui encarece o pão a cinco mil quilômetros', 'O jornal ouviu um padeiro de longe. Ele nunca tinha ouvido falar de nós. Agora ouviu.', ATO2),
  // Genéricas do Ato III
  manchete('g3_faltam', 6, 'Faltam {faltam} dias', 'O jornal não tem outra manchete. As outras dependem desta.', { ato: 3, diaMax: 19 }, sempre),
  manchete('g3_janelas', 6, 'Cidade cola fita nas janelas, em xis', 'Uma criança desenhou bichos nos quadrados. A rua inteira copiou.', ATO3, sempre),
  manchete('g3_frotas', 6, 'Do farol se veem três frotas e uma gaivota', 'A gaivota é a única que muda de lado sem emitir nota.', ATO3),
  manchete('g3_malas', 6, 'Metade da cidade fez as malas; a outra metade desfez', 'A média, segundo o Ministério, é estável.', ATO3),
  manchete('g3_diplomatas', 6, 'Diplomatas negociam o formato da mesa', 'Redonda, dizem uns. Comprida, dizem outros. O marceneiro cobra por hora e recomenda calma.', ATO3),
  manchete('g3_musica', 6, 'Rádio de Vigia toca a mesma música desde segunda', 'Não é protesto: o operador foi ao cais e ainda não voltou. Ninguém reclamou.', ATO3),
  manchete('g3_livro', 6, 'Livraria esgota mapas e livros de receita', '“Uns querem saber aonde ir”, diz o livreiro. “Os outros já decidiram ficar.”', ATO3),

  // ============================================================ NOTAS
  // Palavras cruzadas de um leitor em viagem, na véspera de cada visita
  nota('cruzadas_1', 400, 'Cruzadas nº 1, enviadas por um leitor em viagem', 'Horizontal, cinco letras: a moça da música que todo piano de escola sabe tocar.', { dia: 4 }),
  nota('cruzadas_2', 400, 'Cruzadas nº 2, enviadas por um leitor em viagem', 'Horizontal, cinco letras: diz-se de quem sai de um naufrágio sem um arranhão.', { dia: 8 }),
  nota('cruzadas_3', 400, 'Cruzadas nº 3, enviadas por um leitor em viagem', 'Horizontal, cinco letras: passe a mão no gato, a favor do pelo. É uma ordem.', { dia: 12 }),
  nota('cruzadas_4', 400, 'Cruzadas nº 4, enviadas por um leitor em viagem', 'Horizontal, cinco letras: quem some e deixa a caneca. Vale olhar as três anteriores.', { dia: 16 }),
  nota('cruzadas_5', 400, 'Cruzadas nº 5, enviadas por um leitor que já se sentou', 'Vertical, oito letras: o maior elogio que se pode ouvir de dona Íris.', { diaMin: 18, diaMax: 19, flag: 'elias_encontrado' }),

  // Previsão do joelho de dona Eulália
  nota('joelho_limpo', 10, 'O tempo, pelo joelho de dona Eulália', 'Não dói nada. Sol. Ela aproveita para ir ao farol levar almoço e discutir com o marido, de bom humor.', { clima: 'limpo' }, sempre),
  nota('joelho_nublado', 10, 'O tempo, pelo joelho de dona Eulália', 'Uma fisgada, sem convicção. Nuvens. Leve o casaco, nem que seja para passear com ele.', { clima: 'nublado' }, sempre),
  nota('joelho_chuva', 10, 'O tempo, pelo joelho de dona Eulália', 'Dói quando sobe e quando desce. Chuva. Recolha a roupa e a do vizinho, que ele não vai lembrar.', { clima: 'chuva' }, sempre),
  nota('joelho_nevoa', 60, 'O tempo, pelo joelho de dona Eulália', 'O joelho está “esquisito, como quem esconde alguma coisa”. Névoa. Falta uma hora no dia.', { clima: 'nevoa' }, sempre),
  nota('joelho_tempestade', 80, 'O tempo, pelo joelho de dona Eulália', 'Ela não quis falar do joelho. Pediu que todos ficassem em casa e ligou duas vezes para o farol.', { clima: 'tempestade' }, sempre),

  // Isenta, a gata
  nota('gata_1', 8, 'Isenta atravessa a Corrente pela milésima vez', 'A gata não paga pedágio. A Torre alega que ela não respondeu às notificações.'),
  nota('gata_2', 6, 'Gata é vista em navio talassiano', 'Desceu meia hora depois, com cheiro de salmão e nenhuma lealdade.', { diaMin: 3 }),
  nota('gata_3', 6, 'Gata é vista em navio boreal', 'Dormiu em cima do mapa. A manobra foi adiada até ela acordar.', { diaMin: 5 }),
  nota('gata_4', 6, 'Gata é vista em navio da Meridiana', 'Ofereceram um contrato de imagem. Ela assinou com a pata e fugiu com o pires.', { diaMin: 6 }),
  nota('gata_5', 6, 'Pesquisa: Isenta tem 94% de aprovação', 'Os outros 6% são pombos.', { diaMin: 8 }),

  // Concurso de sopa, em capítulos
  nota('sopa_1', 8, 'Abertas as inscrições para o Concurso de Sopa', 'Categorias: peixe, legumes e “coragem”. A pensão Novena inscreveu nove panelas.', ATO1),
  nota('sopa_2', 8, 'Concurso de Sopa: jurado pede para repetir', 'O regulamento não previa. A comissão se reuniu e também repetiu.', { diaMin: 5, diaMax: 10 }),
  nota('sopa_3', 8, 'Escândalo na sopa: concorrente usou caldo pronto', 'A cidade está dividida. As três potências, pela primeira vez no mês, concordam: é grave.', ATO2),
  nota('sopa_4', 8, 'Concurso de Sopa termina empatado, como sempre', 'As duas finalistas exigem revanche. O público também, por fome.', { diaMin: 12 }),

  // Classificados
  nota('class_1', 6, 'Classificados: vende-se bote', 'Usado, um dono só, um furo só. O furo é grande. Motivo: ver furo.'),
  nota('class_2', 6, 'Classificados: procura-se papagaio', 'Atende por Almirante. Sabe segredos de Estado e uma canção feia. Recompensa. Discrição, por favor.'),
  nota('class_3', 6, 'Classificados: troco enciclopédia por barraca', 'Falta o volume P. Se souber como termina “Paz”, escreva.', { diaMin: 8 }),
  nota('class_4', 6, 'Classificados: aluga-se quarto com vista para três frotas', 'Pensão Novena. Café incluído. Cantoria incluída. Não aceitamos capitães.', { diaMin: 12 }),
  nota('class_5', 6, 'Classificados: perdeu-se um guarda-chuva', 'Preto, elegante, talassiano. A dona pede que quem achou finja que não reparou no microfone.', { diaMin: 4 }),
  nota('class_6', 6, 'Classificados: compro despertador que não funcione', 'Tratar com Abelardo Bissexto, relojoeiro. Paga bem e não explica.'),
  nota('class_7', 6, 'Classificados: moça do rádio procura quem disse “saúde”', 'Não pode dizer o nome. Pode dizer: quatro, quatro, nove, um. E “obrigada”.', { viu: 'numeros_no_ar' }),
  nota('class_8', 6, 'Classificados: dá-se terra preta', 'Um porão cheio. Chegou por engano e já nasceu tomate. Procurar no cais, com balde.', { diaMin: 10 }),

  // Vida de Vigia
  nota('vida_carteiro', 6, 'Carteiro entrega carta à pessoa errada; casam-se em maio', 'O verdadeiro destinatário será padrinho. Diz que nunca gostou de cartas.'),
  nota('vida_tito', 6, 'Aluno de 9 anos corrige o mapa do Ministério', 'Tito Recreio notou que faltava a sua rua. O Ministério alega que faltava tinta.'),
  nota('vida_padaria', 6, 'Perpétua Sesta muda a receita do pão; cidade fica em alerta', 'Trocou o sal de prateleira. Pede que respirem.'),
  nota('vida_juiz', 6, 'Juiz Anselmo Século marca audiência urgente', 'Será na primavera. Ele não disse qual.'),
  nota('vida_tabeliao', 6, 'Cartório avisa: o tabelião volta já', 'O aviso está na porta desde o ano retrasado. Tibério Feriado manda lembranças da praia.'),
  nota('vida_mecanico', 6, 'Juvenal Amanhã promete consertar o relógio da praça', 'Foi perguntado quando. Respondeu com o sobrenome.'),
  nota('vida_florista', 6, 'Olga Outono vende flores para reconciliação', 'Há três tamanhos: esquecimento, discussão e sogra.'),
  nota('vida_banda', 6, 'Banda municipal procura quem toque trombone', 'O titular mudou-se. Deixou o trombone. O trombone não deixou a banda.', { diaMin: 3 }),
  nota('vida_peixeira', 6, 'Zulmira Madrugada bate o próprio recorde de grito', 'Anunciou sardinha às cinco e foi ouvida em dois países. Um deles respondeu.'),
  nota('vida_ministerio', 6, 'Ministério cria comissão para reduzir comissões', 'Já são doze membros. Uma subcomissão estuda as cadeiras.'),
  nota('vida_escola', 6, 'Escola ensina a fazer nós; diretora fica presa', 'A turma do quarto ano tirou dez. Soltaram a diretora no recreio.'),
  nota('vida_farol', 6, 'Faroleiro e esposa celebram vinte anos morando separados', '“O segredo é a distância certa”, dizem Horácio e Eulália Vigília. São novecentos metros.', { diaMin: 6 }),
  nota('vida_dentista', 6, 'Dentista de Vigia oferece desconto a diplomatas', '“Rangem muito os dentes”, diagnosticou. A clínica abriu aos domingos.', { diaMin: 8 }),
  nota('vida_ponto', 6, 'Aposentados jogam damas desde quinta-feira', 'Ninguém quer ganhar, para não ter de ir para casa.'),
  nota('vida_teatro', 6, 'Peça de teatro acaba antes do fim', 'Faltou luz no terceiro ato. O público inventou o resto no caminho de casa. Há onze versões.', { diaMin: 9 }),
  nota('vida_espiao', 6, 'Sorveteiro novo no cais não sabe os sabores', 'É o quarto este mês. Todos de óculos escuros, todos só têm baunilha.', { diaMin: 4 }),
  nota('vida_turista', 6, 'Turista pergunta se a Corrente é a mesma do anúncio', 'Disseram que sim. Agora ele quer saber onde fica o anúncio.'),
  nota('vida_cabo', 6, 'Cabo Damião Cinzas multa a própria bicicleta', 'Estava em lugar proibido. Ele recorreu, julgou e perdeu.'),

  // Notas do Ato III
  nota('n3_bolinho', 8, 'Otília Serão faz bolinho para as três frotas', '“Quem está de boca cheia não dá ordem”, explica. Pede que devolvam as cestas.', ATO3),
  nota('n3_horario', 8, 'Padaria abrirá no dia seguinte à conferência', 'Perguntaram a Perpétua Sesta como pode ter certeza. “Alguém vai estar com fome”, disse.', { diaMin: 18 }),
  nota('n3_fita', 8, 'Escola pede fita adesiva, giz e boas notícias', 'Aceita-se nessa ordem. As duas primeiras já chegaram.', ATO3),
  nota('n3_lanterna', 8, 'Consertam-se lanternas de graça, na rua do porto', 'Quem conserta não deu o nome. Disse só que podia fazer falta.', { diaMin: 15, diaMax: 18 }),
  nota('n3_coral', 8, 'Irmãs Novena ensaiam a valsa da vitória e a marcha fúnebre', '“É a mesma música”, explicam. “Só muda a velocidade.”', ATO3),

  // Notas que reagem
  nota('r_baleia', 12, 'Baleia sem dono volta ao porto e pede carinho', 'Nenhuma marinha a reconhece. Ela reconhece todas.', { viu: 'baleia' }),
  nota('r_patos', 12, 'Encontrados mais patos: agora na fonte, no altar e na sopa', 'O da sopa ficou em segundo lugar.', { viu: 'patinhos' }),
  nota('r_vassoura', 14, 'Esgotadas as vassouras em Vigia', 'O modelo é “o da Torre”. O fabricante estuda uma versão com fotografia.', { viu: 'chantagem_vassoura' }),
  nota('r_gata_tratado', 14, 'Papelaria lança pasta à prova de gata', 'Isenta foi convidada para o teste. Dormiu em cima da pasta. O teste foi inconclusivo.', { viu: 'gata_no_tratado' }),
  nota('r_ivone', 14, 'Receita do doce de Ivone sai na página 6', 'A pedido de quatro leitores e de um almirante. É com muito açúcar mesmo.', { viu: 'linhas_cruzadas' }),
  nota('r_noiva', 14, 'Avistada gaivota enorme, de véu', 'O observatório de aves pede calma. A gaivota mandou um cartão: está ótima.', { viu: 'noiva_perseguida' }),
  nota('r_encalhe', 12, 'Escavadeirinha ganha nome, laço e hora marcada para fotos', 'O operador pede que não deem pão a ela.', { viu: 'encalhe' }),
  nota('r_casamento', 12, 'Mudança no Regulamento: porco de laço será “convidado”', 'A redação do artigo nove levou três juristas e um açougueiro, que foi afastado.', { viu: 'casamento' }),
  nota('r_holofotes', 14, 'Holofotes novos iluminam o canal e a casa dos Bissexto', 'Abelardo já consegue ler à meia-noite, sem querer.', { obra: 'holofotes' }),
  nota('r_refeitorio', 14, 'Refeitório das docas serve a milésima sopa', 'O milésimo freguês ganhou outra sopa. Aceitou.', { obra: 'refeitorio' }),
  nota('r_hospital', 14, 'Hospital do porto abre as portas, e uma emperra', 'Dra. Olímpia Noa receitou óleo. A porta passa bem.', { obra: 'hospital' }),
  nota('r_escola', 14, 'Escola náutica forma a primeira turma', 'Cinco países, um barco, nenhum enjoo declarado.', { obra: 'escola' }),
  nota('r_bateria', 14, 'Canhão da costa vira poleiro', 'Nunca atirou. As andorinhas consideram o assunto encerrado.', { obra: 'bateria' }),
  nota('r_escuta', 14, 'Vizinhos da Torre passam a cochichar', 'Dizem que é por causa da Sala de Escuta. Disseram baixinho. Mesmo assim soubemos.', { obra: 'escuta' }),
  nota('r_regua', 12, 'Régua eletrônica mede tudo, inclusive Baltazar', 'Deu “calado acima do normal”. Ele declarou dois almoços.', { obra: 'regua', diaMin: 7 }),
  nota('r_gaveta', 12, 'Ministério elogia a discrição da Torre', 'A nota não diz a respeito de quê. O jornal acha isso muito discreto.', { flag: 'gaveta_fechada', diaMax: 7 }),
  nota('r_comercio', 14, 'Torre adota a “hora do comércio”, só no papel', 'Agora Vigia tem duas horas certas. Os encontros marcados caem no meio.', { flag: 'horas_do_comercio' }),
  nota('r_nina', 14, 'Operadora de rádio mirim corrige almirante', '“Não se diz desligo”, ensinou Nina, 11 anos. O almirante disse “câmbio” até o fim do turno.', { flag: 'nina_letras' }),
  nota('r_mirta', 12, 'Sumiram do mercado o queijo barato e o bom fumo', 'Comerciantes culpam a honestidade. Pedem que seja temporária.', { flag: 'mirta_recusada', diaMax: 17 }),
  nota('r_tarifa_livre', 10, 'Leitor pergunta quem fiscaliza a Torre', 'A carta foi assinada “Curioso”. A letra é bonita e cheira a queijo.', { min: { 'rel.sem': 60 } }),
  nota('r_pao_caro', 30, 'Pão sobe outra vez; Perpétua pede desculpas a cada freguês', 'Um por um, pelo nome. A fila anda devagar por isso, e ninguém reclama disso.', { max: { 'estoque.bor.comida': 3, 'estoque.mer.comida': 3 } }),
  nota('r_plantao', 14, 'Luz da Torre fica acesa até as quatro, de novo', 'Moradores dizem que já não dormem bem sem ela.', { diaMin: 9, min: { povo: 50 } }),

  // Reserva: servem em qualquer dia
  nota('z_mare', 2, 'Tábua das marés', 'Alta às seis, baixa ao meio-dia, alta de novo depois. O mar pede desculpas pela falta de novidade.', null, sempre),
  nota('z_errata', 2, 'Errata', 'Onde se leu “guerra”, leia-se “serra”. Onde se leu “serra”, era mesmo serra.', null, sempre),
  nota('z_receita', 2, 'Receita do dia', 'Sopa. Ver edição de ontem.', null, sempre),
  nota('z_horoscopo', 2, 'Horóscopo para quem vigia', 'Evite conflitos. Se não der, evite almirantes. Cor da sorte: a do seu casaco.', null, sempre),
  nota('z_plantao', 2, 'Farmácia de plantão', 'É a de sempre. É a única.', null, sempre),
  nota('z_achados', 2, 'Achados e perdidos', 'Um pé de bota, uma dentadura e um selo diplomático. Retirar no cais, um por pessoa.', null, sempre),
];
