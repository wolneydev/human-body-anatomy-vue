// Etapa 0 → modelo puro do "corpo sem sistema nervoso".
// Sem Vue aqui: funções puras. O build.mjs da Fig 0 e os componentes Vue
// importam ESTE arquivo. É a "única fonte de verdade" aplicada à própria figura.

// Verdade da figura: 4 órgãos, cada um com uma CÓPIA do mesmo dado (a temperatura).
export const ORGAOS = [
  { id: 'coracao', nome: 'Coração' },
  { id: 'pulmao', nome: 'Pulmão' },
  { id: 'estomago', nome: 'Estômago' },
  { id: 'pele', nome: 'Pele' },
]

// O órgão cuja alavanca a gente "esquece" de puxar (o updateUI incompleto).
export const ESQUECIDO = 'pele'

// Estado inicial: todo órgão começa com a mesma cópia.
export function estadoInicial(temperatura = 36.5) {
  const copias = {}
  for (const o of ORGAOS) copias[o.id] = temperatura
  return { fonte: temperatura, copias }
}

// Muda só a fonte. No JS puro, as cópias NÃO mudam sozinhas.
export function mudarFonte(estado, temperatura) {
  return { fonte: arredondar(temperatura), copias: { ...estado.copias } }
}

// "Puxar as alavancas" = chamar updateUI(): copia a fonte para cada órgão,
// menos o que foi esquecido.
export function puxarAlavancas(estado, esquecido = null) {
  const copias = { ...estado.copias }
  for (const o of ORGAOS) if (o.id !== esquecido) copias[o.id] = estado.fonte
  return { fonte: estado.fonte, copias }
}

// Um órgão está em dia quando a cópia dele é igual à fonte.
export const emDia = (estado, id) => estado.copias[id] === estado.fonte

export const contarAtualizados = (estado) => ORGAOS.filter((o) => emDia(estado, o.id)).length

// Quantos lugares guardam o dado. JS puro: 4 cópias. Vue: 1 fonte (o ref).
export const contarCopias = (modo) => (modo === 'vue' ? 1 : ORGAOS.length)

export function textoReadout(estado, modo = 'js') {
  return `órgãos atualizados: ${contarAtualizados(estado)}/${ORGAOS.length} · cópias do dado: ${contarCopias(modo)}`
}

// Estado que a Fig 0 mostra parada (a "verdade" do briefing): febre chegou,
// 3 alavancas puxadas, a da pele esquecida → 3/4.
export function estadoDaFigura() {
  return puxarAlavancas(mudarFonte(estadoInicial(36.5), 38.2), ESQUECIDO)
}

// Cor da pele em função da temperatura (UI = f(estado)).
export function corDaPele(temperatura) {
  if (temperatura >= 37.8) return '#e8806a' // febre: corada
  if (temperatura <= 35.5) return '#9fb4d8' // frio: azulada
  return '#e3b48f' // normal
}

export const formatarTemp = (t) => `${t.toFixed(1).replace('.', ',')} °C`

function arredondar(n) {
  return Math.round(n * 10) / 10
}
