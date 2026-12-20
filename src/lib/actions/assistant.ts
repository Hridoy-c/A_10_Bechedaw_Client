import { requestApp } from '@/lib/api/client'

export type AssistantListing = {
  id: string
  title: string
  price: number
  category: string
  condition: string
  location: string
  image: string | null
  seller: string
  sellerVerified: boolean
}

export type ChatTurn = { role: 'user' | 'assistant'; content: string }

/** Sends the conversation to the Express AI endpoint (the Gemini key never reaches the browser). */
export function sendAssistantMessage(messages: ChatTurn[]) {
  return requestApp<{ reply: string; listings: AssistantListing[] }>('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
  })
}