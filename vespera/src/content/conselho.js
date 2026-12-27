// Conselho (dias 7 e 14) e Conferência (dia 21). Posições de −3 a +3; as regras estão no GDD, seção 5.7.
export const DELEGADOS = [
  { id: 'tal', nome: 'Cassandra Pelágio', pais: 'Talássia', pot: 'tal', retrato: 'cassandra', gosta: 'segredo', frase: 'Voto conforme o vento. O vento é nosso.' },
  { id: 'bor', nome: 'Anatol Geada', pais: 'União Boreal', pot: 'bor', retrato: 'anatol', gosta: 'promessa', frase: 'Já votei com fome. Voto melhor depois do jantar.' },
  { id: 'mer', nome: 'Zaira Solano', pais: 'Meridiana', pot: 'mer', retrato: 'zaira', gosta: 'ouro', frase: 'Tudo se negocia. Até este silêncio.' },
  { id: 'cardume', nome: 'Zoraide Tainha', pais: 'Ilhas Cardume', pot: 'liv', retrato: 'cardume', gosta: 'favor', frase: 'Diga logo. Tenho rede na água.' },
  { id: 'salina', nome: 'Duque Fulgêncio Nono', pais: 'Ducado de Salina', pot: 'liv', retrato: 'salina', gosta: 'ouro', frase: 'Um duque não se vende. Empresta-se, a prazo.' },
  { id: 'pomar', nome: 'Amélia Macieira', pais: 'República de Pomar', pot: 'liv', retrato: 'pomar', gosta: 'promessa', frase: 'Voto pensando em quem vai colher. Essa gente ainda nem nasceu.' },
  { id: 'vidro', nome: 'Tácito Cristal', pais: 'Cantão de Vidro', pot: 'liv', retrato: 'vidro', gosta: 'segredo', frase: 'Não confirmo que ouvi a pergunta.' },
  { id: 'coral', nome: 'Caio Baixamar', pais: 'Atol de Coral', pot: 'liv', retrato: 'coral', gosta: 'favor', frase: 'Meu país inteiro cabe neste salão. Na maré baixa, sobra cadeira.' },
  { id: 'ves', nome: 'Otávio Domingos', pais: 'Véspera', pot: 'ves', retrato: 'otavio', gosta: 'favor', frase: 'Voto com o povo. Alguém sabe o que o povo quer? Depressa.' },
];

export const RESOLUCOES = {
  tonelagem: {
    dia: 7, titulo: 'Limite de Tonelagem',
    texto: 'Um único navio de guerra por dia no canal, somando todas as bandeiras.',
    vies: { tal: -2, bor: 1, mer: 0, cardume: 1, salina: -1, pomar: 2, vidro: -1, coral: 1, ves: 0 },
    ajustes: [
      { quando: { flag: 'liv_zoraide' }, delegado: 'cardume', soma: 1 },
      { quando: { flag: 'liv_caio' }, delegado: 'coral', soma: 1 },
    ],
    sim: {
      resumo: 'Só um navio de guerra por dia. Talássia se irrita, as Nações Livres respiram.',
      efeitos: { flag: 'tonelagem_sim', 'rel.tal': -2, 'rel.liv': 3 },
      falas: [
        { quem: 'cassandra', humor: 'serio', texto: 'Talássia respeita o resultado. E vai respeitá-lo de perto.' },
        { quem: 'cardume', humor: 'feliz', texto: 'Um por dia. Dá pra pescar entre um e outro.' },
      ],
    },
    nao: {
      resumo: 'Sem limite: mais navios de guerra na fila e tensão mais alta. Talássia agradece.',
      efeitos: { flag: 'tonelagem_nao', tensao: 5, 'rel.tal': 2 },
      falas: [
        { quem: 'cassandra', humor: 'feliz', texto: 'O mar agradece. O nosso, principalmente.' },
        { quem: 'coral', humor: 'triste', texto: 'Cada navio desses faz uma onda. A minha rua mede as ondas.' },
      ],
    },
  },
  forca_paz: {
    dia: 14, titulo: 'Força de Paz',
    texto: 'Soldados das três potências passam a dormir em Véspera, para nossa proteção. O texto não diz contra quem.',
    vies: { tal: 2, bor: 1, mer: 2, cardume: -1, salina: 0, pomar: -2, vidro: 1, coral: -1, ves: 0 },
    ajustes: [
      { quando: { flag: 'cabo_mostrado' }, delegado: 'cardume', soma: -1 },
      { quando: { flag: 'cabo_mostrado' }, delegado: 'vidro', soma: -1 },
    ],
    sim: {
      resumo: 'A tensão cai bastante. O Povo não gosta de quartel, e os soldados ficam.',
      efeitos: { flag: 'forca_sim', tensao: -15, povo: -8, 'rel.tal': 2, 'rel.bor': 2, 'rel.mer': 2, 'rel.liv': -3 },
      falas: [
        { quem: 'otavio', humor: 'feliz', texto: 'Trezentos hóspedes armados! Vai ser ótimo para a hotelaria.' },
        { quem: 'pomar', humor: 'triste', texto: 'Vão acampar em cima das minhas mudas.' },
      ],
    },
    nao: {
      resumo: 'Véspera continua sem tropas. O Povo comemora, e a tensão sobe.',
      efeitos: { flag: 'forca_nao', tensao: 5, povo: 5, 'rel.liv': 3 },
      falas: [
        { quem: 'zaira', humor: 'neutro', texto: 'Uma pena. O orçamento já estava impresso.' },
        { quem: 'coral', humor: 'feliz', texto: 'Hoje eu durmo. Obrigado.' },
      ],
    },
  },
};

