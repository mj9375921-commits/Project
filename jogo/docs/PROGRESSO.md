# Progresso

Leia este arquivo antes de continuar o trabalho.

## Pedido

O melhor jogo possível, com tudo decidido sem perguntar, pronto até sábado,
2 de janeiro de 2027 (horário do Brasil). Quando os tokens acabarem e
voltarem, o trabalho continua sem pedir.

## Como rodar

```
cd jogo
npm install
npm run dev      # jogo em http://localhost:5173
npm run lint     # tipos
npm test         # física, capítulos jogados pelo robô
npm run build    # sai em jogo/dist
```

## Estado

| Parte | Estado |
|---|---|
| Documentos (GDD, DESIGN) | prontos |
| Física, câmera, comandos | prontos |
| Som (`src/audio`) | trilha de todos os capítulos e efeitos prontos |
| Interface (`src/ui`) | pronta, falta rever em telas de celular |
| Capítulo 1, Lençóis | pronto |
| Capítulo 2, Maré | pronto |
| Capítulo 3, Retalhos | pronto |
| Capítulo 4, Mata | pronto |
| Capítulo 5, O Nó | pronto |
| Capítulo 6, Sopro | pronto |
| Epílogo | a fazer |
| Publicação | a fazer |

Cada capítulo tem um arquivo em `src/niveis` (lugar e roteiro) e um tema em
`src/vis/temas.ts` (céu, luz e cores). `src/niveis/indice.ts` dá a ordem.

## Decisões que não estão no código

- A trilha usa samples dos pacotes `tonejs-instrument-*-mp3` (CC-BY 3.0). Os
  créditos precisam citar.
- Existe uma única fala com voz no jogo, no fim: "Pode soltar, Tiê. Eu seguro
  daqui."
- `src/sim` não importa nada do navegador: roda em Node nos testes.
