# VÉSPERA: direção de arte e sistema de design

**Ideia-guia:** o cartaz de viagem de um país que talvez não exista amanhã.
Serigrafia de meados do século XX (Roger Broders, Cassandre, cartazes de companhias de navegação): formas grandes e chapadas, poucas tintas, um lado de luz, silhuetas fortes, grão de papel. A interface é **matéria impressa de alfândega**: fichas em vias coloridas, carimbos, crachás, telegramas.

## 1. Tipografia
- **Títulos: Limelight** 400. Só em 22 px ou mais: logotipo, nome do navio, título de tela, números de desfecho. Nunca em parágrafo.
- **Texto e dados: família Barlow.** Barlow 400/500/600 para leitura; Barlow Condensed 500/600/700 para rótulos, botões, números da barra superior e fichas.
- Escala (px): 13 · 14 · 16 · 18 · 22 · 28 · 40 · 64. Nada abaixo de 13. Diálogo em 18 no celular e 20 no computador.
- Altura de linha: 1,05 em títulos; 1,2 em rótulos; 1,5 em leitura.
- Rótulos em caixa normal ("Valor declarado"), não em maiúsculas espaçadas. Maiúsculas só em carimbo e logotipo.
- Os arquivos de fonte são o subconjunto latino: use apenas letras do português, pontuação comum, aspas curvas, travessão, reticências e •. **Setas, moedas, estrelas, corações etc. são sempre ícones SVG, nunca caracteres nem emoji.**

## 2. Cores (variáveis CSS em `src/estilo/base.css`)
Noite (fundos): `--noite-900 #24122b` · `--noite-800 #341b3c` · `--noite-700 #4a2852` · `--noite-500 #7a4a80`
Texto sobre noite: `--claro #fff3e2` · `--suave #cdb3c4`
Papel: `--papel #fff3e2` · `--papel-2 #f7e3c8` · vias coloridas `--via-rosa #ffdfd6` · `--via-azul #dcebf3` · `--via-verde #e3efd8` · `--via-amarela #ffeeb5`
Texto sobre papel: `--tinta #2a1730` · `--tinta-2 #6a4c68`
Entardecer (destaques): `--damasco #ffb36b` · `--coral #ff7a5c` · `--framboesa #b83b5e`
Mar: `--mar-900 #0b2f3a` · `--mar-700 #125060` · `--mar-500 #1f8089` · `--mar-300 #6cc0b4`
Ações (fundo com texto branco): `--liberar #17795a` · `--barrar #c22b37` · `--inspecionar #1f6a9c` · `--comprar #8f5a0a` · `--apreender #5b3a78`

Facções, versão escura (sobre papel) e clara (sobre noite):

| | escura | clara |
|---|---|---|
| tal | `#14688c` | `#5cc2ea` |
| bor | `#b32634` | `#ff7d85` |
| mer | `#8f5f00` | `#ffc44d` |
| liv | `#3b7136` | `#8fd184` |
| sem | `#4b4453` | `#b9b0c4` |
| ves | `#6b3d92` | `#cfa2f0` |

Todos esses pares passam de 4,5:1. **Cor nunca é a única pista:** facção sempre tem brasão, bem sempre tem ícone, positivo e negativo têm sinal.
Sem roxo com gradiente genérico, sem neon, sem vidro fosco.

## 3. Paletas da paisagem (céu de cima para baixo, mar, luz)
| Momento | Céu | Mar | Luz |
|---|---|---|---|
| Amanhecer (hora 0) | `#5b3f78 → #d9718a → #ffc79a` | `#1a4a63` | rosa, da direita |
| Dia (0,35) | `#3f8fae → #8fcfc8 → #ffe9c0` | `#1f8089` | quente alta |
| Tarde (0,7) | `#33668f → #f0a26a → #ffe0a6` | `#1b6670` | dourada, da esquerda |
| Entardecer (0,92) | `#3a1f4d → #b83b5e → #ff8a57 → #ffd08a` | `#173a52` | coral rasante |
| Noite | `#1a0f24 → #2f1a45 → #5a2f63` | `#0c1f33` | lua e janelas |
| Tempestade | dessaturar 45%, escurecer 25%, chuva inclinada | cinza-petróleo | relâmpago |
| Ato III | o entardecer chega mais cedo e mais vermelho | | clarões no horizonte |

## 4. Regras de desenho
1. **Sem contorno preto.** Formas definidas por plano de cor. Cada volume tem três tons: base, sombra recortada, filete de luz.
2. **Uma direção de luz** por cena.
3. **Três a cinco planos de profundidade**; o que está longe é mais claro e mais próximo do céu.
4. Curvas amplas misturadas a retas. Evitar "arte geométrica de triângulos".
5. Reflexos no mar em faixas horizontais quebradas, como tinta serigráfica.
6. Grão sutil e estático (textura pré-gerada, opacidade ≤ 0,06). Nunca filtro animado.
7. Retratos: busto, enquadramento de cartaz, fundo de cor da facção com raios ou faixas, rosto em 4 a 6 planos, olhos expressivos, um **objeto-assinatura** por personagem.

## 5. Espaço, forma, movimento
- Espaço: 4 · 8 · 12 · 16 · 24 · 40 · 64.
- Raio: papel 3 px; botões 10 px; pílulas 999 px. Papéis têm leve rotação (−0,8° a 0,8°) e sombra chapada deslocada (`0 3px 0` tinta a 18%), não sombra borrada em tudo.
- Tempo: toque 90 ms; painel 220 ms; carimbo 260 ms com pequeno rebote; navio 1200 ms, sempre pulável com toque.
- `prefers-reduced-motion` ou a opção "Menos movimento": sem balanço, sem tremor, transições de até 80 ms.
- Nunca animar `filter`, `box-shadow` ou `backdrop-filter`. Só `transform` e `opacity`.

## 6. Componentes
- **Botão de ação** (carimbo): 56 px de altura no mínimo, ícone, verbo, custo na segunda linha. Estados: normal, pressionado (desce 2 px), foco (anel de 3 px `--damasco` com 2 px de folga), desativado (papel esmaecido, motivo escrito embaixo).
- **Ficha do navio**: papel na cor da via (comércio: papel; guerra: azul; passageiros: rosa; pesca e pesquisa: verde; Sem-Bandeira ou especial: amarela). Faixa superior na cor da bandeira com brasão.
- **Barra superior (HUD)**: dia, horas em pontos, florins, Povo, Tensão, três relações. Tocar numa barra explica o que ela é.
- **Aviso** (tira de telegrama): entra de cima, até 3 linhas, some sozinho ou ao toque. Nunca cobre os botões.
- **Diálogo**: retrato, nome, texto que aparece por palavras (toque completa), escolhas em botões largos com ícones do que será afetado.
- **Painel do gabinete**: folha que sobe no celular, janela lateral no computador.

## 7. Layout
- **Retrato (celular)**: paisagem no topo (42 a 48% da altura), ficha sobrepondo 24 px, ações coladas embaixo, na zona do polegar, respeitando `env(safe-area-inset-*)`.
- **Paisagem baixa (celular deitado, altura < 520 px)**: cena à esquerda, ficha e ações à direita com rolagem interna.
- **Computador (≥ 960 px)**: paisagem em tela cheia; ficha e ações numa coluna de 420 px à direita; Ordens do dia fixas à esquerda.
- Nada rola na horizontal, a partir de 320 px de largura. Alvos de toque de 44 px no mínimo.
- Teclado no computador: 1 a 4 para as ações, Espaço ou Enter para seguir, R para regras, M para mapa, Esc para pausa.
