// Os 10 passos do roadmap. Dado puro, lido pelo RoadmapNav e pelas seções.
// `pronta` marca as etapas já construídas (o curso cresce uma etapa por vez).
export const ETAPAS = [
  { n: 0, titulo: 'O problema', analogia: 'Corpo sem sistema nervoso', conceitos: 'UI = f(estado)', pronta: true },
  { n: 1, titulo: 'Nascimento', analogia: 'Cérebro encaixado no crânio', conceitos: 'createApp · mount · VDOM', pronta: true },
  { n: 2, titulo: 'Reatividade', analogia: 'A sinapse', conceitos: 'ref · reactive · track/trigger', pronta: false },
  { n: 3, titulo: 'Componentes', analogia: 'Dois pulmões, um molde', conceitos: 'SFC · instâncias', pronta: false },
  { n: 4, titulo: 'Template e :key', analogia: 'Renovação celular', conceitos: 'diretivas · diff/patch · :key', pronta: false },
  { n: 5, titulo: 'Props e emits', analogia: 'Nervos motores e sensoriais', conceitos: 'props ↓ · emit ↑ · defineModel', pronta: false },
  { n: 6, titulo: 'computed e watch', analogia: 'O hipotálamo', conceitos: 'computed · watch · onMounted', pronta: false },
  { n: 7, titulo: 'Armadilhas', analogia: 'Patologias', conceitos: 'ERRADO × CERTO', pronta: false },
  { n: 8, titulo: 'Quando o corpo cresce', analogia: 'Corrente sanguínea', conceitos: 'Router · Pinia · provide · composable', pronta: false, fase: 2 },
  { n: 9, titulo: 'O corpo humano', analogia: 'Tudo junto', conceitos: 'síntese', pronta: false, fase: 2 },
]
