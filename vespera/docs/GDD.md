# VÉSPERA: documento de design

> Três impérios. Um estreito. Vinte e uma noites.
> **Quem segura a corrente segura o mundo.**

Jogo de geopolítica para celular e computador, em português do Brasil. Uma partida dura cerca de uma hora e pode ser jogada em sessões de três minutos (um dia por vez). Fácil de entender: *navios chegam, você decide*. Difícil de dominar: *cada navio muda o mundo*.

## 1. Fantasia e emoção

Você é uma pessoa comum, no terceiro dia de emprego, que herda por acidente o cargo mais delicado do planeta: Guardião ou Guardiã do Estreito de Véspera. Tudo o que o mundo come, queima e fabrica passa por uma corrente que você levanta e abaixa. Ninguém gosta de você. Todos precisam de você.

Pilares, em ordem de prioridade:
1. **Clareza.** Quem nunca jogou entende em um minuto. Um conceito novo por dia.
2. **Peso.** Toda decisão tem consequência visível, e quase nenhuma é só boa ou só ruim.
3. **Atenção.** Quem olha com cuidado descobre mentiras, segredos e a verdade da história.
4. **Humanidade.** Humor seco, personagens memoráveis, nenhum vilão de papelão.

Tom: elegante, irônico, caloroso. Sátira da linguagem diplomática. Nunca panfletário, nunca cínico. Nenhum país, povo ou líder real é citado ou caricaturado na ficção (os fatos reais ficam no Almanaque).

## 2. O mundo

Véspera é uma república minúscula no ponto em que **três mares se encontram**. Capital: Vigia. No alto do cais fica a **Torre da Corrente**. A **Corrente** é uma corrente gigante que fecha o canal: baixa, o navio passa; erguida, ninguém passa.

| id | Quem é | Exporta | Precisa de | Cor | Símbolo | Lema |
|---|---|---|---|---|---|---|
| `tal` | **Talássia**, potência naval. Capital Porto Nereu | Comida | Energia, Indústria | azul | tridente e onda | "O mar é de todos. As regras são nossas." |
| `bor` | **União Boreal**, potência terrestre do norte. Capital Invernal | Energia | Comida, Indústria | carmim | urso e floco | "Quem tem inverno não tem pressa." |
| `mer` | **Meridiana**, potência industrial e financeira. Capital Zênite | Indústria | Energia, Comida | ouro | sol e engrenagem | "Não invadimos. Investimos." |
| `liv` | **Nações Livres**, cinco países pequenos | de tudo, pouco | respeito | verde | cinco estrelas | "Pequenos, mas acordados." |
| `sem` | **Sem-Bandeira**, contrabandistas e apátridas | o que ninguém declara | silêncio | grafite | círculo vazio | (não têm lema; cobram por um) |
| `ves` | **Véspera**, nós | passagem | tempo | roxo | corrente e farol | "Estamos acordados." |

**O triângulo** (a regra econômica mais importante do jogo): cada potência tem o que as outras duas precisam, e tudo passa por você. Potência só exporta o que produz. Se um navio diz trazer Comida da União Boreal, alguém está mentindo.

Mares: Mar de Talos (oeste), Mar Pálido (norte), Mar Dourado (sudeste). Moeda: **florim** (florins).

Curiosidade do lugar: os relógios de Véspera usam as horas canônicas (matinas, laudes, prima, terça, sexta, noa, vésperas, completas). Íris: "A terça não é terça-feira e a sexta não é sexta-feira. Estrangeiros perdem muitos compromissos." Os sobrenomes do povo de Véspera são palavras de tempo: Quaresma, Matinas, Vigília, Domingos, Alvorada, Serão.

**História:** há 50 anos, a Guerra dos Três Mares terminou empatada, com três frotas no fundo do canal. Por exaustão, não por bondade, as potências assinaram o **Tratado de Véspera**: o Estreito é neutro por 50 anos. O tratado vence à meia-noite do dia 21.

## 3. Personagens

