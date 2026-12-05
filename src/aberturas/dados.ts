// Conteúdo das aberturas: lances (notação SAN) + explicação de cada um.
// "voce" diz qual lado o aluno joga, pra marcar "SUA JOGADA" na tela.

export type Seta = [string, string];

export type Passo = {
  san: string;
  texto: string;
  setas?: Seta[];
  marcas?: string[];
};

export type Abertura = {
  nome: string;
  voce: "w" | "b";
  porque: string;
  passos: Passo[];
  objetivos: string[];
  dica: string;
};

export const ITALIANA: Abertura = {
  nome: "Abertura Italiana",
  voce: "w",
  porque: "Simples, natural e já mira no ponto fraco do rei preto (f7).",
  passos: [
    { san: "e4", texto: "Peão do rei 2 casas: toma o centro e libera a dama e o bispo.", setas: [["e4", "d5"], ["e4", "f5"]] },
    { san: "e5", texto: "O adversário também briga pelo centro." },
    { san: "Nf3", texto: "Cavalo em f3: desenvolve E ataca o peão de e5.", setas: [["f3", "e5"]] },
    { san: "Nc6", texto: "As pretas defendem o peão com o cavalo." },
    { san: "Bc4", texto: "O bispo mira em f7: a casa mais fraca das pretas, só o rei defende ela.", setas: [["c4", "f7"]], marcas: ["f7"] },
    { san: "Bc5", texto: "As pretas copiam: o bispo delas mira no teu f2.", setas: [["c5", "f2"]] },
    { san: "c3", texto: "Prepara o d4 pra dominar o centro de vez.", setas: [["c3", "d4"]] },
    { san: "Nf6", texto: "As pretas atacam teu peão de e4.", setas: [["f6", "e4"]] },
    { san: "d3", texto: "Defende o e4 com calma. Estrutura sólida, sem pressa.", setas: [["d3", "e4"]] },
    { san: "d6", texto: "As pretas também jogam sólido." },
    { san: "O-O", texto: "ROQUE! Rei seguro e torre no jogo. Faça isso cedo, SEMPRE." },
    { san: "O-O", texto: "As pretas rocam também." },
    { san: "Re1", texto: "Torre apoia o e4. Depois: h3, Nbd2 e, na hora certa, d4!", setas: [["e1", "e4"], ["d3", "d4"]] },
  ],
  objetivos: [
    "Controlar o centro com e4 (e depois d4)",
    "Tirar cavalos e bispos antes da dama",
    "Rocar cedo, até o lance 6–8",
    "Pressionar f7, o ponto fraco das pretas",
  ],
  dica: "Não mexa a mesma peça 2 vezes na abertura sem motivo.",
};

export const LONDRES: Abertura = {
  nome: "Sistema Londres",
  voce: "w",
  porque: "Você monta a mesma estrutura contra quase tudo. Decora uma vez e pronto.",
  passos: [
    { san: "d4", texto: "Peão da dama 2 casas: controla o centro (e5 e c5).", setas: [["d4", "e5"], ["d4", "c5"]] },
    { san: "d5", texto: "As pretas seguram o centro." },
    { san: "Bf4", texto: "A marca da Londres: o bispo SAI ANTES do e3, senão fica preso.", setas: [["f4", "c7"]] },
    { san: "Nf6", texto: "As pretas desenvolvem o cavalo." },
    { san: "e3", texto: "Agora sim: e3 segura o d4 e libera o outro bispo.", setas: [["e3", "d4"]] },
    { san: "e6", texto: "As pretas abrem caminho pro bispo delas." },
    { san: "Nf3", texto: "Cavalo controla e5 e protege o rei.", setas: [["f3", "e5"]] },
    { san: "c5", texto: "As pretas atacam teu centro.", setas: [["c5", "d4"]] },
    { san: "c3", texto: "Pirâmide c3–d4–e3: um centro de pedra.", marcas: ["c3", "d4", "e3"] },
    { san: "Nc6", texto: "Mais pressão em d4 — mas ele tá bem defendido." },
    { san: "Nbd2", texto: "Cavalo vai pra d2 (o c3 é a casa do peão).", setas: [["d2", "e4"]] },
    { san: "Bd6", texto: "As pretas querem trocar teu bispo bom.", setas: [["d6", "f4"]] },
    { san: "Bg3", texto: "Recua o bispo. Se trocarem em g3, você toma com o peão h e abre a coluna h." },
    { san: "O-O", texto: "As pretas rocam." },
    { san: "Bd3", texto: "Bispo mira o h7, bem em frente ao rei preto.", setas: [["d3", "h7"]], marcas: ["h7"] },
    { san: "Qe7", texto: "As pretas continuam desenvolvendo." },
    { san: "O-O", texto: "ROQUE! Agora o plano: Ne5, Qf3 e ataque no lado do rei." , setas: [["f3", "e5"]] },
  ],
  objetivos: [
    "Sempre a mesma estrutura: d4, Bf4, e3, Nf3, c3",
    "Bispo em f4 ANTES de jogar e3",
    "Pirâmide c3–d4–e3 = centro sólido",
    "Rocar e atacar o rei: Ne5, Qf3, Bd3",
  ],
  dica: "Se o bispo for atacado por Nh5, recue pra g3 e siga o plano.",
};

