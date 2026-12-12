<!--
  Etapa 0 → O problema (corpo sem sistema nervoso)
  Conceito Vue → por que o Vue existe: UI = f(estado). JS puro exige atualizar o DOM à mão
  Analogia → cada órgão tem uma alavanca. Esqueceu de puxar uma, o órgão fica com o dado velho
  Regra KISS → o estado mora em UM lugar e a tela deriva dele. Sem cópias, sem updateUI()
-->
<script setup>
import { ref, computed, onMounted } from 'vue'
import FiguraAnatomy from '../FiguraAnatomy.vue'
import svgFig0 from '../../assets/figuras/00-alavancas.svg?raw'
import pontos0 from '../../assets/figuras/00-alavancas.pontos.json'
import {
  ORGAOS,
  ESQUECIDO,
  estadoDaFigura,
  mudarFonte,
  puxarAlavancas,
  emDia,
  contarAtualizados,
  textoReadout,
  corDaPele,
  formatarTemp,
} from '../../modelos/etapa0.js'

// =====================================================================
// COLUNA ESQUERDA · JS puro (o jeito antigo)
// =====================================================================
// Template ref: a única porta para o DOM. Nada de document.querySelector.
const painelJs = ref(null)

// Variável comum, NÃO reativa: ninguém avisa a tela quando ela muda.
let estadoJs = estadoDaFigura()
let esquecerAtivo = true

// Ponte didática: uma cópia reativa só para a Fig 0 mostrar o que o JS puro fez.
const estadoFig = ref(estadoJs)

onMounted(() => {
  const raiz = painelJs.value
  const el = (tag, texto = '', classe = '') => {
    const n = document.createElement(tag)
    n.textContent = texto
    if (classe) n.className = classe
    return n
  }

  const fonteEl = el('p', '', 'fonte')
  const cartoes = {}
  const grade = el('div', '', 'grade')
  for (const o of ORGAOS) grade.append((cartoes[o.id] = el('div', '', 'orgao')))

  // updateUI(id): reescreve o cartão INTEIRO com innerHTML ("HTML copiado e colado").
  // Efeito colateral: o texto digitado na anotação e o foco somem a cada chamada.
  function updateUI(id) {
    const o = ORGAOS.find((x) => x.id === id)
    const copia = estadoJs.copias[id]
    cartoes[id].innerHTML = `<b>${o.nome}</b><span>${formatarTemp(copia)}</span><input placeholder="anote algo" aria-label="anotação ${o.nome}">`
    if (id === 'pele') cartoes[id].style.background = corDaPele(copia) + '33'
  }
  const mostrarFonte = () => (fonteEl.textContent = `variável temperatura = ${formatarTemp(estadoJs.fonte)}`)

  function mudar(delta) {
    estadoJs = mudarFonte(estadoJs, estadoJs.fonte + delta)
    mostrarFonte()
    const esquecido = esquecerAtivo ? ESQUECIDO : null
    estadoJs = puxarAlavancas(estadoJs, esquecido) // as cópias, uma por órgão
    const puxadas = ORGAOS.map((o) => o.id).filter((id) => id !== esquecido)
    for (const id of puxadas) updateUI(id) // ← se esquecer uma chamada, dado velho na tela
    estadoFig.value = estadoJs
    pulsar(puxadas)
  }

  const botoes = el('div', '', 'botoes')
  const mais = el('button', '+0,5 °C')
  const menos = el('button', '−0,5 °C')
  const esquecer = el('button', 'esquecer de chamar updateUI')
  const pintarEsquecer = () => esquecer.setAttribute('aria-pressed', String(esquecerAtivo))
  mais.addEventListener('click', () => mudar(0.5))
  menos.addEventListener('click', () => mudar(-0.5))
  esquecer.addEventListener('click', () => {
    esquecerAtivo = !esquecerAtivo
    pintarEsquecer()
  })
  pintarEsquecer()
  botoes.append(mais, menos, esquecer)

  raiz.append(fonteEl, grade, botoes)
  mostrarFonte()
  for (const o of ORGAOS) updateUI(o.id)
})

// =====================================================================
// COLUNA DIREITA · Vue (UI = f(estado))
// =====================================================================
const temperatura = ref(38.2) // única fonte de verdade
const corVue = computed(() => corDaPele(temperatura.value)) // derivado: recalcula sozinho

// =====================================================================
// FIG 0 · readout e movimento
// =====================================================================
// Readout = estado Vue: vem de computed alimentado pelo MESMO modelo do build da figura.
const readout = computed(() => textoReadout(estadoFig.value, 'js'))
const emDiaJs = computed(() => contarAtualizados(estadoFig.value))