| id | Nome | Papel | Voz |
|---|---|---|---|
| `iris` | **Íris Quaresma**, 63 | Secretária da Torre há 41 anos. Tutora, bússola moral | Seca, precisa, leal. Humor de quem já viu tudo |
| `elias` | **Elias Matinas**, 58 | O Guardião anterior, desaparecido há três semanas | Cartas breves, poéticas, cheias de pistas |
| `nina` | **Nina Vigília**, 11 | Mora no farol com o avô, fala pelo rádio, dá apelido aos navios | Curiosa, direta, engraçada sem querer |
| `otavio` | **Otávio Domingos**, 55 | Primeiro-ministro. Simpático, covarde, candidato à reeleição | Fala muito, promete pouco, "contem comigo, em princípio" |
| `lia` | **Lia Alvorada**, 34 | Editora do jornal *O Farol* | Rápida, irônica, incorruptível e cansada |
| `baltazar` | **Baltazar Serão**, 49 | Líder dos estivadores | Voz enorme, coração maior, péssimo em segredos |
| `cassandra` | **Cassandra Pelágio**, 52 | Embaixadora de Talássia | Ameaças em forma de gentileza. Adora barômetros |
| `anatol` | **Anatol Geada**, 61 | Comissário da União Boreal | Melancólico, franco, joga xadrez por telefone, fala de sopa |
| `zaira` | **Zaira Solano**, 44 | Diretora da Meridiana | Sorriso, contratos, presentes com letra miúda |
| `mirta` | **Capitã Mirta Ninguém**, 47 | Líder dos Sem-Bandeira | Malandra, livre, honra própria. "Quem? Ninguém." |

Delegados das Nações Livres no Conselho: `cardume` (Ilhas Cardume, pescadora prática), `salina` (Ducado de Salina, duque falido e vaidoso), `pomar` (República de Pomar, agrônoma idealista), `vidro` (Cantão de Vidro, banqueiro que nunca responde), `coral` (Atol de Coral, jovem de um país que está afundando).

## 4. A trama

**Segredo central:** as três potências, inimigas em público, assinaram em segredo o **Protocolo Crepúsculo**: deixar o tratado vencer, encenar um incidente na 21ª noite e repartir o Estreito em três faixas. Elias descobriu e fugiu para não morrer. São **5 páginas** do Protocolo:

1. Na gaveta trancada de Elias (dia 3, garantida se você abrir a gaveta).
2. Escondida num navio da Meridiana (dias 6 a 9, achada por inspeção, acusação ou compra).
3. Anatol, se confiar em você, ou um deslize de Cassandra (dias 11 a 13).
4. Com Mirta, em troca de um favor (dias 10 a 16).
5. Com o próprio Elias, no **navio-fantasma**. Traz a assinatura de quem vendeu Véspera por dentro: **Otávio Domingos**.

**O navio-fantasma.** O mesmo navio passa quatro vezes com nomes, bandeiras e registros diferentes, sempre com a **chaminé torta**. Os nomes são anagramas de ELIAS: **Elisa** (dia 5), **Ilesa** (dia 9), **Alise** (dia 13), **Elias** (dia 17). A carta de Elias diz: "Quando eu sumir, procure-me nas letras." Nina percebe a chaminé pelo rádio. Quem inspeciona com atenção encontra pistas (sopa para um, um camarote trancado por dentro, óculos esquecidos) e por fim o próprio Elias.

**Atos**
- **Ato I, Maré (dias 1–7):** aprender o ofício, conhecer todos, primeiro Conselho.
- **Ato II, Ressaca (dias 8–14):** explosão no petroleiro boreal *Paciência*, embargos, escassez, cabo submarino cortado, segundo Conselho.
- **Ato III, Véspera (dias 15–21):** frotas no horizonte, traição, ultimato, a última noite.

**Roteiro por dia (espinha dorsal; os roteiristas dão carne)**

| Dia | História | O que ensina |
|---|---|---|
| 1 | Íris acorda você: "Você é {o novo Guardião|a nova Guardiã}. Meus pêsames." À noite, Otávio liga para dizer que não é responsável por nada | Liberar, barrar, bandeira × registro, pedágio |
| 2 | Cassandra visita com um barômetro de presente | Inspecionar, horas, calado, acusar. À noite: obras |
| 3 | A gaveta de Elias: carta e página 1. Anatol liga e propõe um lance de xadrez | O triângulo, necessidades, preços. À noite: mapa e tarifas |
| 4 | Zaira e um contrato belíssimo | Comprar a carga pelo valor declarado, armazém |
| 5 | Nina no rádio: "o da chaminé torta". Navio-fantasma: Elisa | Navios de guerra, arsenais, tensão. À noite: telefone |
| 6 | Baltazar e as horas extras. Véspera do Conselho | Transponder. À noite: a rua (povo e sussurros) |
| 7 | **Conselho I: Limite de Tonelagem** | Votação |
| 8 | O *Paciência* explode perto do canal. Quem foi? Talássia pede embargo contra Boreal | Tripulação, embargo |
| 9 | Lia quer uma entrevista: verdade ou calma. Navio-fantasma: Ilesa | |
| 10 | Mirta aparece: três navios dela em troca de uma página | Passe diplomático |
| 11 | A escassez cobra (cena muda conforme quem está em falta) | |
| 12 | O cabo submarino foi cortado. Pesqueiro suspeito | Espiões |
| 13 | Anatol confessa ou Cassandra escorrega. Navio-fantasma: Alise | |
| 14 | **Conselho II: Força Internacional de Paz** | |
| 15 | Frotas no horizonte. Estrangeiros vão embora | |
| 16 | Otávio propõe "um arranjo" | |
| 17 | Navio-fantasma: Elias. O reencontro | |
| 18 | Greve ou vigília: o povo escolhe conforme você o tratou | |
| 19 | Ultimato de uma potência | |
| 20 | A véspera da véspera: três visitas, três despedidas. Íris conta o que sabe | |
| 21 | Último turno. À noite, **a Conferência** | |

