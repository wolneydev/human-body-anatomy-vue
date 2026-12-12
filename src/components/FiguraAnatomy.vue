<!--
  Etapa 0+ → FiguraAnatomy: moldura e camada viva das figuras
  Conceito Vue → props (src, pontos, readout…), slot com escopo, template refs, onMounted/onBeforeUnmount
  Analogia → o "olho" do curso: mostra o corpo por dentro; a arte é fixa, a camada viva é o Vue
  Regra KISS → a arte estática vem pronta (SVG da anatomy); o Vue só desenha o que muda
-->
<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
// CSS do kit da anatomy (tokens de cor, card, legenda). Global de propósito: o SVG injetado usa estas classes.
import '../../figuras/kit/iso.css'

const props = defineProps({
  src: { type: String, required: true }, // SVG raw (import '…svg?raw'): a arte estática
  pontos: { type: Object, required: true }, // coordenadas exportadas pela anatomy (pontos.json)
  fig: { type: Number, required: true },
  titulo: { type: String, required: true },
  dica: { type: String, default: '' },
  readout: { type: String, default: '' }, // ← vem de um computed do pai: readout = estado Vue
  legenda: { type: Array, default: () => [] }, // [{ marca: 'lit' | 'raised' | 'azul' | 'ambar' | 'linha', texto }]
  caption: { type: String, default: '' },
  // Função chamada a cada quadro: ({ dt, t, partes, calmo }). Ela escreve atributos em refs,
  // sem mudar estado reativo, então NADA re-renderiza por quadro.
  animar: { type: Function, default: null },
})

// Template refs: o ÚNICO jeito de tocar o DOM neste projeto (nada de document.querySelector).
const palco = ref(null) // caixa que contém a arte e a camada
const arte = ref(null) // onde o SVG estático é injetado

let quadro = 0
let ultimo = 0
let relogio = 0
let visivel = false
let observador = null
let midia = null
const partes = {}

// O sistema pede menos movimento? (Windows: "Efeitos de animação" desligado; macOS: "Reduzir movimento")
const sistemaCalmo = ref(false)
// Escolha do leitor, lembrada entre visitas: "animar mesmo assim".
const forcarMovimento = ref(localStorage.getItem('corpo-reativo:animar') === 'sim')
const calmo = () => sistemaCalmo.value && !forcarMovimento.value

// Coleta as peças móveis (data-parte) do SVG injetado. Roda de novo se o SVG mudar
// (por exemplo, no HMR depois de reconstruir a figura): senão as refs apontariam para nós soltos.
function coletarPartes() {
  for (const chave of Object.keys(partes)) delete partes[chave]
  // Uso LEGÍTIMO de template ref: a busca fica restrita ao nosso próprio ref (nunca ao document).
  for (const el of arte.value.querySelectorAll('[data-parte]')) partes[el.dataset.parte] = el
}

let erroAvisado = false
function desenhar(dt, quieto) {
  try {
    props.animar?.({ dt, t: relogio, partes, calmo: quieto })
  } catch (erro) {
    // Um erro num quadro não pode matar o loop em silêncio.
    if (!erroAvisado) console.error(`[Fig ${props.fig}] erro em animar():`, erro)
    erroAvisado = true
  }
}

function tick(agora) {
  const dt = ultimo ? Math.min((agora - ultimo) / 1000, 1 / 20) : 1 / 60
  ultimo = agora
  relogio += dt
  desenhar(dt, false)
  quadro = visivel && !calmo() ? requestAnimationFrame(tick) : 0
}

function ligar() {
  if (calmo()) {
    // prefers-reduced-motion: um quadro parado, já no estado final.
    desenhar(1, true)
    return
  }
  if (!quadro && visivel) {
    ultimo = 0
    quadro = requestAnimationFrame(tick)
  }
}

function reiniciar() {
  if (quadro) cancelAnimationFrame(quadro)
  quadro = 0
  ligar()
}

function aoMudarMovimento() {
  sistemaCalmo.value = midia.matches
  reiniciar()
}

function animarMesmoAssim() {
  forcarMovimento.value = !forcarMovimento.value
  localStorage.setItem('corpo-reativo:animar', forcarMovimento.value ? 'sim' : 'nao')
  reiniciar()
}

