// Etapa 1 → modelo puro do "nascimento" (o fluxo básico do Vue).
// Sem Vue aqui. O build.mjs da Fig 1 e a seção da Etapa 1 importam ESTE arquivo.

// Os 6 passos reais, na ordem em que o código roda.
export const PASSOS = [
  { id: 'cranio', arquivo: 'index.html', titulo: 'Crânio vazio', codigo: '<div id="app"></div>\n<script type="module" src="/src/main.js"></script>', explica: 'O navegador lê o HTML. O #app é uma caixa vazia.' },
  { id: 'main', arquivo: 'src/main.js', titulo: 'main.js roda', codigo: "import { createApp } from 'vue'\nimport App from './App.vue'", explica: 'O módulo carrega o Vue e o componente raiz.' },
  { id: 'mount', arquivo: 'src/main.js', titulo: 'Encaixe (mount)', codigo: "createApp(App).mount('#app')", explica: 'createApp cria o Cérebro. mount o encaixa no crânio.' },
  { id: 'render', arquivo: 'App.vue', titulo: 'Render inicial', codigo: '// o compilador transformou o <template>\nfunction render() { return h(FaseUm) }', explica: 'A função render roda pela primeira vez.' },
  { id: 'vdom', arquivo: '(memória)', titulo: 'Virtual DOM', codigo: "{ type: FaseUm, props: null,\n  children: [ … ] }", explica: 'O resultado é uma árvore de objetos JS: o VDOM.' },
  { id: 'dom', arquivo: '(navegador)', titulo: 'DOM real', codigo: '<div id="app">\n  <main class="pagina">…</main>\n</div>', explica: 'O Vue cria os elementos de verdade. onMounted dispara.' },
]

// Linha do tempo da Fig 1 (segundos). O cérebro desce durante o passo 2→3:
// ele toca o fundo do crânio no instante em que o contato 3 (mount) acende.
export const TEMPOS = [0.3, 0.9, 2.1, 2.7, 3.3, 3.9]
export const DESCIDA = [0.9, 2.1]
export const SEGURA = 6.3 // fica encaixado até aqui
export const CICLO = 7.5 // depois sobe de volta (desligar) e recomeça
export const CURSO = 40 // quanto o cérebro sobe no trilho (unidades do mundo)

const limitar = (v) => Math.min(1, Math.max(0, v))
const suave = (v) => v * v * (3 - 2 * v) // smoothstep: começa e termina devagar

// Estado da figura no tempo t: altura do cérebro acima do encaixe e passo atual.
export function estadoEm(t) {
  const c = ((t % CICLO) + CICLO) % CICLO
  if (c < SEGURA) {
    const descida = suave(limitar((c - DESCIDA[0]) / (DESCIDA[1] - DESCIDA[0])))
    return { altura: CURSO * (1 - descida), passo: TEMPOS.filter((s) => s <= c).length }
  }
  return { altura: CURSO * suave(limitar((c - SEGURA) / (CICLO - SEGURA))), passo: 0 }
}

// Estado final, parado (reduced motion): encaixado e com os 6 passos feitos.
export const estadoFinal = () => ({ altura: 0, passo: PASSOS.length })

export function textoReadout(passo) {
  if (passo === 0) return `passo 0/${PASSOS.length} · desligado`
  return `passo ${passo}/${PASSOS.length} · ${PASSOS[passo - 1].titulo.toLowerCase()}`
}