Regra de Lucas Pope que adotamos: dia com cena longa de história não traz regra complicada nova.

## 5. Um dia de jogo

1. **Manhã.** Às vezes uma cena. Depois o jornal *O Farol* (manchete que reage ao que você fez) e as **Ordens do dia**.
2. **O Estreito.** De 5 a 9 navios, 8 horas. Cada navio resolvido custa 1 hora. Inspecionar custa mais 1. Sem relógio correndo: é por turnos, dá para pensar.
3. **Relatório.** O que entrou, o que saiu, o que mudou no mundo.
4. **Noite no gabinete.** 2 ações. Telefone, mapa, obras, armazém, a rua. Apagar a luz encerra o dia.

### 5.1 Decidir sobre um navio
A ficha do navio mostra: nome, bandeira, registro, rota, carga e quantidade, valor declarado, calado, transponder, tripulação, fala do capitão. Os campos aparecem aos poucos, conforme o dia em que são ensinados.

Ações antes de saber a verdade:
- **Liberar**: cobra o pedágio (tarifa × valor declarado). A carga abastece o destino. Se havia irregularidade, vem **infração**.
- **Inspecionar** (+1 h): revela tudo.
- **Acusar** (tocar no campo suspeito da ficha): acertou, a verdade aparece de graça; errou, ofende o capitão (−2 de relação) e não pode acusar esse navio de novo.
- **Barrar**: o navio volta. Justo se havia irregularidade; ofensivo se não havia.
- **Comprar a carga**: paga exatamente o valor que o capitão declarou e fica com tudo. Quem declara de menos para fugir do pedágio perde a carga barato.

Depois de revelada uma irregularidade: **Liberar assim mesmo** (às vezes com suborno), **Multar** (passa, paga multa), **Apreender** (armas e excedentes vão para o armazém) ou **Barrar**.

### 5.2 As mentiras e as pistas

| Mentira | Campo | Pista | Desde |
|---|---|---|---|
| `bandeira_falsa` | `registro` | prefixo do registro não bate com a bandeira (TAL, BOR, MER, LIV) | dia 1 |
| `carga_oculta` | `calado` | calado medido maior que a quantidade declarada | dia 2 |
| `origem_absurda` | `carga` | potência "exportando" o que não produz | dia 3 |
| `valor_baixo` | `valor` | valor declarado bem abaixo do preço de mercado × quantidade | dia 4 |
| `apagado` | `transponder` | transponder desligado | dia 6 |
| `espiao` | `tripulacao` | gente demais para o tipo de navio (e antenas demais na cena) | dia 8 |
| `sem_pista` | nenhum | só inspeção, radar ou sussurro revelam; a fala do capitão às vezes entrega | dia 9 |

Dentro da mentira pode haver: `armas`, `mercadoria` (carga a mais), `pessoas` (refugiados ou clandestinos: dilema moral), `nada` (só papelada).

Regras de calado: cada unidade de carga vale 1 marca. Vazio (lastro) = 0. Passageiros = 1. **Em dia de tempestade todo navio leva lastro extra: +1 marca é normal** (as Ordens do dia avisam).

### 5.3 Efeitos-base (dificuldade Diplomata)

