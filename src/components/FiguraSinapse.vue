<!--
  Etapa 2 → FiguraSinapse: a Fig 2 viva
  Conceito Vue → props (somente leitura) + watch disparando um efeito visual; computed para a readout
  Analogia → o microscópio apontado para a sinapse da glicose
  Regra KISS → a figura não guarda o estado do corpo: recebe glicose, dependentes e disparos do Cérebro
-->
<script setup>
import { computed, watch } from 'vue'
import FiguraAnatomy from './FiguraAnatomy.vue'
import svgFig2 from '../assets/figuras/02-sinapse.svg?raw'
import pontos2 from '../assets/figuras/02-sinapse.pontos.json'
import { TEMPO_QUEDA, queda, pulsoReceptor, reposicao, textoReadout } from '../modelos/etapa2.js'

const props = defineProps({
  glicose: { type: Number, required: true }, // prop ↓: o filho lê, não reescreve
  dependentes: { type: Number, required: true },
  disparos: { type: Number, required: true },
})

// Readout = estado Vue, pelo mesmo modelo do build.mjs.
const readout = computed(() => textoReadout(props))

// ---------- movimento (objetos comuns: mudam por quadro, sem re-render) ----------
const N = pontos2.alvos.length
const gotas = [] // template refs: a vesícula que cai em cada canal
const brilhos = [] // template refs: o receptor aceso
const aneis = [] // template refs: o anel de "registrado"
const registro = Array(N).fill(0)
let agora = 0
let soltouEm = -99 // instante do último disparo
let ultimaLeitura = -99

// Cada disparo novo (set → trigger) solta as vesículas.
watch(
  () => props.disparos,
  (novo, velho) => {
    if (novo > velho) soltouEm = agora
  },
)

function animar({ dt, t, partes, calmo }) {
  agora = t
  const desde = calmo ? 99 : t - soltouEm
  // Tour ocioso: sem disparos há 5 s, o render "lê" de novo (track) e os receptores piscam.
  if (!calmo && t - Math.max(soltouEm, ultimaLeitura) > 5) ultimaLeitura = t
  const lendo = calmo ? 99 : t - ultimaLeitura
  for (let i = 0; i < N; i++) {
    const registrado = i < props.dependentes // só os receptores registrados recebem o sinal
    registro[i] = calmo ? +registrado : registro[i] + (+registrado - registro[i]) * (1 - Math.exp(-dt / 0.3))
    partes[`vesiculas-${i}`]?.setAttribute('opacity', reposicao(desde).toFixed(3))

    const f = desde / TEMPO_QUEDA // 0 → 1 enquanto a vesícula atravessa a fenda
    const g = gotas[i]
    if (g) {
      const [x0, y0] = pontos2.bicos[i], [x1, y1] = pontos2.alvos[i]
      const q = queda(Math.min(1, Math.max(0, f)))
      g.setAttribute('cx', (x0 + (x1 - x0) * q).toFixed(1))
      g.setAttribute('cy', (y0 + (y1 - y0) * q).toFixed(1))
      g.setAttribute('opacity', f >= 0 && f < 1 && registrado ? '1' : '0')
    }
    // Pulso depois da chegada + leitura (track) em sequência no tour.
    const pulso = registrado ? pulsoReceptor(desde - TEMPO_QUEDA) : 0
    const leitura = registrado ? 0.5 * pulsoReceptor(lendo - i * 0.25) : 0
    brilhos[i]?.setAttribute('opacity', Math.max(pulso, leitura).toFixed(3))
    aneis[i]?.setAttribute('opacity', (0.25 + 0.75 * registro[i]).toFixed(3))
  }
}
</script>

<template>
  <FiguraAnatomy
    :src="svgFig2"
    :pontos="pontos2"
    :fig="2"
    titulo="Sinapse"
    dica="Clique em Comer"
    :readout="readout"
    :animar="animar"
    :legenda="[
      { marca: 'lit', texto: 'Terminal com vesículas: o ref que muda (set → trigger)' },
      { marca: 'raised', texto: 'Três receptores: quem leu o ref (get → track)' },
    ]"
    caption="Ler um ref registra o receptor (track). Escrever esvazia as vesículas, e só os receptores registrados pulsam (trigger). É o Proxy do Vue: get rastreia, set dispara."
  >
    <template #default="{ pontos }">
      <g v-for="(alvo, i) in pontos.alvos" :key="i">
        <ellipse
          :ref="(el) => (aneis[i] = el)"
          :cx="alvo[0]"
          :cy="alvo[1]"
          :rx="pontos.elipseReceptor[0]"
          :ry="pontos.elipseReceptor[1]"
          class="anel"
          opacity="0.25"
        />
        <ellipse
          :ref="(el) => (brilhos[i] = el)"
          :cx="alvo[0]"
          :cy="alvo[1]"
          :rx="pontos.elipseReceptor[0]"
          :ry="pontos.elipseReceptor[1]"
          class="brilho"
          opacity="0"
        />
        <circle :ref="(el) => (gotas[i] = el)" :r="pontos.raioVesicula" class="gota" opacity="0" />
      </g>
    </template>
  </FiguraAnatomy>
</template>

<style scoped>
.anel {
  fill: none;
  stroke: #fff;
  stroke-width: 0.8;
}
.brilho {
  fill: #fff;
}
.gota {
  fill: #fff;
}
</style>
