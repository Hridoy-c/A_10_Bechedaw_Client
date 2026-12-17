const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'

export async function getAllUsers(): Promise<unknown> {
 const res = await fetch(`${API_URL}/v1/user`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })

  if (!res.ok) {
    let message = 'Could not load users.'
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      /* response wasn't JSON */
    }
    throw new Error(message)
  }

  return res.json() // { count, users: [...] }, handled by extractList in use-users.ts
}