export const CONTRA_PASTOR: Abertura = {
  nome: "Defesa contra o Mate do Pastor",
  voce: "b",
  porque: "No 200–500 todo mundo tenta. Aprenda a defender e PUNIR.",
  passos: [
    { san: "e4", texto: "As brancas abrem com o peão do rei." },
    { san: "e5", texto: "Responda igual: e5 briga pelo centro." },
    { san: "Qh5", texto: "Dama cedo! Ela ataca o e5 e sonha com o f7.", setas: [["h5", "f7"], ["h5", "e5"]], marcas: ["f7"] },
    { san: "Nc6", texto: "Defenda o e5 com o cavalo. NÃO jogue g6 ainda: o peão de e5 cai com xeque!", setas: [["c6", "e5"]] },
    { san: "Bc4", texto: "Agora a ameaça é Qxf7# — MATE!", setas: [["c4", "f7"], ["h5", "f7"]], marcas: ["f7"] },
    { san: "g6", texto: "g6! Expulsa a dama e bloqueia o ataque.", setas: [["g6", "h5"]] },
    { san: "Qf3", texto: "A dama volta pra mirar o f7 de novo.", setas: [["f3", "f7"]], marcas: ["f7"] },
    { san: "Nf6", texto: "Nf6! Bloqueia a dama E desenvolve. Ameaça resolvida.", marcas: ["f6"] },
    { san: "Ne2", texto: "As brancas tentam se desenvolver." },
    { san: "Bg7", texto: "Bispo no g7 deixa o caminho livre pro roque." },
    { san: "Nbc3", texto: "As brancas tiram o outro cavalo." },
    { san: "O-O", texto: "ROCOU! Você tá MELHOR: a dama saiu cedo e vai levar chute com ganho de tempo." },
  ],
  objetivos: [
    "Todo lance: pergunte \"o que ele ameaça?\"",
    "Fique de olho no f7 (e no f2 se for de brancas)",
    "Defenda o e5 ANTES de jogar g6",
    "Chute a dama enquanto desenvolve peças",
  ],
  dica: "Dama do adversário saiu cedo? Ótimo: cada ataque nela é um lance grátis pra você.",
};

export const GAMBITO_RECUSADO: Abertura = {
  nome: "Gambito da Dama Recusado",
  voce: "b",
  porque: "Resposta sólida contra 1.d4: um muro no centro e roque rápido.",
  passos: [
    { san: "d4", texto: "As brancas abrem com o peão da dama." },
    { san: "d5", texto: "Copie: d5 segura o centro." },
    { san: "c4", texto: "O Gambito da Dama: oferece o peão de c4.", setas: [["d5", "c4"]] },
    { san: "e6", texto: "Recuse com e6: o d5 fica protegido e o bispo de f8 é liberado.", setas: [["e6", "d5"], ["f8", "c5"]] },
    { san: "Nc3", texto: "Mais pressão no teu d5.", setas: [["c3", "d5"]] },
    { san: "Nf6", texto: "Cavalo defende o d5 e protege o rei.", setas: [["f6", "d5"]] },
    { san: "Bg5", texto: "O bispo crava teu cavalo na dama.", setas: [["g5", "d8"]], marcas: ["f6"] },
    { san: "Be7", texto: "Be7 desfaz a cravada. Simples e seguro." },
    { san: "e3", texto: "As brancas abrem caminho pro outro bispo." },
    { san: "O-O", texto: "ROQUE! Rei seguro em só 5 lances." },
    { san: "Nf3", texto: "As brancas desenvolvem o último cavalo." },
    { san: "Nbd7", texto: "Teu último cavalo entra. Depois: c6 ou b6 e Bb7." },
  ],
  objetivos: [
    "d5 + e6 = muro no centro",
    "Não precisa aceitar o peão de c4",
    "Cavalos, Be7 e roque bem rápido",
    "Contra a Londres (Bf4): mesma ideia!",
  ],
  dica: "Bispo do adversário cravou teu cavalo? Coloca uma peça no meio (Be7).",
};
