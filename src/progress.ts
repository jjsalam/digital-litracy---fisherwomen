export type Progress = { last: number | null; completed: number[]; score: number | null }
export type ProgressState = { value: Progress; available: boolean }
export const emptyProgress: Progress = { last: null, completed: [], score: null }

export function readProgress(key: string, lessonCount: number, questionCount: number): ProgressState {
  function validLesson(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < lessonCount
  }
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { value: emptyProgress, available: true }
    try {
      const parsed = JSON.parse(raw)
      const completed = Array.isArray(parsed?.completed) ? [...new Set(parsed.completed.filter(validLesson) as number[])] : []
      const score = Number.isInteger(parsed?.score) && parsed.score >= 0 && parsed.score <= questionCount && completed.length === lessonCount ? parsed.score as number : null
      return { value: { completed, last: validLesson(parsed?.last) ? parsed.last : null, score }, available: true }
    } catch {
      return { value: emptyProgress, available: true }
    }
  } catch {
    return { value: emptyProgress, available: false }
  }
}

export function writeProgress(key: string, value: Progress) {
  try {
    if (value.last === null && value.completed.length === 0 && value.score === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
