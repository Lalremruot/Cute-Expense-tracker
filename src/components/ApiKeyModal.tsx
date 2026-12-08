import { useEffect, useState } from 'react'
import { getGeminiApiKey, setGeminiApiKey } from '../services/apiKey'
import { ModalPortal } from './ModalPortal'

function keyFromEnv(): boolean {
  const v = import.meta.env.VITE_GEMINI_API_KEY
  return typeof v === 'string' && v.trim().length > 0
}

interface ApiKeyModalProps {
  open: boolean
  onClose: () => void
  forceFocus?: boolean
}

export function ApiKeyModal({ open, onClose, forceFocus }: ApiKeyModalProps) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setKey(getGeminiApiKey())
      setError('')
    }
  }, [open])

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!key.trim()) {
      setError('Paste your Google AI Studio API key.')
      return
    }
    setGeminiApiKey(key)
    onClose()
  }

  return (
    <ModalPortal>
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={forceFocus ? undefined : onClose}
    >
      <div
        className="modal"
        role="dialog"
        aria-labelledby="api-key-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="api-key-title" className="modal__title">
          Connect Bubu AI
        </h2>
        <p className="modal__hint">
          Get a free key from{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            Google AI Studio
          </a>
          . Use <code className="inline-code">VITE_GEMINI_API_KEY</code> in{' '}
          <code className="inline-code">.env</code>, or save below (browser only).
        </p>
        {keyFromEnv() ? (
          <p className="modal__env-ok">A key is loaded from your <code className="inline-code">.env</code> file.</p>
        ) : null}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="gemini-key">API key</label>
            <input
              id="gemini-key"
              type="password"
              autoComplete="off"
              placeholder="AIza..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoFocus
            />
            {error ? <p className="form-error">{error}</p> : null}
          </div>
          <div className="modal-actions">
            {!forceFocus ? (
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
            ) : null}
            <button type="submit" className="btn btn--primary">
              Save key
            </button>
          </div>
        </form>
      </div>
    </div>
    </ModalPortal>
  )
}