// O que se plantou nas visitas do dia 20, e antes, aparece aqui. Vale para os três futuros sem dono.
const AMIZADES = [
  { quando: { ou: [{ flag: 'cassandra_hesita' }, { flag: 'barometro_do_pai' }] }, delegado: 'tal', soma: 1 },
  { quando: { flag: 'empate' }, delegado: 'bor', soma: 1 },
  { quando: { ou: [{ flag: 'zaira_palavra' }, { flag: 'contrato_rasgado' }] }, delegado: 'mer', soma: 1 },
  { quando: { flag: 'contrato_assinado', semFlag: 'contrato_rasgado' }, delegado: 'mer', soma: -1 },
  { quando: { flag: 'otavio_perdoado' }, delegado: 'ves', soma: 2 },
  { quando: { flag: 'otavio_exposto' }, delegado: 'ves', soma: 1 },
  { quando: { ou: [{ flag: 'liv_caio' }, { flag: 'coral_abrigo' }] }, delegado: 'coral', soma: 1 },
  { quando: { ou: [{ flag: 'liv_zoraide' }, { flag: 'cabo_mostrado' }] }, delegado: 'cardume', soma: 1 },
  { quando: { flag: 'liv_duque' }, delegado: 'salina', soma: 1 },
];

export const PROJETOS = {
  neutralidade: {
    titulo: 'Renovar o tratado',
    texto: 'Mais cinquenta anos de Corrente neutra. Todos passam, ninguém manda, ninguém sai contente.',
    vies: { tal: -1, bor: -1, mer: -1, cardume: 1, salina: 0, pomar: 1, vidro: 0, coral: 1, ves: 1 },
    ajustes: [
      ...AMIZADES,
      // Com os soldados já alojados aqui, duas das potências têm menos pressa em assinar.
      { quando: { flag: 'forca_sim' }, delegado: 'tal', soma: -1 },
      { quando: { flag: 'forca_sim' }, delegado: 'mer', soma: -1 },
    ],
  },
  liga: {
    titulo: 'Ler o Protocolo em voz alta',
    texto: 'Mostrar ao mundo as folhas do Protocolo e entregar a guarda do canal a todos os países que dependem dele.',
    vies: { tal: -2, bor: -2, mer: -2, cardume: 2, salina: 1, pomar: 2, vidro: 0, coral: 3, ves: 0 },
    ajustes: [...AMIZADES, { quando: { flag: 'lia_pronta' }, delegado: 'vidro', soma: 1 }],
    exige: { min: { paginas: 4 } }, bloqueio: 'Faltam provas. São precisas quatro folhas do Protocolo.',
  },
  protetorado_tal: {
    titulo: 'Entregar a Torre a Talássia',
    texto: 'A maior marinha do mundo cuida do canal. Haverá ordem, bandeira azul e hora de recolher.',
    vies: { tal: 3, bor: -2, mer: -2, cardume: 0, salina: 1, pomar: -1, vidro: 0, coral: 0, ves: 0 },
    exige: { min: { 'rel.tal': 70 } }, bloqueio: 'Talássia só aceita isso de amigos: relação 70.',
  },
  protetorado_bor: {
    titulo: 'Entregar a Torre à Boreal',
    texto: 'A União protege o canal e promete inverno curto. O inverno também é ela quem marca.',
    vies: { tal: -2, bor: 3, mer: -2, cardume: 0, salina: 0, pomar: 0, vidro: 0, coral: 0, ves: 0 },
    exige: { min: { 'rel.bor': 70 } }, bloqueio: 'A Boreal só aceita isso de amigos: relação 70.',
  },
  protetorado_mer: {
    titulo: 'Entregar a Torre à Meridiana',
    texto: 'Arrendar o canal por noventa e nove anos. Eles cuidam de tudo, inclusive de nós.',
    vies: { tal: -2, bor: -2, mer: 3, cardume: 0, salina: 1, pomar: -1, vidro: 1, coral: 0, ves: 0 },
    exige: { min: { 'rel.mer': 70 } }, bloqueio: 'A Meridiana só aceita isso de amigos: relação 70.',
  },
  porto_livre: {
    titulo: 'Baixar todas as bandeiras',
    texto: 'Nenhum dono, nenhum pedágio, nenhuma pergunta. Quem chega, passa. Os de Mirta garantem.',
    vies: { tal: -1, bor: -1, mer: 0, cardume: 1, salina: 1, pomar: 0, vidro: 1, coral: 1, ves: 0 },
    ajustes: [...AMIZADES, { quando: { flag: 'mirta_fica' }, delegado: 'cardume', soma: 1 }],
    exige: { min: { 'rel.sem': 65 } }, bloqueio: 'Os Sem-Bandeira ainda não garantem nada: relação 65.',
  },
  mar_fechado: {
    titulo: 'Girar a chave',
    texto: 'Usar o que Elias carregou por vinte anos. O canal desaparece debaixo da pedra. Não precisa de votos.',
    vies: {},
    exige: { flag: 'cargas_do_canal' }, bloqueio: 'Há uma saída de que ninguém lhe falou.',
  },
};

