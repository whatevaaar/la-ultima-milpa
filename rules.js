// Coordinates are in logical pixels, independent of device size.
export const places = [
  {x: 68, name: 'Casa', note: 'El quinqué está listo para la noche.'},
  {x: 144, name: 'Costales', note: 'Dos costales. Huele a maíz recién cortado.'},
  {x: 288, name: 'Milpa', note: 'Las hojas crujen. La tierra pide agua.'},
  {x: 390, name: 'Camino', note: 'Hay huellas de caballo en el polvo.'}
]
export const phases = ['Mañana', 'Tarde', 'Noche']
export function start() {
  return {x: 181, target: 181, facing: 1, phase: 0, pending: null, active: null}
}
export function walk(state, x, place = null) {
  if (!Number.isFinite(x)) return state
  const target = Math.max(12, Math.min(420, x))
  return {...state, target, facing: Math.sign(target-state.x) || state.facing,
    pending: place, active: null}
}
export function tick(state, seconds) {
  const distance = state.target - state.x
  const step = Math.max(0, seconds) * 96
  if (Math.abs(distance) > step) {
    return {...state, x: state.x + Math.sign(distance)*step}
  }
  return {...state, x: state.target, active: state.pending ?? state.active, pending: null}
}
export function advance(state) {
  return {...state, phase: (state.phase+1)%phases.length, pending: null, active: null}
}