// Estado do movimento: objetos comuns (não reativos). Mudam 60x por segundo
// e não podem disparar re-render; quem escreve no DOM é animar(), por template ref.
const mov = Object.fromEntries(
  ORGAOS.map((o) => [o.id, { pos: 0, alvo: 0, soltar: 0, pulso: -1, brilho: emDia(estadoJs, o.id) ? 1 : 0 }]),
)
const pulsos = {} // template refs (função): <circle> do pulso de cada cabo
const lampadas = {} // template refs: brilho de cada lâmpada
const halos = {}
let agora = 0
let ultimaAcao = -6 // o tour ocioso já começa ao abrir a página
let ultimoTour = -3

function pulsar(ids, doTour = false) {
  if (!doTour) ultimaAcao = agora
  for (const id of ids) Object.assign(mov[id], { alvo: 1, soltar: agora + 0.35 })
}

// Ponto ao longo do cabo (polilinha em coordenadas de tela, exportada pela anatomy).
function aoLongo(linha, f) {
  const seg = linha.slice(1).map((p, i) => Math.hypot(p[0] - linha[i][0], p[1] - linha[i][1]))
  let d = f * seg.reduce((a, b) => a + b, 0)
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const t = d / seg[i]
      return [linha[i][0] + (linha[i + 1][0] - linha[i][0]) * t, linha[i][1] + (linha[i + 1][1] - linha[i][1]) * t]
    }
    d -= seg[i]
  }
  return linha[linha.length - 1]
}

function animar({ dt, t, partes, calmo }) {
  agora = t
  // Tour ocioso: sem cliques há 6 s, as alavancas em dia são puxadas de novo (só visual).
  if (!calmo && t - ultimaAcao > 6 && t - ultimoTour > 4) {
    ultimoTour = t
    pulsar(ORGAOS.map((o) => o.id).filter((id) => emDia(estadoFig.value, id)), true)
  }
  const segue = (atual, alvo, s) => (calmo ? alvo : atual + (alvo - atual) * (1 - Math.exp(-dt / s)))
  for (const { id } of ORGAOS) {
    const m = mov[id]
    if (m.alvo === 1 && t >= m.soltar) {
      m.alvo = 0
      m.pulso = 0 // a alavanca voltou: o sinal corre pelo cabo
    }
    m.pos = calmo ? 0 : segue(m.pos, m.alvo, 0.12)
    const [cx, cy] = pontos0.curso
    partes[`alavanca-${id}`]?.setAttribute('transform', `translate(${(cx * m.pos).toFixed(2)} ${(cy * m.pos).toFixed(2)})`)

    if (m.pulso >= 0 && !calmo) m.pulso += dt / 0.9
    if (m.pulso >= 1 || calmo) m.pulso = -1
    const p = pulsos[id]
    if (p) {
      const [x, y] = aoLongo(pontos0.cabos[id], Math.max(0, m.pulso))
      p.setAttribute('cx', x.toFixed(1))
      p.setAttribute('cy', y.toFixed(1))
      p.setAttribute('opacity', m.pulso >= 0 ? '1' : '0')
    }
    // A lâmpada acende quando o órgão tem o dado em dia (e o pulso já chegou).
    const alvoBrilho = emDia(estadoFig.value, id) && m.pulso < 0 && m.alvo === 0 ? 1 : emDia(estadoFig.value, id) ? m.brilho : 0
    m.brilho = segue(m.brilho, alvoBrilho, 0.25)
    lampadas[id]?.setAttribute('opacity', m.brilho.toFixed(3))
    halos[id]?.setAttribute('opacity', (m.brilho * 0.22).toFixed(3))
  }
}

const codigoJs = `let temperatura = 36.5

function updateUI(id) {
  cartao[id].innerHTML =
    \`<b>\${nome}</b> \${temperatura}\`
}

maisBtn.onclick = () => {
  temperatura += 0.5
  updateUI('coracao')
  updateUI('pulmao')
  updateUI('estomago')
  // updateUI('pele')  ← esqueceu!
}`

const codigoVue = `<script setup>
const temperatura = ref(36.5)
const cor = computed(() =>
  corDaPele(temperatura.value))
<\/script>

<template>
  <div v-for="o in orgaos" :key="o.id">
    {{ o.nome }} {{ temperatura }}
  </div>
  <button @click="temperatura += 0.5">
</template>`
</script>

