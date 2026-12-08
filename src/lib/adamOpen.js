import { isAdamAvailable } from './adamClient.js'

/** Ouvre le widget Adam déjà monté dans l’application. */
export const OPEN_ADAM_EVENT = 'allotech72:open-adam'

export function openAdam(prompt = '') {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(OPEN_ADAM_EVENT, {
      detail: { prompt: String(prompt || ''), id: Date.now() },
    }),
  )
}

/** Adam s’il est branché, sinon le formulaire de contact. */
export function openAdamOrContact(prompt) {
  if (!isAdamAvailable()) {
    window.location.assign('/#contact')
    return
  }
  openAdam(prompt)
}
