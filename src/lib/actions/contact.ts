export type ContactPayload = {
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
  /** Honeypot: must stay empty for real visitors. */
  website?: string;
};

export type ContactResult = { id: string; reference: string };

// Same URL cleanup as lib/api/client.ts. Contact is public, so no auth token is needed.
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

/** Sends a contact message to the Express API (POST /api/public/contact). */
export async function sendContactMessage(payload: ContactPayload): Promise<ContactResult> {
  let res: Response;

  try {
    res = await fetch(`${API_URL}/api/public/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  const body = (await res.json().catch(() => null)) as
    | (Partial<ContactResult> & { error?: string })
    | null;

  if (!res.ok) {
    throw new Error(body?.error ?? "Could not send your message. Please try again.");
  }

  return { id: body?.id ?? "", reference: body?.reference ?? "" };
}