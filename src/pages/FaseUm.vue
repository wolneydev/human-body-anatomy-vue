<!--
  Etapas 0–7 → FaseUm: a página da Fase 1
  Conceito Vue → composição de componentes (uma seção por etapa)
  Analogia → o corpo pequeno, ainda sem corrente sanguínea nem mapa de endereços
  Regra KISS → nada de Router, Pinia ou composables aqui. Só Vue puro
-->
<script setup>
import RoadmapNav from '../components/RoadmapNav.vue'
import Etapa0Problema from '../components/etapas/Etapa0Problema.vue'
import Etapa1Nascimento from '../components/etapas/Etapa1Nascimento.vue'
import Etapa2Reatividade from '../components/etapas/Etapa2Reatividade.vue'
import { ETAPAS } from '../roadmap.js'
</script>

<template>
  <main class="pagina">
    <header class="topo">
      <p class="selo">Vue 3 · roadmap em 10 etapas</p>
      <h1>Corpo Reativo</h1>
      <p class="lead">
        O <strong>Cérebro</strong> é o componente pai. Os <strong>órgãos</strong> são os filhos.
        As ordens descem pelos nervos motores (<span class="azul">props ↓</span>).
        As sensações sobem pelos nervos sensoriais (<span class="ambar">emits ↑</span>).
      </p>
      <RoadmapNav :etapas="ETAPAS" />
    </header>

    <Etapa0Problema />
    <Etapa1Nascimento />
    <Etapa2Reatividade />
  </main>
</template>

<style scoped>
.pagina {
  width: min(980px, 100% - 32px);
  margin: 48px auto 96px;
}
.selo {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--apagado);
  margin: 0;
}
h1 {
  font-size: 40px;
  margin: 4px 0 8px;
}
.lead {
  max-width: 680px;
  margin: 0 0 24px;
}
.azul {
  color: var(--sinal-azul);
}
.ambar {
  color: var(--sinal-ambar);
}
</style>
