import { createContext } from 'react'

export const GuidanceContext = createContext(false)
const key = 'sheconnects.guidance.v1'

export function readGuidance() {
  try { return localStorage.getItem(key) !== 'off' } catch { return true }
}

export function saveGuidance(enabled: boolean) {
  try { localStorage.setItem(key, enabled ? 'on' : 'off') } catch { /* Guidance still works in this session. */ }
}