<template>
  <section id="etapa-0" class="etapa">
    <p class="rotulo">Etapa 0 · O problema</p>
    <h2>Um corpo sem sistema nervoso</h2>
    <p>
      Sem o Vue, cada pedaço da tela é um órgão com uma alavanca. Mudou o dado? Você puxa cada alavanca à mão
      (<code>updateUI()</code>). Esqueceu uma, e aquele órgão fica com o <strong>valor velho</strong>.
      O Vue troca isso por uma regra só: <strong>UI = f(estado)</strong>.
    </p>

    <div class="colunas">
      <article class="coluna">
        <h3>JS puro <small>DOM na mão</small></h3>
        <!-- template ref: o JS puro escreve aqui dentro com createElement e innerHTML -->
        <div ref="painelJs" class="painel" />
        <pre>{{ codigoJs }}</pre>
      </article>

      <article class="coluna">
        <h3>Vue <small>atualiza sozinho</small></h3>
        <div class="painel">
          <p class="fonte">ref temperatura = {{ formatarTemp(temperatura) }}</p>
          <div class="grade">
            <!-- v-for com :key estável: cada órgão lê a MESMA fonte -->
            <div
              v-for="o in ORGAOS"
              :key="o.id"
              class="orgao"
              :style="o.id === 'pele' ? { background: corVue + '33' } : null"
            >
              <b>{{ o.nome }}</b>
              <span>{{ formatarTemp(temperatura) }}</span>
              <input placeholder="anote algo" :aria-label="`anotação ${o.nome}`" />
            </div>
          </div>
          <div class="botoes">
            <button @click="temperatura = Math.round((temperatura + 0.5) * 10) / 10">+0,5 °C</button>
            <button @click="temperatura = Math.round((temperatura - 0.5) * 10) / 10">−0,5 °C</button>
          </div>
        </div>
        <pre>{{ codigoVue }}</pre>
      </article>
    </div>

    <p class="placar">
      <span :class="{ ruim: emDiaJs < ORGAOS.length }">JS puro: {{ emDiaJs }}/4 órgãos em dia · 4 cópias do dado</span>
      <span class="bom">Vue: 4/4 órgãos em dia · 1 fonte (o ref)</span>
    </p>
    <p class="dica">
      Teste: escreva uma anotação nos dois lados e clique em +0,5 °C. O <code>innerHTML</code> apaga o texto e o
      foco do lado JS. No Vue, o patch toca só o número.
    </p>

    <FiguraAnatomy
      :src="svgFig0"
      :pontos="pontos0"
      :fig="0"
      titulo="Painel de alavancas"
      dica="Use os botões do JS puro"
      :readout="readout"
      :animar="animar"
      :legenda="[
        { marca: 'lit', texto: 'Alavanca esquecida: a pele fica com o dado velho' },
        { marca: 'raised', texto: 'Quatro órgãos, quatro cópias do mesmo dado' },
      ]"
      caption="Sem sistema nervoso, cada órgão só muda se alguém puxar a alavanca dele. É o JS puro: você atualiza o DOM à mão, e um updateUI() esquecido deixa dado velho na tela. Com Vue, UI = f(estado)."
    >
      <template #default="{ pontos }">
        <g v-for="id in pontos.orgaos" :key="id">
          <circle
            :ref="(el) => (halos[id] = el)"
            :cx="pontos.lampadas[id][0]"
            :cy="pontos.lampadas[id][1]"
            :r="pontos.lampadas[id][2] * 2.6"
            class="halo"
            opacity="0"
          />
          <circle
            :ref="(el) => (lampadas[id] = el)"
            :cx="pontos.lampadas[id][0]"
            :cy="pontos.lampadas[id][1]"
            :r="pontos.lampadas[id][2] * 0.92"
            class="luz"
            opacity="0"
          />
          <circle :ref="(el) => (pulsos[id] = el)" r="2.2" class="pulso" opacity="0" />
        </g>
      </template>
    </FiguraAnatomy>
  </section>
</template>

<style scoped>
.etapa {
  margin-top: 64px;
}
.rotulo {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--apagado);
  margin: 0;
}
h2 {
  font-size: 28px;
  margin: 4px 0 8px;
}
.colunas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
}
.coluna {
  border: 1px solid var(--borda);
  background: var(--cartao);
  padding: 14px;
  min-width: 0;
}
h3 {
  margin: 0 0 10px;
  font-size: 16px;
}
h3 small {
  color: var(--apagado);
  font-weight: normal;
  font-size: 12px;
  margin-left: 6px;
}
/* :deep porque o lado JS cria os elementos fora do template (sem o atributo scoped). */
.painel :deep(.fonte) {
  font-family: var(--mono);
  font-size: 13px;
  margin: 0 0 8px;
}
.painel :deep(.grade) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.painel :deep(.orgao) {
  display: grid;
  gap: 2px;
  padding: 8px;
  border: 1px solid var(--borda);
}
.painel :deep(.orgao span) {
  font-family: var(--mono);
  color: var(--forte);
}
.painel :deep(.orgao input) {
  width: 100%;
  font-size: 12px;
}
.painel :deep(.botoes) {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.placar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  font-family: var(--mono);
  font-size: 13px;
}
.ruim {
  color: var(--erro);
}
.bom {
  color: var(--certo);
}
.dica {
  font-size: 14px;
  color: var(--apagado);
}
.halo {
  fill: #fff;
  filter: blur(2px);
}
.luz {
  fill: #fff;
}
.pulso {
  fill: #fff;
}
@media (max-width: 760px) {
  .colunas {
    grid-template-columns: 1fr;
  }
}
</style>
