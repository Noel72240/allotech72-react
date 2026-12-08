import { IconPhone, IconQuote } from '../icons/AdamIcons.jsx'
import { saveQuoteDraft } from '../../../lib/quoteDraft.js'

function keepDraft(event, action, messages) {
  if (action.type === 'phone') return
  if (!/contact|devis|prendre-rdv/.test(action.value || '')) return
  event.preventDefault()
  const transcript = (messages || [])
    .filter((item) => item.content && !item.isWelcome)
    .map((item) => `${item.role === 'user' ? 'Client' : 'Adam'} : ${item.content}`)
    .join('\n')
  saveQuoteDraft({
    source: 'adam',
    message: `Prédiagnostic Adam\n\n${transcript}\n\nLe créneau d’intervention reste à confirmer par Noël.`,
  })
  window.dispatchEvent(new Event('at72-quote-draft'))
  const target = action.value.includes('prendre-rdv') ? '/prendre-rdv' : '/#contact'
  if (window.location.pathname === '/' && target === '/#contact') {
    window.history.replaceState(null, '', '/#contact')
    document.getElementById('contact')?.scrollIntoView()
    return
  }
  window.location.assign(target)
}

function ActionIcon({ type }) {
  if (type === 'phone') return <IconPhone size={15} />
  return <IconQuote size={15} />
}

export default function AdamSuggestedActions({ actions, messages }) {
  if (!actions?.length) return null

  const primary = actions.find(a => a.type === 'phone') ?? actions[0]
  const secondary = actions.filter(a => a !== primary)

  return (
    <div className="adam-message__actions">
      <a
        href={primary.value}
        className={`adam-action-btn adam-action-btn--primary adam-action-btn--${primary.type}`}
        {...(primary.type === 'phone' ? {} : { target: '_self' })}
        onClick={(event) => keepDraft(event, primary, messages)}
      >
        <ActionIcon type={primary.type} />
        <span>{primary.label}</span>
      </a>
      {secondary.map((action, i) => (
        <a
          key={i}
          href={action.value}
          className="adam-action-btn adam-action-btn--secondary"
          target={action.type === 'phone' ? undefined : '_self'}
          onClick={(event) => keepDraft(event, action, messages)}
        >
          <ActionIcon type={action.type} />
          <span>{action.label}</span>
        </a>
      ))}
    </div>
  )
}
