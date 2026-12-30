import { resetSection } from './InlineView'

export function startProject() {
  resetSection('contacts')
  requestAnimationFrame(() => document.getElementById('contacts')?.scrollIntoView())
}
