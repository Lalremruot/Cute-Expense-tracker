import { useCallback, useEffect, useRef, useState } from 'react'
import { getGeminiApiKey, hasGeminiApiKey } from '../services/apiKey'
import { streamGuideMessage } from '../services/gemini'
import type { ChatMessage } from '../types/chat'
import { buildExpenseContext } from '../utils/expenseContext'
import { useExpenseStore } from '../hooks/useExpenseStore'
import { ApiKeyModal } from './ApiKeyModal'
import { BubuMascot } from './BubuMascot'

const STARTER_ID = 'welcome'

const SUGGESTIONS = [
  'How am I doing this month?',
  'Where am I spending the most?',
  'Give me 3 cute tips to save money',
]

function welcomeMessage(): ChatMessage {
  return {
    id: STARTER_ID,
    role: 'assistant',
    content:
      'Hii! I’m Bubu ✨ I can see your budget and expenses for the month you picked. Ask me anything — like whether you’re on track or where to trim spending!',
    createdAt: Date.now(),
  }
}

export function AiGuideTab() {
  const store = useExpenseStore()
  const [messages, setMessages] = useState<ChatMessage[]>(() => [welcomeMessage()])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [keyOpen, setKeyOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading, streaming, scrollToBottom])

  useEffect(() => {
    if (!hasGeminiApiKey()) setKeyOpen(true)
  }, [])

  async function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading || streaming) return

    if (!hasGeminiApiKey()) {
      setKeyOpen(true)
      return
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    }
    const historyForApi = messages.filter((m) => m.id !== STARTER_ID && m.role !== 'error')
    const assistantId = crypto.randomUUID()

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
      },
    ])
    setInput('')
    setLoading(true)
    setStreaming(false)

    try {
      const apiKey = getGeminiApiKey()
      const context = buildExpenseContext(store)
      let started = false

      await streamGuideMessage(apiKey, context, trimmed, historyForApi, (delta) => {
        if (!started) {
          started = true
          setLoading(false)
          setStreaming(true)
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + delta } : m,
          ),
        )
      })

      if (!started) setLoading(false)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong talking to Bubu.'
      setMessages((prev) => {
        const withoutEmpty = prev.filter((m) => m.id !== assistantId || m.content.length > 0)
        return [
          ...withoutEmpty.filter((m) => m.id !== assistantId),
          {
            id: crypto.randomUUID(),
            role: 'error',
            content: message,
            createdAt: Date.now(),
          },
        ]
      })
    } finally {
      setLoading(false)
      setStreaming(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void send(input)
  }

  function clearChat() {
    setMessages([welcomeMessage()])
  }

  const showThinking = loading && !streaming

  return (
    <section className="ai-guide" aria-labelledby="ai-guide-title">
      <h2 id="ai-guide-title" className="visually-hidden">
        Bubu AI guide
      </h2>

      <div className="ai-guide__toolbar">
        <button type="button" className="ai-guide__tool-btn" onClick={() => setKeyOpen(true)}>
          🔑 API key
        </button>
        <button type="button" className="ai-guide__tool-btn" onClick={clearChat}>
          ✨ New chat
        </button>
      </div>

      <div className="ai-guide__messages" ref={listRef}>
        {messages.map((m) => {
          if (m.role === 'assistant' && m.content === '' && (loading || streaming)) {
            return null
          }
          return (
            <div
              key={m.id}
              className={`chat-bubble chat-bubble--${m.role === 'user' ? 'user' : m.role === 'error' ? 'error' : 'assistant'}`}
            >
              {m.role === 'assistant' || m.role === 'error' ? (
                <BubuMascot size="sm" className="chat-bubble__avatar" />
              ) : null}
              <div className="chat-bubble__text">{m.content}</div>
            </div>
          )
        })}
        {showThinking ? (
          <div className="chat-bubble chat-bubble--assistant chat-bubble--typing">
            <BubuMascot size="sm" className="chat-bubble__avatar" />
            <div className="chat-bubble__text">Bubu is thinking…</div>
          </div>
        ) : null}
      </div>

      <div className="ai-guide__suggestions">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className="ai-guide__chip"
            onClick={() => void send(s)}
            disabled={loading || streaming}
          >
            {s}
          </button>
        ))}
      </div>

      <form className="ai-guide__composer" onSubmit={handleSubmit}>
        <textarea
          className="ai-guide__input"
          rows={2}
          placeholder="Ask Bubu about your spending…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading || streaming}
        />
        <button
          type="submit"
          className="btn btn--primary ai-guide__send"
          disabled={loading || streaming || !input.trim()}
        >
          Send
        </button>
      </form>

      <ApiKeyModal open={keyOpen} onClose={() => setKeyOpen(false)} />
    </section>
  )
}