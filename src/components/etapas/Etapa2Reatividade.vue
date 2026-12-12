<!--
  Etapa 2 → Reatividade (o sinal nervoso)
  Conceito Vue → ref, reactive; Proxy: get → track, set → trigger; .value no script, unwrap no template;
                 desestruturar reactive perde a reatividade
  Analogia → a sinapse: receptores registram quem depende (track); o neurotransmissor dispara os dependentes (trigger)
  Regra KISS → prefira ref. reactive aparece aqui só para mostrar a armadilha
-->
<script setup>
import { reactive, toRefs } from 'vue'
import Cerebro from '../Cerebro.vue'
import FiguraSinapse from '../FiguraSinapse.vue'

// ---------- armadilha: "nervo cortado" ----------
const sinais = reactive({ pulso: 70 }) // reactive só nesta demo
let { pulso } = sinais // ✗ ERRADO: copia o número; o nervo foi cortado
const { pulso: pulsoVivo } = toRefs(sinais) // ✓ CERTO: toRefs mantém o nervo ligado

const codigoRef = `const glicose = ref(90)

// no script: abre a "vesícula" com .value
glicose.value += 30   // set → trigger

// no template: o sinal já chega pronto
{{ glicose }}         // get → track`

const codigoProxy = `// o que o ref faz por dentro (simplificado)
get value() {
  track()        // anota quem está lendo
  return this._value
}
set value(novo) {
  if (novo === this._value) return  // igual? não dispara
  this._value = novo
  trigger()      // avisa só quem anotou
}`
</script>

<template>
  <section id="etapa-2" class="etapa">
    <p class="rotulo">Etapa 2 · Reatividade</p>
    <h2>O sinal nervoso</h2>
    <p>
      Um <code>ref</code> funciona como uma sinapse. Quem <strong>lê</strong> o valor fica registrado
      (<code>track</code>). Quando alguém <strong>escreve</strong>, o Vue avisa só os registrados
      (<code>trigger</code>). Ninguém precisa chamar <code>updateUI()</code>.
    </p>

    <div class="codigos">
      <pre>{{ codigoRef }}</pre>
      <pre>{{ codigoProxy }}</pre>
    </div>

    <!-- O Cérebro guarda o estado. A figura chega pelo slot com os números dele. -->
    <Cerebro>
      <template #figura="{ glicose, dependentes, disparos }">
        <FiguraSinapse :glicose="glicose" :dependentes="dependentes" :disparos="disparos" />
      </template>
    </Cerebro>
    <p class="dica">
      Repare: <code>peso</code> e <code>altura</code> nunca disparam. As ações não mudam esses valores, e um set com o
      mesmo valor não dispara nada. A glicose tem 3 dependentes: o render do template e dois <code>computed</code>.
    </p>

    <div class="armadilha">
      <h3>Armadilha: nervo cortado</h3>
      <p>Desestruturar um <code>reactive</code> copia o valor. O sinal para de chegar.</p>
      <div class="lado-a-lado">
        <div class="errado">
          <b>✗ ERRADO</b>
          <pre>let { pulso } = sinais</pre>
          <p class="valor">{{ pulso }} bpm</p>
        </div>
        <div class="certo">
          <b>✓ CERTO</b>
          <pre>const { pulso } = toRefs(sinais)</pre>
          <p class="valor">{{ pulsoVivo }} bpm</p>
        </div>
      </div>
      <button @click="sinais.pulso += 5">acelerar o pulso (sinais.pulso += 5)</button>
    </div>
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
.codigos {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.dica {
  font-size: 14px;
  color: var(--apagado);
}
.armadilha {
  border: 1px solid var(--borda);
  background: var(--cartao);
  padding: 14px;
  margin-top: 24px;
}
h3 {
  margin: 0 0 4px;
  font-size: 16px;
}
.lado-a-lado {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 10px 0;
}
.errado,
.certo {
  border: 1px solid var(--borda);
  padding: 10px;
}
.errado b {
  color: var(--erro);
}
.certo b {
  color: var(--certo);
}
.valor {
  font-family: var(--mono);
  font-size: 20px;
  color: var(--forte);
  margin: 4px 0 0;
}
@media (max-width: 760px) {
  .codigos,
  .lado-a-lado {
    grid-template-columns: 1fr;
  }
}
</style>
