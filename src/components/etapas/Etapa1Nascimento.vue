<!--
  Etapa 1 → Nascimento (o fluxo básico)
  Conceito Vue → index.html → main.js → createApp(App).mount('#app') → render inicial → Virtual DOM → DOM real
  Analogia → o #app é o crânio vazio; mount é o Cérebro sendo encaixado e ligando o corpo
  Regra KISS → um app, um mount, um elemento raiz. O resto acontece dentro do componente
-->
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, createApp } from 'vue'
import FiguraAnatomy from '../FiguraAnatomy.vue'
import MiniCorpo from '../MiniCorpo.vue'
import svgFig1 from '../../assets/figuras/01-encaixe.svg?raw'
import pontos1 from '../../assets/figuras/01-encaixe.pontos.json'
import { PASSOS, SEGURA, estadoEm, estadoFinal, textoReadout } from '../../modelos/etapa1.js'

// Passo atual da figura (0 a 6). Muda só 6 vezes por ciclo, então pode ser ref:
// a linha do tempo e a readout reagem sem re-render a cada quadro.
const passo = ref(0)
const readout = computed(() => textoReadout(passo.value))

// ---------- o mini-app de verdade ----------
const alvo = ref(null) // template ref: o "crânio" do mini-app
const registro = ref([]) // o que aconteceu, na ordem real
let app = null
let nascimentos = 0
let inicio = 0

function anotar(id, texto) {
  const ms = (performance.now() - inicio).toFixed(2).replace('.', ',')
  registro.value.push({ id, texto, ms })
}

function religar() {
  if (app) app.unmount() // desencaixa o cérebro antigo
  registro.value = []
  inicio = performance.now()
  anotar('cranio', `o alvo existe: <${alvo.value.tagName.toLowerCase()}> vazio`)
  anotar('main', 'o código de main.js roda')
  app = createApp(MiniCorpo, { nascimento: ++nascimentos, aoEvento: anotar })
  anotar('mount', "createApp(MiniCorpo).mount(alvo)")
  app.mount(alvo.value) // ← aqui dentro rodam render, VDOM e DOM (ver MiniCorpo.vue)
  // A figura repete a mesma ordem, devagar: sobe o cérebro e encaixa de novo.
  t0 = agora - SEGURA
}

onMounted(religar)
onBeforeUnmount(() => app?.unmount())

// ---------- Fig 1: movimento ----------
const luzes = [] // template refs (função): uma luz por contato
let agora = 0
let t0 = 0
const brilho = PASSOS.map(() => 0)

function animar({ dt, t, partes, calmo }) {
  agora = t
  const e = calmo ? estadoFinal() : estadoEm(t - t0) // mesmo modelo do build.mjs
  if (e.passo !== passo.value) passo.value = e.passo
  const [sx, sy] = pontos1.subir
  partes.cerebro?.setAttribute('transform', `translate(${(sx * e.altura).toFixed(2)} ${(sy * e.altura).toFixed(2)})`)
  PASSOS.forEach((_, i) => {
    const alvoLuz = i < e.passo ? 1 : 0
    brilho[i] = calmo ? alvoLuz : brilho[i] + (alvoLuz - brilho[i]) * (1 - Math.exp(-dt / 0.15))
    luzes[i]?.setAttribute('opacity', brilho[i].toFixed(3))
  })
}
</script>

