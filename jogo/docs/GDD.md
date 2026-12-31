# SOPRO

Aventura 3D de movimento. Roda no navegador, no celular e no computador.

> O vento parou. Tiê foi buscar.

## A ideia

Tiê tem nove anos. O avô, Vô Bento, não acorda. No mesmo dia, o vento para.
Da mão dele sai uma linha vermelha de pipa. Tiê segue essa linha por um mundo
feito da vida dele, junta os retalhos que faltam na rabiola e, no fim, encontra
quem está segurando a outra ponta: ela mesma.

O jogo inteiro ensina a segurar. A última ação do jogo é soltar.

### As palavras que sustentam a história

| Palavra | Primeiro sentido | Sentido no fim |
|---|---|---|
| Bento / Vento | o nome do avô | a primeira palavra de Tiê, que saiu errada |
| Linha | a linha da pipa | a costura da Vó Luzia, e o que liga os dois |
| Nó | o obstáculo de cada capítulo | "O nó éramos nós" |
| Lençóis | as dunas | os lençóis da cama dele |
| Soltar | o que a gente faz com pipa | o que a gente faz com quem ama |

### O mundo é o quarto dele

Cada lugar nasce de um objeto ao lado da cama. O epílogo mostra o quarto e o
jogador entende.

| Capítulo | Lugar | Objeto no quarto |
|---|---|---|
| 1 Lençóis | dunas brancas e lagoas | o lençol |
| 2 Maré | mar de ondas paradas | o copo d'água |
| 3 Retalhos | morro colorido, festa junina | a colcha de retalhos |
| 4 Mata | floresta à noite | a samambaia na janela e a gaveta |
| 5 Nó | cinza, sem vento | a linha embolada |
| 6 Sopro | mar de nuvens ao nascer do sol | a janela aberta |

Os objetos gigantes do cenário vêm da caixa de costura da Vó Luzia: agulhas,
botões, carretéis, alfinetes, dedais. A linha vermelha passa pelo olho das
agulhas e marca o caminho.

## Movimento

| Ação | Teclado | Controle | Toque |
|---|---|---|---|
| Andar | WASD ou setas | alavanca esquerda | alavanca na tela |
| Pular, planar (segurar), rajada (no ar) | Espaço | A | botão grande |
| Escorregar no chão, mergulhar no ar | Shift | RT ou X | botão |
| Assobiar | E ou F | Y | botão |
| Câmera | mouse | alavanca direita | arrastar |

O prazer do jogo é o impulso: descer a duna escorregando, sair voando na
crista, planar, mergulhar para ganhar velocidade, abrir a pipa e subir de novo.

- **Fôlego.** Cada fita da rabiola vale uma rajada no ar. Recarrega no chão, nas
  correntes e perto das arraias. Os retalhos aumentam a rabiola. Não existe barra
  na tela: a rabiola é o medidor.
- **Assobio.** Acorda correntes de ar e arraias, acende a mata, afasta pipas com
  cerol e mostra para onde a linha vai.
- **Nós.** Tiê pega a ponta solta e se afasta em velocidade. O nó desfaz e o
  vento volta para aquele lugar: a cor volta, as pipas caídas sobem.
- **Trilhos.** Dá para deslizar em cima dos fios do morro.
- **Ninguém morre.** Quem cai é puxado de volta pela linha, com dois
  puxõezinhos. É o avô segurando.

## Roteiro

A narração é de Tiê, já velha. Texto na tela, sem voz. A única voz do jogo
inteiro é a do avô, uma vez, no fim. O texto exato está em
`src/dados/roteiro.ts`.

### Plantar e colher

| Plantado em | Colhido em |
|---|---|
| Prólogo: "o Vô Bento não acordou, o vento também não" | Epílogo: "O Vô Bento tinha ido. O vento tinha voltado." |
| Cap. 1: "Pode soltar, Tiê. Eu seguro daqui." | Cap. 6: a voz dele diz a mesma frase |
| Cap. 1: dois puxõezinhos na linha querem dizer "tô aqui" | resgate de quedas, e a despedida |
| Cap. 2: "Gostava era de ver a vela encher" | Epílogo: "A cortina encheu feito vela." |
| Cap. 4: "Nó não se puxa. Nó se afrouxa." | Cap. 5: puxar aperta, soltar desfaz |
| Cap. 4: a primeira palavra foi "Vento" | Cap. 5: "Vô Vento?" |
| O assobio de Tiê nunca termina na nota certa | Cap. 5: alguém assobia o final |

### Os dois momentos de soltar

1. **Cap. 5.** O jogo pede para puxar o nó. Quanto mais o jogador puxa, mais
   aperta. O nó só desfaz quando o jogador para de apertar.
2. **Cap. 6.** O jogador segura a linha com o botão apertado. O avô dá dois
   puxões e diz a frase. Nada acontece até o jogador soltar. O jogo espera o
   tempo que for.

## Capítulos

1. **Lençóis.** Aprende a correr, escorregar, planar, dar rajada e assobiar.
   Nó no fundo de uma cratera de areia: três pontas para puxar.
2. **Maré.** As ondas pararam no meio do caminho e viraram colinas de vidro.
   Tiê acorda as arraias e monta na maior delas, em volta do farol.
3. **Retalhos.** Acabou a luz no morro. Tiê corre pelas lajes, acende as pipas
   com lanterna e enrola a linha da pipa preta na torre da igreja.
4. **Mata.** Escuro. O assobio acende a floresta por alguns segundos.
5. **Nó.** Sem vento, sem música, sem rabiola. Até alguém responder o assobio.
6. **Sopro.** Voo livre sobre as nuvens, com ele.

Epílogo: o quarto, a janela, e muitos anos depois.

## Colecionáveis

- **Fitas.** Guiam o caminho e tocam notas dentro da harmonia da música.
- **Retalhos.** Memórias. Os do caminho contam a história, os escondidos contam
  o resto.
- **Pipas perdidas.** Cada uma tem o nome que a pipa recebe em um canto do
  Brasil e vira um desenho novo para a pipa de Tiê.

## Som

Trilha tocada ao vivo pelo jogo com violão de nylon, flauta, violoncelo, harpa,
contrabaixo e harmônio gravados de verdade. As camadas entram com a velocidade,
a altura e a história. O tema é o assobio do avô.

## Regras de produção

- Todo capítulo precisa ser terminado por um robô nos testes.
- Simulação separada do desenho: a física roda igual em Node e no navegador.
- 60 quadros por segundo no celular. A resolução baixa sozinha se precisar.
- Funciona em retrato e em paisagem.
