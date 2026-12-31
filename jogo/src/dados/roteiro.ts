/**
 * Todo o texto da história. Cada fala é uma lista de linhas: a próxima linha
 * entra depois que a anterior teve tempo de ser lida, e as piadas e os golpes
 * dependem dessa pausa.
 */
export const FALAS = {
  // Prólogo
  pro1: ["No dia em que o Vô Bento não acordou,", "o vento também não."],
  pro2: [
    "As pipas caíram todas de uma vez.",
    "Ficou um silêncio de domingo sem almoço.",
  ],
  pro3: [
    "Na mesa tinha uma pipa começada.",
    "Era pra mim. Faltava a rabiola.",
  ],
  pro4: ["Vô dizia que pipa sem rabiola não voa.", "Só cai mais bonito."],
  pro5: [
    "Da mão dele saía uma linha vermelha.",
    "Passava pela porta e sumia nas dunas.",
    "Fui atrás.",
  ],

  // 1. Lençóis
  len_agulha: [
    "Vó Luzia costurava, ele empinava.",
    "Em casa, linha nunca faltou.",
  ],
  len_lencol: [
    "A primeira pipa do Vô foi um lençol.",
    "A mãe dele procurou aquele lençol por três dias.",
    "Achou no céu.",
  ],
  len_mao: [
    "Quando ele me ensinou, minha mão tremia.",
    "“Pode soltar, Tiê. Eu seguro daqui.”",
  ],
  len_assobio: ["Vô dizia que vento atende por assobio."],
  len_codigo: [
    "A gente tinha um código.",
    "Dois puxõezinhos na linha: tô aqui.",
  ],
  len_no: [
    "Nó, ele desatava qualquer um.",
    "Linha, rede, cadarço, briga de família.",
  ],
  len_fim: ["O vento das dunas lembrou o caminho."],
  len_oculto1: ["Eu tinha medo de altura.", "Ele também. Só me contou depois."],
  len_oculto2: [
    "Ele guardava areia num vidro de café.",
    "Dizia que era pra não esquecer o chão.",
  ],

  // 2. Maré
  mar_chega: ["No mar, as ondas tinham parado no meio do caminho."],
  mar_vela: [
    "Vô foi pescador por onze anos e nunca gostou de peixe.",
    "Gostava era de ver a vela encher.",
  ],
  mar_arraia: [
    "Arraia é bicho e é pipa.",
    "O Vô jurava que era a mesma coisa.",
  ],
  mar_luzia: [
    "A Vó Luzia remendava vela na beira da praia.",
    "Ele rasgava de propósito.",
  ],
  mar_casorio: [
    "Casaram num sábado de maré baixa,",
    "porque o padre não sabia nadar.",
  ],
  mar_no: ["Tem nó que se aperta sozinho,", "de tanto ninguém mexer."],
  mar_fim: ["O farol voltou a procurar os barcos."],
  mar_oculto1: ["O mar devolve quase tudo, ele dizia.", "É só ter paciência de praia."],
  mar_oculto2: [
    "Uma vez ele perdeu a aliança na água.",
    "Pescou o peixe certo quatro anos depois.",
    "Ninguém acredita. Eu acredito.",
  ],

  // 3. Retalhos
  ret_chega: [
    "Depois eles subiram o morro com um berço,",
    "um fogão e a máquina de costura.",
  ],
  ret_colcha: [
    "Roupa que não servia mais virava colcha.",
    "A Vó costurava a família inteira num pano só.",
  ],
  ret_lanterna: [
    "Quando acabava a luz, Vô amarrava uma lanterna na pipa.",
    "A rua toda dormia olhando.",
  ],
  ret_laje: [
    "Minha mãe aprendeu a andar em cima da laje,",
    "amarrada na cintura dele por uma linha.",
  ],
  ret_cerol: [
    "Cerol é vidro na linha. Corta a pipa dos outros.",
    "Vô nunca usou. Dizia que céu não é lugar de briga.",
  ],
  ret_torre: ["Quem corta também se enrola."],
  ret_fim: ["A luz voltou.", "Ninguém quis apagar as lanternas."],
  ret_oculto1: [
    "Ele consertava rádio, ventilador e coração de vizinha.",
    "Cobrava em café.",
  ],
  ret_oculto2: [
    "Na parede da sala tinha a altura de todo mundo, a lápis.",
    "A dele ia diminuindo.",
  ],

  // 4. Mata
  mat_chega: ["A Vó Luzia foi embora num agosto."],
  mat_ano: ["Naquele ano o Vô não fez nenhuma pipa."],
  mat_gaveta: [
    "Guardou a linha toda numa gaveta.",
    "Linha guardada dá nó sozinha.",
  ],
  mat_choro: [
    "Só uma vez viram ele chorar:",
    "sentado no chão, tentando desatar.",
  ],
  mat_afrouxa: ["“Nó não se puxa, Tiê.", "Nó se afrouxa.”"],
  mat_nasci: [
    "Aí eu nasci, e chorava sem parar.",
    "Ele abriu a gaveta, desatou um metro de linha",
    "e fez uma pipa do tamanho da minha mão.",
  ],
  mat_palavra: [
    "Minha primeira palavra foi o nome dele.",
    "Saiu errado.",
    "Eu queria dizer Bento.",
    "Eu disse: Vento.",
  ],
  mat_oculto1: [
    "Por muito tempo ele pôs dois pratos na mesa.",
    "Dizia que era distração.",
  ],
  mat_oculto2: ["O cheiro dela morava na caixa de costura.", "Eu abria só um pouquinho, pra durar."],

  // 5. Nó
  no_chega: ["Aqui não venta."],
  no_perde: ["Uma por uma, as fitas foram apagando."],
  no_assobiei: ["Assobiei."],
  no_denovo: ["Assobiei de novo."],
  no_chamei: ["Vô?"],
  no_vento: ["Vô Vento?"],
  no_mao: ["Segui a linha até o fim.", "Na outra ponta estava a minha mão."],
  no_puxa: ["Quanto mais eu puxava, mais apertava."],
  no_dica: ["Nó não se puxa."],
  no_nos: ["O nó éramos nós."],

  // 6. Sopro
  sop_voa: [
    "Ele voava do jeito que falava:",
    "devagar, e rindo no meio.",
  ],
  sop_rabiola: [
    "A rabiola estava pronta.",
    "Lençol, vela, vestido, linha.",
    "A vida dele inteira, voando atrás de mim.",
  ],
  sop_puxoes: ["Ele deu dois puxõezinhos na linha."],
  sop_sempressa: ["Sem pressa."],
  sop_voz: ["“Pode soltar, Tiê. Eu seguro daqui.”"],

  // Epílogo
  epi_janela: [
    "Naquela manhã a janela abriu sozinha.",
    "A cortina encheu feito vela.",
  ],
  epi_foi: ["O Vô Bento tinha ido.", "O vento tinha voltado."],
  epi_pergunta: ["— Vó, de onde vem o vento?"],
  epi_resposta: ["— De quem a gente soltou."],
} as const satisfies Record<string, readonly string[]>;

