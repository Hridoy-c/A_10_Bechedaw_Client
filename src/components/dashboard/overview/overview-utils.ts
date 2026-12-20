export const firstName = (name?: string | null) =>
  (name ?? '').trim().split(/\s+/)[0] || 'there'