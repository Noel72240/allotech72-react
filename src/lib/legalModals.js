let returnFocus = null
let pendingId = null

export function openModal(id) {
  const modal = document.getElementById(id)
  if (!modal) {
    pendingId = id
    window.dispatchEvent(new Event('at72-load-modals'))
    return
  }
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  modal.classList.add('open')
  document.body.style.overflow = 'hidden'
  modal.querySelector('button')?.focus()
}

export function closeModal(id) {
  document.getElementById(id)?.classList.remove('open')
  document.body.style.overflow = ''
  returnFocus?.focus()
  returnFocus = null
}

export function takePendingModal() {
  const id = pendingId
  pendingId = null
  return id
}
