# Véspera

*Três impérios. Um estreito. Vinte e uma noites.*

Jogo de geopolítica para celular e computador, em português. Você assume por acaso a torre que controla o estreito mais importante do mundo, na véspera do fim do tratado que mantém seu país independente. A cada navio, uma decisão: **liberar**, **inspecionar**, **barrar** ou **comprar a carga** pelo preço que o próprio capitão declarou. Três potências dependem umas das outras e todas dependem de você.

## Jogar

No Claude: [claude.ai/artifact/Pepzok9397zDDWEvKq2Drh](https://claude.ai/artifact/Pepzok9397zDDWEvKq2Drh). Ali a partida também fica guardada na sua conta, e você continua de outro aparelho.

Ou abra `vespera.html` em qualquer navegador atual. É um arquivo só, funciona sem internet e salva a partida no aparelho.

| | Celular | Computador |
|---|---|---|
| Decidir | toque nos botões | teclas 1 a 4, ou mouse |
| Acusar uma mentira | toque na linha suspeita da ficha | clique na linha |
| Avançar conversa | toque | Espaço ou Enter |
| Ordens do dia, mapa, pausa | ícones na tela | R, M, Esc |

## Mexer no jogo

Não há dependências para rodar, só o Node para as ferramentas (22 ou mais novo).

```bash
cd vespera
npm run servir     # abre em http://127.0.0.1:5173, sem etapa de compilação
npm run testar     # testes do motor e do conteúdo
npm run validar    # confere todo o conteúdo: textos, condições, efeitos, referências
npm run robos      # milhares de partidas simuladas, com o equilíbrio de cada estratégia
npm run jogar      # um robô joga pela interface de verdade (precisa do Playwright)
npm install && npm run build   # gera vespera.html, o jogo inteiro em um arquivo
```

| Pasta | O que tem |
|---|---|
| `src/engine` | regras do jogo, sem tela: estado em JSON, sorteio com semente, tudo repetível |
| `src/content` | história, eventos, navios, notícias, finais, Almanaque; só dados e texto |
| `src/arte` | cena animada, retratos, ícones, mapa: tudo desenhado em código |
| `src/audio` | trilha e efeitos sintetizados na hora, sem arquivos de som |
| `src/ui` | telas; `src/ui/base` tem os componentes comuns |
| `docs` | [projeto do jogo](docs/GDD.md), [direção de arte](docs/DESIGN.md), [contrato entre módulos](docs/CONTRATO.md), [pesquisa e fontes](docs/PESQUISA.md) |

## Créditos

Inspirações: *Papers, Please*, *Reigns*, *This Is the Police*, o pedágio do Øresund e os cartazes de viagem dos anos 1930. Os fatos reais que serviram de base estão no Almanaque do jogo, com as fontes.

Fontes tipográficas Limelight e Barlow, sob a licença SIL Open Font License (cópias em `src/estilo/fontes`).
