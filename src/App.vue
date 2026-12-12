<!--
  Etapa 0–7 → App.vue
  Conceito Vue → componente raiz (o primeiro a ser montado em #app)
  Analogia → o corpo inteiro; por enquanto só existe a Fase 1
  Regra KISS → sem Router enquanto houver uma tela só (o Router chega na Etapa 8)
-->
<script setup>
import FaseUm from './pages/FaseUm.vue'
</script>

<template>
  <FaseUm />
</template>
