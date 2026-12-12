# Corpo Reativo

Um projeto didático de **Vue 3** que usa o corpo humano como analogia.
O **Cérebro** (`Cerebro.vue`) é o componente pai e guarda o estado. Os **órgãos** são os componentes filhos.
As ordens descem pelos nervos motores (**props ↓**). As sensações sobem pelos nervos sensoriais (**emits ↑**).

O curso é um **roadmap de 10 etapas**. Cada etapa tem uma figura isométrica feita com a skill
[anatomy](https://github.com/wheresryan22/anatomy).

## Instalação

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # build de produção
```

### Skill anatomy (para refazer as figuras)

```bash
npx skills add wheresryan22/anatomy -g
# ou: git clone https://github.com/wheresryan22/anatomy ~/.claude/skills/anatomy
```

O kit da anatomy (MIT) está copiado em `figuras/kit/`. Cada figura tem o seu `figuras/<nn-nome>/build.mjs`:

```bash
node figuras/00-alavancas/build.mjs --audit     # gera SVG + pontos.json e imprime "audit passed"
npm run figuras                                 # reconstrói todas as figuras
node scripts/verificar-figura.mjs 00-alavancas  # audit, line ends e capturas (desktop e 390 px)
```

O verificador usa o Chrome headless dos scripts da skill. Se o Chromium do Playwright reclamar de
`libnss3.so`, baixe as libs (`apt-get download libnss3 libnspr4` + `dpkg -x`) e passe a pasta em `ANATOMY_LIBS`.

## Como uma figura conversa com o Vue

1. **Modelo puro** em `src/modelos/etapaN.js`: funções sem Vue. O `build.mjs` da figura e o componente Vue importam o **mesmo** arquivo.
2. **Saída da anatomy**: `src/assets/figuras/<nn-nome>.svg` (arte estática) e `<nn-nome>.pontos.json` (peças móveis e pontos de sinal).
3. **`FiguraAnatomy.vue`** desenha a arte estática e, por cima, uma camada SVG do Vue (pulsos, lâmpadas, ponteiros).
4. **Movimento** com `requestAnimationFrame` escrevendo em template refs (sem re-render por quadro). Para fora da tela e com `prefers-reduced-motion`.
5. **Readout = estado Vue**: o texto vem de um `computed` alimentado pelo modelo.

## O fluxo do nascimento

```
index.html (o crânio, <div id="app">)
  → src/main.js (createApp(App).mount('#app'))
    → App.vue (componente raiz)
      → render (função gerada pelo compilador)
        → Virtual DOM (árvore de objetos)
          → DOM real (o que você vê)
```

## Roadmap

| # | Etapa | Conceitos Vue | Analogia | Figura |
|---|---|---|---|---|
| 0 | O problema | por que o Vue existe, UI = f(estado) | corpo sem sistema nervoso | Fig 0 · Painel de alavancas |
| 1 | Nascimento | `createApp`, `mount`, render, VDOM | cérebro encaixado no crânio | Fig 1 · Encaixe do cérebro |
| 2 | Reatividade | `ref`, `reactive`, track/trigger | a sinapse | Fig 2 · Sinapse |
| 3 | Componentes | SFC, instâncias | dois pulmões, um molde | Fig 3 · Molde de pulmões |
| 4 | Template e `:key` | diretivas, diff/patch, `:key` | renovação celular | Fig 4 · Tecido em renovação |
| 5 | Props e emits | props ↓, emit ↑, `defineModel` | nervos motores e sensoriais | Fig 5 · Medula e nervos |
| 6 | computed e watch | `computed`, `watch`, `onMounted` | o hipotálamo | Fig 6 · Termostato |
| 7 | Armadilhas | ERRADO × CERTO | patologias | Fig 7 · Nervo seccionado |
| 8 | Quando o corpo cresce | Router, Pinia, provide/inject, composable | corrente sanguínea | Fig 8 · Glândula e vaso |
| 9 | O corpo humano | tudo junto | o corpo inteiro | Fig 9 · Corpo reativo |

## Tabela de compressão

| Conceito | Problema que resolve | Insight essencial | Regra KISS | Analogia do corpo | Etapa | Figura |
|---|---|---|---|---|---|---|
| Reatividade | DOM atualizado à mão, dado velho na tela | ler registra (track), escrever dispara (trigger) | em dúvida, `ref` | sinapse: receptores registrados recebem o sinal | 2 | Fig 2 |
| SFC | HTML, JS e CSS espalhados e copiados | componente = fábrica; cada uso é uma instância | repetiu 2x na tela → componente | dois pulmões do mesmo molde | 3 | Fig 3 |
| Template + VDOM | redesenhar tudo apaga foco e texto | o patch aplica só a diferença | `:key` estável, nunca o índice | a pele troca só as células danificadas | 4 | Fig 4 |
| Props/Emit | filhos mexendo no estado do pai | dado desce, evento sobe | filho nunca altera prop | nervos motores ↓ e sensoriais ↑ | 5 | Fig 5 |
| computed/watch | derivados fora de sincronia | `computed` deriva com cache; `watch` faz efeito | derivado → `computed`; efeito → `watch` | hipotálamo: percepção × reflexo | 6 | Fig 6 |
| Router/Pinia | várias telas sem URL; props em 3+ níveis | endereço próprio; estado global sem repasses | não sentiu a dor → não instale | mapa do corpo; corrente sanguínea | 8 | Fig 8 |
