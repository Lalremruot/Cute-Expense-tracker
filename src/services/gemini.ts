import { GoogleGenerativeAI } from '@google/generative-ai'
import type { ChatMessage } from '../types/chat'

const MODEL_CACHE_KEY = 'bubu-gemini-model-ok'
const MODEL_FALLBACK_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
] as const

const MAX_HISTORY_TURNS = 6
const PER_MODEL_TIMEOUT_MS = 28_000

const SYSTEM_INSTRUCTION = `You are Bubu, the cute bear mascot coach in "Bubu Bank" (India, INR ₹).
Use ONLY the budget/expense data the user sends each turn. Be warm, girly, brief.
Keep answers under ~100 words unless they ask for more detail. Short bullets are OK.
If budget is unset, nudge them to set it. Never invent transactions.
General guidance only, not professional financial advice.`

function getCachedModel(): string | null {
  try {
    return sessionStorage.getItem(MODEL_CACHE_KEY)
  } catch {
    return null
  }
}

function setCachedModel(modelId: string): void {
  try {
    sessionStorage.setItem(MODEL_CACHE_KEY, modelId)
  } catch {
    /* ignore */
  }
}

function modelCandidates(): string[] {
  const cached = getCachedModel()
  const fromEnv = import.meta.env.VITE_GEMINI_MODEL
  const list: string[] = []

  if (typeof fromEnv === 'string' && fromEnv.trim()) list.push(fromEnv.trim())
  if (cached && !list.includes(cached)) list.push(cached)
  for (const m of MODEL_FALLBACK_CHAIN) {
    if (!list.includes(m)) list.push(m)
  }
  return list
}

function isRetryableModelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return (
    msg.includes('[503]') ||
    msg.includes('[404]') ||
    msg.includes('high demand') ||
    msg.includes('no longer available') ||
    msg.includes('not found') ||
    msg.includes('timed out')
  )
}

function trimHistory(history: ChatMessage[]): ChatMessage[] {
  return history.filter((m) => m.role !== 'error').slice(-MAX_HISTORY_TURNS)
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error('Bubu timed out waiting for Gemini — try again.')), ms)
    }),
  ])
}

async function streamWithModel(
  apiKey: string,
  modelId: string,
  expenseContext: string,
  userText: string,
  history: ChatMessage[],
  onChunk: (delta: string) => void,
): Promise<void> {
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: modelId,
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      maxOutputTokens: 450,
      temperature: 0.65,
    },
  })

  const geminiHistory = trimHistory(history).map((m) => ({
    role: m.role === 'user' ? ('user' as const) : ('model' as const),
    parts: [{ text: m.content }],
  }))

  const chat = model.startChat({ history: geminiHistory })
  const prompt = `[Data]\n${expenseContext}\n\n[User]\n${userText}`

  const result = await chat.sendMessageStream(prompt)
  let gotText = false

  for await (const chunk of result.stream) {
    const delta = chunk.text()
    if (delta) {
      gotText = true
      onChunk(delta)
    }
  }

  if (!gotText) throw new Error('Bubu had nothing to say — try again.')
  setCachedModel(modelId)
}

export async function streamGuideMessage(
  apiKey: string,
  expenseContext: string,
  userText: string,
  history: ChatMessage[],
  onChunk: (delta: string) => void,
): Promise<void> {
  const candidates = modelCandidates()
  let lastError: unknown

  for (const modelId of candidates) {
    try {
      await withTimeout(
        streamWithModel(apiKey, modelId, expenseContext, userText, history, onChunk),
        PER_MODEL_TIMEOUT_MS,
      )
      return
    } catch (err) {
      lastError = err
      if (!isRetryableModelError(err)) throw err
    }
  }

  throw new Error(
    lastError instanceof Error
      ? `${lastError.message}\n\nTried: ${candidates.join(', ')}. Set VITE_GEMINI_MODEL=gemini-3.5-flash-lite in .env`
      : 'All models were busy. Try again shortly.',
  )
}