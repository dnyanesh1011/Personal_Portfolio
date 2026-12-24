const storageKey = "portfolio:visitor-id"
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function createId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID()

  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("")
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function getOrCreateVisitorId(): string | null {
  if (typeof window === "undefined") return null

  try {
    const stored = window.localStorage.getItem(storageKey)
    if (stored && uuidPattern.test(stored)) return stored

    const id = createId()
    window.localStorage.setItem(storageKey, id)
    return id
  } catch {
    return null
  }
}