export const ARGUMENTOS = [
  {
    id: 'medo', titulo: 'Medo',
    texto: 'Contar as frotas que estão no fundo do canal e as que estão na porta. Funciona com quem já está assustado.',
    forte: 'Ninguém olha para você. Todos olham para a janela.',
    fraco: 'Pouca gente se assusta, e nem toda gosta de ter se assustado.',
  },
  {
    id: 'interesse', titulo: 'Interesse',
    texto: 'Dizer quanto custa um dia sem canal, em pão, luz e peça. Funciona se as capitais estão abastecidas.',
    forte: 'Zaira para de escrever e confere a sua conta. Está certa.',
    fraco: 'As contas não fecham para quem já está sem pão. Metade da sala guarda o lápis.',
  },
  {
    id: 'principio', titulo: 'Princípio',
    texto: 'Falar da palavra dada e de quem acorda cedo para cumpri-la. Funciona se o Povo está com você.',
    forte: 'Da praça sobe um rumor. São eles. Vieram ouvir.',
    fraco: 'Você fala do povo. A praça, lá embaixo, está quase vazia, e a sala repara.',
  },
];

export const FALAS_VOTO = {
  tal: {
    sim: ['Talássia vota sim. Anotem a hora.', 'Sim. O vento mudou. Acontece.'],
    nao: ['Não. Com todo o carinho.', 'Talássia vota não e deseja boa noite.'],
    neutro: ['Talássia se abstém. É assim que a gente grita.', 'Engasguei. Podem pular a minha vez.'],
  },
  bor: {
    sim: ['Sim. Antes que esfrie.', 'Voto sim. Vou ter de explicar em casa. Que bom ter casa.'],
    nao: ['Voto não. Já votei pior, com mais fome.', 'Não. Leio o que me mandaram ler.'],
    neutro: ['A Boreal não se mexe. Às vezes é o melhor lance.', 'Perdi a folha com o meu voto. Que inverno desorganizado.'],
  },
  mer: {
    sim: ['Sim. Mando a fatura depois.', 'Sim. Refiz a conta três vezes, procurando um não.'],
    nao: ['Não. Os números não deixam.', 'Não. É pessoal, mas vou lançar como despesa.'],
    neutro: ['A Meridiana aguarda uma proposta melhor.', 'Abstenção. É grátis.'],
  },
  cardume: {
    sim: ['Sim. E andem logo, que a maré vira.', 'Sim. Assino com o polegar, que a mão está cheirando a peixe.'],
    nao: ['Não. Isso cheira a três dias fora do gelo.', 'Não. E tenho dito, que é menos do que os outros.'],
    neutro: ['Deixo passar. Nem tudo é peixe.', 'Ainda estou puxando essa rede.'],
  },
  salina: {
    sim: ['O ducado diz sim, de pé.', 'Sim! Que conste em ata o gesto da minha mão esquerda.'],
    nao: ['Não. E com que dor na minha pessoa.', 'O ducado recusa. Com reverência.'],
    neutro: ['O ducado levanta uma sobrancelha. Nada mais.', 'O ducado consulta os antepassados. Eles também divergem.'],
  },
  pomar: {
    sim: ['Sim. Vai demorar para dar fruto, mas sim.', 'Sim. Isto eu planto no meu quintal.'],
    nao: ['Não. Isso não cresce em lugar nenhum.', 'Não. Já vi essa praga antes.'],
    neutro: ['Preciso ver a raiz disso.', 'Ainda está verde. Não colho.'],
  },
  vidro: {
    sim: ['Não nego.', 'O Cantão não se opõe a ser contado como sim.'],
    nao: ['Não confirmo.', 'Não. E esta frase é sigilosa.'],
    neutro: ['O Cantão não estava na sala.', 'Tenho uma opinião. Está num cofre.'],
  },
  coral: {
    sim: ['Sim. Enquanto há onde ficar de pé.', 'Sim! Desculpe. Sim.'],
    nao: ['Não. Para nos afogar, a maré já basta.', 'Não. Hoje eu digo não.'],
    neutro: ['Meu país ainda está discutindo. Somos poucos, mas teimosos.', 'Não sei. É a primeira vez que me deixam dizer isso num microfone.'],
  },
  ves: {
    sim: ['Sim. …Disse. Já disse.', 'Voto sim, com o povo, que está ali embaixo olhando.'],
    nao: ['Não. Mas digam que hesitei.', 'Não. Foi o que me pediram para… foi o que decidi.'],
    neutro: ['Véspera está com todos. Igualmente. De longe.', 'Eu me abstenho, com firmeza.'],
  },
};