<template>
  <section id="etapa-1" class="etapa">
    <p class="rotulo">Etapa 1 · Nascimento</p>
    <h2>O cérebro encaixa no crânio</h2>
    <p>
      O <code>&lt;div id="app"&gt;</code> é um crânio vazio. O <code>main.js</code> cria o Cérebro com
      <code>createApp(App)</code> e o encaixa com <code>.mount('#app')</code>. Aí o corpo liga:
      a função render roda, gera o <strong>Virtual DOM</strong> e o Vue cria o <strong>DOM real</strong>.
    </p>

    <div class="colunas">
      <!-- Linha do tempo: o passo ativo vem do mesmo modelo que move a figura -->
      <ol class="linha">
        <li
          v-for="(p, i) in PASSOS"
          :key="p.id"
          :class="{ feito: i < passo, atual: i === passo - 1 }"
        >
          <div class="cab">
            <span class="num">{{ i + 1 }}</span>
            <b>{{ p.titulo }}</b>
            <code class="arq">{{ p.arquivo }}</code>
          </div>
          <p>{{ p.explica }}</p>
          <pre>{{ p.codigo }}</pre>
        </li>
      </ol>

      <div class="lado">
        <div class="mini-caixa">
          <h3>Mini-app de demonstração</h3>
          <!-- template ref: o crânio do mini-app. createApp(...).mount(alvo) encaixa aqui -->
          <div ref="alvo" class="alvo" />
          <button @click="religar">religar (unmount + mount)</button>
          <ol class="registro">
            <!-- :key estável: o id do passo (cada um aparece uma vez por nascimento) -->
            <li v-for="r in registro" :key="r.id">
              <code>{{ r.ms }} ms</code> {{ r.texto }}
            </li>
          </ol>
          <p class="nota">Tudo isso acontece em poucos milissegundos. A figura mostra a mesma ordem, devagar.</p>
        </div>

      </div>
    </div>

    <FiguraAnatomy
      :src="svgFig1"
      :pontos="pontos1"
      :fig="1"
      titulo="Encaixe do cérebro"
      dica="Clique em religar"
      :readout="readout"
      :animar="animar"
      :legenda="[
        { marca: 'lit', texto: 'O cérebro: o app de createApp(App)' },
        { marca: 'raised', texto: 'O crânio aberto: o #app vazio' },
      ]"
      caption="O #app é o crânio vazio. mount encaixa o cérebro e liga o corpo: render inicial, Virtual DOM e DOM real. Cada contato da borda é um passo, na ordem do código."
    >
      <template #default="{ pontos }">
        <circle
          v-for="(c, i) in pontos.contatos"
          :key="i"
          :ref="(el) => (luzes[i] = el)"
          :cx="c[0]"
          :cy="c[1]"
          :r="pontos.raioContato"
          class="luz"
          opacity="0"
        />
      </template>
    </FiguraAnatomy>
  </section>
</template>

<style scoped>
.etapa {
  margin-top: 80px;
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
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 20px;
  align-items: start;
  margin-top: 16px;
}
.linha {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}
.linha li {
  border: 1px solid var(--borda);
  border-left: 3px solid var(--borda);
  background: var(--cartao);
  padding: 8px 12px;
  opacity: 0.55;
  transition: opacity 0.3s, border-color 0.3s;
}
.linha li.feito {
  opacity: 1;
}
.linha li.atual {
  border-left-color: var(--forte);
}
.cab {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.num {
  font-family: var(--mono);
  color: var(--apagado);
}
.arq {
  margin-left: auto;
  color: var(--apagado);
  font-size: 12px;
}
.linha p {
  margin: 2px 0 0;
  font-size: 13px;
}
.linha pre {
  margin: 6px 0 0;
  padding: 6px 10px;
}
.mini-caixa {
  border: 1px solid var(--borda);
  background: var(--cartao);
  padding: 14px;
}
h3 {
  margin: 0 0 10px;
  font-size: 16px;
}
.alvo {
  min-height: 52px;
  margin-bottom: 10px;
}
.registro {
  margin: 10px 0 0;
  padding-left: 20px;
  font-size: 13px;
}
.registro code {
  color: var(--apagado);
}
.nota {
  font-size: 13px;
  color: var(--apagado);
  margin: 8px 0 0;
}
.luz {
  fill: #fff;
}
@media (max-width: 860px) {
  .colunas {
    grid-template-columns: 1fr;
  }
}
</style>
