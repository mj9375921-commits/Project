# Design visual e de interface

## Ideia

A interface é a caixa de costura da Vó Luzia. Menus são etiquetas de pano,
bordas são pespontos, controles deslizantes são um botão correndo na linha.
Durante o jogo quase nada aparece na tela: a rabiola mostra o fôlego e a linha
vermelha mostra o caminho.

## Tipografia

- **Título do jogo:** "sopro" desenhado com uma linha só, como fio de pipa. É
  um SVG próprio, não é fonte. A linha se desenha na abertura e se solta no fim.
- **Narração e títulos:** Alegreya. Itálico 500 para a voz de Tiê, 700 para
  títulos de capítulo.
- **Interface:** Alegreya Sans, pesos 500 e 700.
- **Escala:** 14 / 16 / 20 / 28 / 40 / 64 px. Narração em 20 no celular e 28 no
  computador, com tamanho ajustável.

## Cores da interface

| Nome | Valor | Uso |
|---|---|---|
| pano | `#F6EBD6` | fundo das etiquetas |
| pano-sombra | `#E9D9BC` | fundo de itens dentro da etiqueta |
| tinta | `#1D2430` | texto sobre pano (13:1) |
| tinta-fraca | `#565049` | texto secundário sobre pano (6,5:1) |
| linha | `#C81E2B` | destaque, pesponto, foco (4,9:1 sobre pano) |
| giz | `#FFFDF6` | texto sobre a cena, sempre com sombra |
| certo / erro | `#1E6B55` / `#A0232C` | estados |

O vermelho pertence à linha, à capa de Tiê e ao que é importante. Nada mais no
jogo usa esse vermelho.

## Espaçamento

4 / 8 / 16 / 24 / 40 / 64. Nada fora da escala.

## Componentes

- **Etiqueta:** retângulo de pano com pesponto vermelho 8 px para dentro. Cantos
  retos com 2 px de raio. Sem sombra colorida e sem vidro fosco.
- **Botão de menu:** texto 20 px, alvo mínimo de 48 px, sublinhado de linha que
  se costura no foco e no toque. Desativado: tinta-fraca, sem linha.
- **Botões de toque no jogo:** círculos de 64 a 88 px com desenho próprio (pipa,
  duna, assobio), giz translúcido, ficam cheios quando apertados.
- **Controle deslizante:** linha vermelha com um botão de roupa.
- **Colcha:** seis retalhos em 3×2 (paisagem) ou 2×3 (retrato). Capítulo
  terminado fica costurado; capítulo fechado é só o risco de giz.
- **Foco no teclado:** contorno vermelho de 3 px com 2 px de folga.

## Cores do mundo

| Capítulo | Luz | Dominante | Apoio | Destaque |
|---|---|---|---|---|
| Lençóis | manhã clara | areia quase branca | turquesa das lagoas | linha vermelha |
| Maré | sol se pondo | violeta e coral | verde-vidro das ondas | espuma em renda |
| Retalhos | hora azul | azul profundo | casas de cor forte | lanternas âmbar |
| Mata | noite | verde-petróleo | ciano que brilha | vaga-lumes |
| Nó | sem sol | osso e cinza | preto da linha | só a capa e a linha |
| Sopro | nascer do sol | ouro e pêssego | azul do alto | a rabiola inteira |

Antes de o vento voltar, a cena fica com menos cor e nada se mexe. Quando o nó
desfaz, uma onda sai dele e devolve cor e movimento.

## Layout

- Celular primeiro. Retrato e paisagem.
- Respeita as áreas seguras do aparelho.
- Texto de narração no terço de baixo, no máximo 36 caracteres por linha no
  celular.

## Movimento

- Entradas de 240 ms, saídas de 160 ms. Texto da narração aparece em 600 ms.
- Com "reduzir movimento": sem balanço de câmera, sem distorção de velocidade,
  sem linhas de vento na tela.