export type IdFala = keyof typeof FALAS;

/** Tempo até a linha seguinte entrar, em segundos. */
export const tempoLinha = (texto: string): number => 1 + texto.length * 0.052;

export const duracaoFala = (id: IdFala): number =>
  FALAS[id].reduce((soma: number, l: string) => soma + tempoLinha(l), 1.3);

/** Nome de cada retalho, mostrado na caixa de costura. */
export const RETALHOS: Record<string, { nome: string; fala: IdFala }> = {
  len_lencol: { nome: "Lençol de linho", fala: "len_lencol" },
  len_mao: { nome: "Manga da minha camisa", fala: "len_mao" },
  len_codigo: { nome: "Bolso do macacão dele", fala: "len_codigo" },
  len_oculto1: { nome: "Lenço de nariz", fala: "len_oculto1" },
  len_oculto2: { nome: "Coador de café", fala: "len_oculto2" },
  mar_vela: { nome: "Vela remendada", fala: "mar_vela" },
  mar_luzia: { nome: "Avental da Vó", fala: "mar_luzia" },
  mar_casorio: { nome: "Barra do vestido de noiva", fala: "mar_casorio" },
  mar_oculto1: { nome: "Rede de pesca", fala: "mar_oculto1" },
  mar_oculto2: { nome: "Forro do paletó", fala: "mar_oculto2" },
  ret_colcha: { nome: "Quadrado de chita", fala: "ret_colcha" },
  ret_lanterna: { nome: "Papel da lanterna", fala: "ret_lanterna" },
  ret_laje: { nome: "Vestido da minha mãe", fala: "ret_laje" },
  ret_oculto1: { nome: "Flanela de oficina", fala: "ret_oculto1" },
  ret_oculto2: { nome: "Cortina da sala", fala: "ret_oculto2" },
  mat_gaveta: { nome: "Forro da gaveta", fala: "mat_gaveta" },
  mat_choro: { nome: "Lenço do agosto", fala: "mat_choro" },
  mat_nasci: { nome: "Manta de bebê", fala: "mat_nasci" },
  mat_oculto1: { nome: "Toalha de mesa", fala: "mat_oculto1" },
  mat_oculto2: { nome: "Almofada de alfinete", fala: "mat_oculto2" },
};