| Situação | Efeito |
|---|---|
| Liberar honesto | pedágio; estoque do destino + quantidade; relação da bandeira +1; destino +1 se estava com menos de 4 |
| Liberar com armas escondidas (sem saber) | Tensão +4, arsenal do destino +1, relação −2 com as outras duas, infração |
| Liberar bandeira falsa | multa de 25, Tensão +2 |
| Liberar valor baixo | só o pedágio perdido (aviso) |
| Liberar transponder apagado | Tensão +2, multa de 15 |
| Liberar espião | Tensão +2 e uma carta Segredo a menos, se houver; marca `espiao_passou` |
| Barrar honesto | relação da bandeira −4; destino −2 se estava com menos de 4 |
| Barrar irregular | relação −1; Tensão −1 se levava armas |
| Inspecionar honesto | relação −1 |
| Acusar e acertar | +1 acerto; nada custa |
| Multar | +30% do valor real (entre 20 e 120); relação −2; a carga chega |
| Apreender | armas ou excedente ao armazém; relação −6 com a bandeira verdadeira; Tensão −2 se eram armas |
| Comprar | −valor declarado; carga real no armazém; relação −1 (−3 se o valor era baixo) |
| Navio de guerra legal liberado | arsenal da bandeira +1; relação +1 |
| Navio de guerra legal barrado | relação −6 |
| Segundo navio de guerra da mesma potência no dia, liberado | infração: Tensão +4 |
| Navio que ficou na fila ao pôr do sol | relação −1 (−3 se de guerra) |
| Pessoas escondidas, acolhidas | Povo +3 ou −2 conforme o pão; relação −3 com a origem; carta Favor |

### 5.4 O mundo respira (toda noite)
- Cada potência consome 1 de cada bem de que precisa. Estoque de 0 a 10; começa em 6.
- Estoque: 4 ou mais **abastecida**; 2 ou 3 **apertada**; 0 ou 1 **em falta**. Em falta: relação −3, Tensão +1,5 e risco de crise.
- **Preço** de um bem = base × (1,6 − 0,1 × estoque médio das duas compradoras). Bases: Comida 80, Energia 100, Indústria 120.
- **Tensão** sobe sozinha: +1 no Ato I, +1,5 no II, +2 no III. Diferença entre arsenais ≥ 3: +1; ≥ 5: +3.
- Tarifa por potência: 5% (relação +1/dia), 10% (neutra), 20% (relação −2/dia).
- **Custeio** da Torre: 60, 80 e 100 florins por dia nos atos I, II e III.
- Povo: +1 com refeitório; −1 se o preço da Comida passar de 110; −2 se o Tesouro estiver negativo.

### 5.5 A noite
2 ações por noite. Usam ação: telefonemas, sussurros, festa, hora extra. Não usam: obras (uma por noite), armazém, tarifas.

**Telefone** (por potência): `cortesia` (relação +4, depois +2 na mesma semana), `acalmar` (Tensão −5; exige relação ≥ 40; repetir em 3 dias rende −2), `credito` (+200 agora, devolver 240 à Meridiana ou 260 às outras em 5 dias; calote: relação −15, Tensão +3), `segredo` (carta Segredo +1; relação −3 com uma rival, Tensão +1), `promessa` (por 2 dias, todo navio daquela bandeira passa sem inspeção nem barreira: cumpriu, +10; quebrou, −12).

**Armazém:** vender a uma potência que precisa (preço de mercado × 0,95; estoque +1; relação +1), doar (estoque +1; relação +4, ou +7 se em falta), distribuir Comida ao povo (Povo +4 por unidade, até 2 por noite). Armas: destruir (Tensão −2, Povo +1), vender a uma potência (+150, arsenal +1, relação +5, Tensão +3).

**A rua:** `festa` (−80 florins, Povo +7, uma vez a cada 3 dias), `sussurro` (−30 florins, marca até 2 navios mentirosos de amanhã), `hora_extra` (−40 florins, Povo −2, +1 hora amanhã).

**Obras**

| id | Nome | Área | Custo | Exige | Efeito |
|---|---|---|---|---|---|
| `holofotes` | Holofotes do Canal | Porto | 220 | | +1 hora por dia |
| `rebocador` | Segundo Rebocador | Porto | 320 | holofotes | +1 hora por dia |
| `armazem2` | Armazém Alfandegado | Porto | 180 | | capacidade 3 → 6; vendas +10% |
| `regua` | Régua Eletrônica | Torre | 150 | | calado fora do normal aparece marcado |
| `radar` | Radar de Vigia | Torre | 340 | regua | armas escondidas aparecem como "eco metálico" |
| `escuta` | Sala de Escuta | Torre | 260 | | 1 inspeção por dia sem gastar hora |
| `refeitorio` | Refeitório das Docas | Cidade | 160 | | Povo +1 por dia |
| `hospital` | Hospital do Porto | Cidade | 280 | refeitorio | perdas de Povo caem pela metade |
| `escola` | Escola Náutica Livre | Cidade | 200 | | Nações Livres +1 por dia; 1 carta Favor por semana |
| `linha_direta` | Linha Direta | Diplomacia | 240 | | +1 ação por noite |
| `arquivo` | Arquivo Diplomático | Diplomacia | 220 | | +1 jogada no Conselho; Segredo vale +1 |
| `bateria` | Bateria Costeira | Defesa | 360 | | perdas de relação −25%; Tensão diária −1 |