onMounted(() => {
  coletarPartes()
  midia = matchMedia('(prefers-reduced-motion: reduce)')
  sistemaCalmo.value = midia.matches
  midia.addEventListener('change', aoMudarMovimento)

  // Pausa quando a figura sai da tela: o template ref é o alvo do IntersectionObserver.
  observador = new IntersectionObserver(
    (entradas) => {
      visivel = entradas[entradas.length - 1].isIntersecting
      if (visivel) ligar()
    },
    { rootMargin: '120px 0px' },
  )
  observador.observe(palco.value)
  ligar()
})

watch(
  () => props.src,
  async () => {
    await nextTick() // espera o v-html trocar o SVG
    coletarPartes()
    reiniciar()
  },
)

// Com reduced motion não há loop: quando o estado (readout) muda, desenha um novo quadro parado.
watch(
  () => props.readout,
  () => {
    if (calmo()) desenhar(1, true)
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  if (quadro) cancelAnimationFrame(quadro)
  observador?.disconnect()
  midia?.removeEventListener('change', aoMudarMovimento)
})

// Reaproveita os desenhos de amostra (swatch) do kit para a legenda.
const amostra = (marca) => {
  if (marca === 'lit' || marca === 'raised') return 'M2 4.5 8 1.5 14 4.5 14 6 8 9 2 6Z'
  return 'M1.5 5h13'
}
</script>

<template>
  <figure class="iso-figure iso figura" data-theme="dark">
    <div class="iso-plate">
      <div class="iso-plate-corners" aria-hidden="true">
        <span class="iso-plate-corner" data-corner="fig">Fig {{ fig }}</span>
        <span class="iso-plate-corner" data-corner="title">{{ titulo }}</span>
        <span v-if="dica" class="iso-plate-corner" data-corner="hint">{{ dica }}</span>
        <!-- readout ao vivo: texto vindo de computed do pai -->
        <span class="iso-plate-corner" data-corner="readout" aria-live="polite">{{ readout }}</span>
      </div>
      <!-- Aviso visível: sem ele, reduced motion parece "animação quebrada" -->
      <button v-if="sistemaCalmo" class="movimento" :aria-pressed="forcarMovimento" @click="animarMesmoAssim">
        {{ forcarMovimento ? '❚❚ parar animação' : '▶ movimento reduzido · animar mesmo assim' }}
      </button>
      <div ref="palco" class="palco">
        <!-- arte estática gerada pela anatomy (pintada de trás para frente no build) -->
        <div ref="arte" class="arte" v-html="src" />
        <!-- camada controlada pelo Vue: pulsos de sinal, lâmpadas, ponteiros -->
        <svg class="camada" :viewBox="`0 0 ${pontos.width} ${pontos.height}`" aria-hidden="true">
          <slot :pontos="pontos" />
        </svg>
      </div>
    </div>
    <figcaption v-if="legenda.length || caption" class="iso-legend">
      <span v-if="legenda.length" class="iso-keys">
        <span v-for="item in legenda" :key="item.texto" class="iso-key">
          <svg class="iso-swatch amostra" :data-mark="item.marca" viewBox="0 0 16 10" aria-hidden="true">
            <path :d="amostra(item.marca)" />
          </svg>
          {{ item.texto }}
        </span>
      </span>
      <span v-if="caption" class="iso-caption">{{ caption }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.figura {
  max-width: 760px;
  margin: 20px auto 8px;
}
.palco {
  position: relative;
}
.movimento {
  position: absolute;
  top: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  font-family: var(--mono);
  font-size: 11px;
  padding: 3px 10px;
  background: #1a1a1a;
  color: var(--anatomy-text);
  border: 1px solid var(--anatomy-lo);
  white-space: nowrap;
}
.camada {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.amostra[data-mark='azul'] path {
  stroke: var(--sinal-azul);
  stroke-width: 2;
}
.amostra[data-mark='ambar'] path {
  stroke: var(--sinal-ambar);
  stroke-width: 2;
}
/* Em 390 px a figura cresce um pouco dentro do card, como pede a anatomy. */
@media (max-width: 480px) {
  .iso-plate {
    overflow: hidden;
  }
  .palco {
    width: 116%;
    margin-left: -8%;
  }
}
</style>