/** Pipas perdidas: cada canto do Brasil chama de um jeito. */
export const PIPAS: Record<
  string,
  { nome: string; onde: string; cores: [string, string, string] }
> = {
  remendo: {
    nome: "Remendo",
    onde: "A pipa que o Vô deixou começada.",
    cores: ["#f3e6cf", "#c81e2b", "#e9b44c"],
  },
  papagaio: {
    nome: "Papagaio",
    onde: "É como se fala em boa parte de Minas e do Norte.",
    cores: ["#2f9e5b", "#f2c230", "#d6322d"],
  },
  pandorga: {
    nome: "Pandorga",
    onde: "É como se fala no Rio Grande do Sul.",
    cores: ["#7a1f3d", "#f1e3c6", "#2d6a4f"],
  },
  arraia: {
    nome: "Arraia",
    onde: "É como se fala na Bahia.",
    cores: ["#1d3f8f", "#f5f0e1", "#e4572e"],
  },
  raia: {
    nome: "Raia",
    onde: "É como se fala no norte do Paraná.",
    cores: ["#e4572e", "#ffd166", "#1b1b3a"],
  },
  quadrado: {
    nome: "Quadrado",
    onde: "É como se fala no litoral de São Paulo.",
    cores: ["#118ab2", "#f8f4e8", "#073b4c"],
  },
  cafifa: {
    nome: "Cafifa",
    onde: "É como se fala em Niterói.",
    cores: ["#ef476f", "#fff1d0", "#26547c"],
  },
  curica: {
    nome: "Curica",
    onde: "É como se fala no Amazonas.",
    cores: ["#0b6e4f", "#9bd770", "#fa9f42"],
  },
  pepeta: {
    nome: "Pepeta",
    onde: "É como se fala no Acre.",
    cores: ["#5f0f40", "#fb8b24", "#e9d8a6"],
  },
  morcego: {
    nome: "Morcego",
    onde: "Modelo preto, de papel fino, que some no céu da noite.",
    cores: ["#22223b", "#9a8c98", "#c9ada7"],
  },
  lencol: {
    nome: "Lençol",
    onde: "A primeira do Vô. A mãe dele perdoou.",
    cores: ["#fdfbf5", "#e6ddc9", "#8fb8d6"],
  },
};