As obras aparecem na paisagem do Estreito.

### 5.6 O Conselho (dias 7 e 14)
Nove delegados: três embaixadores, cinco Nações Livres e Véspera (Otávio, que vota conforme o Povo). Cada um tem uma posição de −3 (contra) a +3 (a favor). Você escolhe o lado que vai defender e joga cartas para mover delegados. 4 jogadas. Depois, votam um a um.

Cartas: `favor` (+1; +2 nas Nações Livres), `segredo` (+2; relação −5 com o chantageado), `ouro` (60 florins: +1; +2 em quem gosta de ouro), `promessa` (+2; cria compromisso: a relação cai 6 daqui a 4 dias, a menos que ela já esteja em 60 ou mais). Cada delegado tem uma preferência; carta preferida vale +1 extra.

- **Limite de Tonelagem** (dia 7). Aprovado: no máximo 1 navio de guerra por dia no total; arsenais crescem devagar. Rejeitado: sem limite; mais navios de guerra; Tensão +5.
- **Força Internacional de Paz** (dia 14). Aprovado: Tensão −15, Povo −8, cada potência ganha presença (Neutralidade fica mais difícil na Conferência). Rejeitado: Tensão +5, Povo +5.

### 5.7 A Conferência (noite 21)
Você escolhe o **projeto** que vai defender, entre os que destravou:

| id | Projeto | Exige |
|---|---|---|
| `neutralidade` | Renovar o tratado | sempre |
| `liga` | Liga dos Estreitos: revelar o Protocolo ao mundo | 4 páginas ou mais |
| `protetorado_tal/bor/mer` | Virar protetorado | relação ≥ 70 com a potência |
| `porto_livre` | Porto sem bandeira | relação `sem` ≥ 65 |
| `mar_fechado` | Fechar o canal para sempre | marca `cargas_do_canal` |

Um **discurso** (Medo, Interesse ou Princípio) move os votos conforme o que você construiu: Medo rende com Tensão alta; Interesse rende com o mundo abastecido; Princípio rende com Povo alto e poucos erros. Depois, 6 jogadas de cartas. Maioria simples aprova. `mar_fechado` não precisa de votos: precisa de coragem.

### 5.8 Finais (14)
Derrotas durante a partida: `guerra` (Tensão 100), `falencia` (3 noites seguidas no vermelho), `revolta` (Povo 0), `ocupacao_tal`, `ocupacao_bor`, `ocupacao_mer` (relação 0).
Desfechos da Conferência: `neutralidade`, `liga` (final verdadeiro: centenas de barquinhos das Nações Livres enchem o canal de luzes), `protetorado_tal`, `protetorado_bor`, `protetorado_mer`, `porto_livre`, `mar_fechado`, `partilha` (perdeu a votação e ninguém o segurou).

Justiça: antes de cada derrota há uma **cena de crise** com uma última chance (Tensão ≥ 85, Povo ≤ 12, relação ≤ 12, Tesouro negativo). Nunca se perde de surpresa.

### 5.9 Dificuldades
- **História**: Tensão diária × 0,6, perdas × 0,75, 300 florins, 9 horas, campos suspeitos ganham um leve destaque.
- **Diplomata**: o padrão. 200 florins, 8 horas.
- **Véspera**: Tensão × 1,3, perdas × 1,15, 150 florins, custeio + 20%.

## 6. Barras e números iniciais
Tudo que é barra vai de 0 a 100. Povo 60, Tensão 15, relações: tal 50, bor 50, mer 50, liv 50, sem 35. Arsenais 3, 3, 3 (0 a 10).

## 7. Por que rejogar
Final verdadeiro escondido na atenção, 14 finais na galeria, conquistas, Almanaque com 33 fatos reais destravados jogando, eventos sorteados, três dificuldades.

## 8. O que NÃO fazemos
Sem anúncios, sem compras, sem cronômetro, sem conta, sem dados coletados. Sem violência gráfica. Sem países reais na ficção.
