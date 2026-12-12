// Etapa 2 → modelo puro da reatividade (a sinapse).
// Sem Vue aqui. O build.mjs da Fig 2 e o Cerebro.vue importam ESTE arquivo.

// Os sinais vitais que o Cérebro guarda como ref.
export const SINAIS = [
  { id: 'energia', nome: 'energia', unidade: '%' },
  { id: 'temperatura', nome: 'temperatura', unidade: '°C' },
  { id: 'glicose', nome: 'glicose', unidade: 'mg/dL' },
  { id: 'peso', nome: 'peso', unidade: 'kg' },
  { id: 'altura', nome: 'altura', unidade: 'm' },
]

export const INICIAL = { energia: 70, temperatura: 36.6, glicose: 90, peso: 70, altura: 1.75 }

// Verdade: glicose de jejum normal fica entre 70 e 99 mg/dL.
export const JEJUM = [70, 99]

const limitar = (v, a, b) => Math.min(b, Math.max(a, v))
const um = (v) => Math.round(v * 10) / 10

// Ações do corpo: funções puras que devolvem os novos valores.
export function aplicar(acao, v) {
  if (acao === 'correr')
    return { ...v, energia: limitar(v.energia - 15, 0, 100), glicose: limitar(v.glicose - 12, 50, 200), temperatura: um(limitar(v.temperatura + 0.4, 34, 41)) }
  if (acao === 'comer') return { ...v, energia: limitar(v.energia + 20, 0, 100), glicose: limitar(v.glicose + 30, 50, 200) }
  if (acao === 'friagem') return { ...v, energia: limitar(v.energia - 5, 0, 100), temperatura: um(limitar(v.temperatura - 0.6, 34, 41)) }
  return v
}

// Leituras derivadas (no Cerebro.vue viram computed: dependentes da glicose).
export function faixaGlicose(g) {
  if (g < JEJUM[0]) return 'baixa'
  if (g <= JEJUM[1]) return 'normal (jejum)'
  if (g <= 140) return 'após comer'
  return 'alta'
}
export const combustivel = (energia, glicose) => Math.round(energia * 0.7 + (glicose - 70) * 0.5)

// Os 3 receptores da Fig 2 = os 3 dependentes que leem a glicose no Cerebro.vue.
export const RECEPTORES = ['render do template', 'computed faixa', 'computed combustível']

// ---------- movimento da sinapse ----------
export const TEMPO_QUEDA = 0.45 // s: a vesícula atravessa a fenda
export const queda = (f) => f * f // começa devagar e acelera (gravidade)
// Brilho do receptor depois que a vesícula chega: decai sozinho.
export const pulsoReceptor = (desde) => (desde < 0 ? 0 : Math.exp(-desde / 0.35))
// Quanto do estoque de vesículas voltou, s segundos depois do disparo.
export const reposicao = (desde) => (desde < 0 ? 1 : 1 - 0.8 * Math.exp(-desde / 0.6))

export function textoReadout({ glicose, dependentes, disparos }) {
  return `glicose ${glicose} mg/dL · dependentes ${dependentes} · disparos ${disparos}`
}

// O quadro parado da figura (verdade do briefing).
export const estadoDaFigura = () => ({ glicose: 90, dependentes: 3, disparos: 12 })
