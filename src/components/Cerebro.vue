<!--
  Etapa 2 → Cerebro.vue: o PAI, única fonte de verdade do corpo
  Conceito Vue → ref; .value no script e unwrap no template; get → track, set → trigger
  Analogia → a sinapse: quem LÊ um sinal fica registrado; quando o sinal MUDA, só os registrados são avisados
  Regra KISS → em dúvida, ref. Derivado de outro estado → computed (nada de cópias)
-->
<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { SINAIS, INICIAL, aplicar, faixaGlicose, combustivel } from '../modelos/etapa2.js'

// ---------- estado: cada sinal vital é um ref ----------
const energia = ref(INICIAL.energia)
const temperatura = ref(INICIAL.temperatura)
const glicose = ref(INICIAL.glicose)
const peso = ref(INICIAL.peso)
const altura = ref(INICIAL.altura)
const refs = { energia, temperatura, glicose, peso, altura }

// ---------- dependentes: quem lê a glicose fica registrado (track) ----------
const faixa = computed(() => faixaGlicose(glicose.value)) // receptor 2
const combustivelAtual = computed(() => combustivel(energia.value, glicose.value)) // receptor 3
// (o receptor 1 é o próprio render do template, que mostra {{ glicose }})

// ---------- ações: escrever no ref dispara os dependentes (trigger) ----------
function agir(acao) {
  // No script, abre-se a "vesícula" com .value. O modelo devolve os novos números.
  const novo = aplicar(acao, Object.fromEntries(Object.entries(refs).map(([id, r]) => [id, r.value])))
  for (const [id, r] of Object.entries(refs)) r.value = novo[id] // set → trigger (valor igual NÃO dispara)
  medirDepois()
}

// ---------- espiando a sinapse por dentro ----------
// r.dep é INTERNO do Vue 3.5 (não use em app de verdade). Aqui serve para estudar:
//   dep.sc      = quantos efeitos assinaram este ref (render, computed, watch)
//   dep.version = quantas vezes ele disparou
const medir = () =>
  Object.fromEntries(Object.entries(refs).map(([id, r]) => [id, { dependentes: r.dep?.sc ?? 0, disparos: r.dep?.version ?? 0 }]))
const medidas = ref(medir())
async function medirDepois() {
  await nextTick() // espera o render registrar (ou soltar) os dependentes
  medidas.value = medir()
  // O Vue só limpa vínculos velhos no render SEGUINTE; mede de novo depois dele.
  await nextTick()
  medidas.value = medir()
}
onMounted(medirDepois)

const casas = { temperatura: 1, altura: 2 }
const mostrar = (id) => refs[id].value.toFixed(casas[id] ?? 0).replace('.', ',')
</script>

<template>
  <div class="cerebro">
    <div class="topo">
      <strong>🧠 Cerebro.vue</strong>
      <span class="papel">pai · única fonte de verdade</span>
    </div>

    <div class="acoes">
      <button @click="agir('correr')">🏃 Correr</button>
      <button @click="agir('comer')">🍞 Comer</button>
      <button @click="agir('friagem')">🥶 Pegar friagem</button>
    </div>

    <!-- No template não tem .value: o Vue entrega o sinal pronto (unwrap) -->
    <table class="painel">
      <thead>
        <tr><th>ref</th><th>valor</th><th>dependentes</th><th>disparos</th></tr>
      </thead>
      <tbody>
        <tr v-for="s in SINAIS" :key="s.id" :class="{ foco: s.id === 'glicose' }">
          <td><code>{{ s.nome }}</code></td>
          <td class="num">{{ mostrar(s.id) }} {{ s.unidade }}</td>
          <td class="num">{{ medidas[s.id].dependentes }}</td>
          <td class="num">{{ medidas[s.id].disparos }}</td>
        </tr>
      </tbody>
    </table>
    <p class="derivados">
      glicose {{ glicose }} mg/dL → faixa: <b>{{ faixa }}</b> · combustível: <b>{{ combustivelAtual }}</b>
    </p>

    <!-- slot com escopo: o pai ENTREGA os números; quem usa decide como mostrar -->
    <slot
      name="figura"
      :glicose="glicose"
      :dependentes="medidas.glicose.dependentes"
      :disparos="medidas.glicose.disparos"
    />
  </div>
</template>

<style scoped>
.cerebro {
  border: 1px solid #3a3a3a;
  background: var(--cartao);
  padding: 16px;
  margin-top: 16px;
}
.topo {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.papel {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--apagado);
}
.acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0;
}
.painel {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.painel th {
  text-align: left;
  font-weight: normal;
  color: var(--apagado);
  font-size: 12px;
  border-bottom: 1px solid var(--borda);
  padding: 4px 8px;
}
.painel td {
  padding: 4px 8px;
  border-bottom: 1px solid #1e1e1e;
}
.painel .num {
  font-family: var(--mono);
  color: var(--forte);
}
.painel tr.foco td {
  background: #1a1a1a;
}
.derivados {
  font-size: 14px;
  margin: 10px 0 0;
}
</style>
