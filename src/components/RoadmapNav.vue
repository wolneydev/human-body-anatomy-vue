<!--
  Etapa 0 → RoadmapNav: o mapa das 10 etapas
  Conceito Vue → v-for com :key estável (e.n), :class, props somente leitura
  Analogia → o mapa do corpo: onde estamos e o que ainda não sentimos
  Regra KISS → na Fase 1 são só âncoras (#etapa-n). Rotas de verdade só quando a dor aparecer (Etapa 8)
-->
<script setup>
defineProps({
  etapas: { type: Array, required: true }, // prop ↓: a lista chega pronta, o mapa só lê
})
</script>

<template>
  <nav class="roadmap" aria-label="Roadmap das 10 etapas">
    <ol>
      <li v-for="e in etapas" :key="e.n" :class="{ bloqueada: e.fase === 2, pronta: e.pronta }">
        <a v-if="e.fase !== 2 && e.pronta" :href="`#etapa-${e.n}`">
          <span class="num">{{ e.n }}</span>
          <span class="tit">{{ e.titulo }}</span>
          <span class="sub">{{ e.analogia }}</span>
        </a>
        <span v-else class="item">
          <span class="num">{{ e.fase === 2 ? '🔒' : e.n }}</span>
          <span class="tit">{{ e.titulo }}</span>
          <span class="sub">{{ e.fase === 2 ? 'ainda não sentimos a dor' : 'em breve' }}</span>
        </span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.roadmap ol {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
li a,
li .item {
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--borda);
  background: var(--cartao);
  text-decoration: none;
  color: var(--texto);
  height: 100%;
}
li.pronta a:hover {
  border-color: #6a6a6a;
}
li:not(.pronta) .item {
  opacity: 0.5;
}
.num {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--apagado);
}
.tit {
  color: var(--forte);
  font-size: 14px;
}
.sub {
  font-size: 12px;
  color: var(--apagado);
}
@media (max-width: 700px) {
  .roadmap ol {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
