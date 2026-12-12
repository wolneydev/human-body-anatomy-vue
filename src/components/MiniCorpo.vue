<!--
  Etapa 1 → MiniCorpo: um mini-app de verdade, montado com createApp(...).mount(...)
  Conceito Vue → ciclo do nascimento: onBeforeMount (render vai rodar) → VDOM → onMounted (DOM real)
  Analogia → um cérebro pequeno que a gente desencaixa e encaixa de novo
  Regra KISS → só ganchos públicos; o resto do curso nunca precisa disso
-->
<script setup>
import { onBeforeMount, onMounted, getCurrentInstance, ref } from 'vue'

const props = defineProps({
  nascimento: { type: Number, required: true }, // prop ↓: qual nascimento é este
  aoEvento: { type: Function, required: true }, // avisa o pai a cada passo (só para a demo)
})

const raiz = ref(null) // template ref: o elemento real, só existe depois do mount
const hora = new Date().toLocaleTimeString('pt-BR')

// Passo 4: o Vue vai chamar a função render pela primeira vez.
onBeforeMount(() => props.aoEvento('render', 'onBeforeMount: a função render vai rodar'))

onMounted(() => {
  // Passo 5: o resultado do render é uma árvore de objetos (VNode). Só para ver, nada mais.
  const vnode = getCurrentInstance().subTree
  props.aoEvento('vdom', `VNode { type: '${vnode.type}', filhos: ${vnode.children.length} }`)
  // Passo 6: agora o elemento existe de verdade no navegador.
  props.aoEvento('dom', `onMounted: <${raiz.value.tagName.toLowerCase()}> está no DOM`)
})
</script>

<template>
  <section ref="raiz" class="mini">
    <strong>🧠 Cérebro ligado</strong>
    <span>nascimento nº {{ nascimento }} · às {{ hora }}</span>
  </section>
</template>

<style scoped>
.mini {
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--certo);
  color: var(--forte);
}
.mini span {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--texto);
}
</style>
