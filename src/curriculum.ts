import storyboard from '../content/module-1-storyboard.md?raw'
import assessment from '../content/module-1-assessment.md?raw'
import upiStoryboard from '../content/module-2-storyboard.md?raw'
import upiAssessment from '../content/module-2-assessment.md?raw'
import business from '../content/module-3.json'
import safety from '../content/module-4.json'
import promotion from '../content/module-5.json'

export const remainingCurricula = [business, safety, promotion]

export type Question = { prompt: string; choices: { label: string; correct: boolean; feedback: string }[] }
export type Lesson = { id: string; title: string; slides: string; instruction: string; transcript: string; audio?: string }

// Add MSSRF-approved local recording URLs by lesson ID when available.
const recordings: Partial<Record<string, string>> = {}

// The reviewed planning files are the single source for titles, scripts, prompts and quiz feedback.
function required(value: string | undefined) {
  if (!value) throw new Error('Missing curriculum field')
  return value
}

export const lessons = Array.from(storyboard.matchAll(/^## (L\d+) · (.+) · Slides? (.+)\r?\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm),
  ([, id, title, slides, body]) => {
    const field = (label: string) => required(body.split('\n').find(line => line.startsWith('- **' + label + '.** '))?.split('.** ')[1]?.trim())
    return { id, title, slides, instruction: field('Written instruction'), transcript: field('Narration'), audio: recordings[id] }
  })

export const questions = assessment.split(/^## \d+ · /m).slice(1).map(section => ({
  prompt: required(section.match(/^\*\*(.+)\*\*\s*$/m)?.[1]),
  choices: section.split('\n').filter(line => line.startsWith('| ')).slice(1).map(line => {
    const [, label, feedback] = line.split('|')
    return { label: label.replace(' **Correct**', '').trim(), correct: label.includes('**Correct**'), feedback: feedback.trim() }
  }),
}))

export const upiLessons: Lesson[] = upiStoryboard.split(/^## /m).slice(1).map(section => {
  const [heading] = section.split('\n')
  const [id, title, slides] = heading.trim().split(' · ')
  const instruction = required(section.match(/^\*\*Objective and instruction\.\*\* .* \*\*(.+)\*\*\s*$/m)?.[1])
  const transcript = required(section.match(/^\*\*Narration\.\*\* (.+)$/m)?.[1])
  return { id, title, slides, instruction, transcript, audio: recordings[id] }
})

export const upiQuestions: Question[] = upiAssessment.split('\n').filter(line => /^\| \d+ \/ U/.test(line)).map(line => {
  const [, , prompt, answers, explanation] = line.split('|').map(cell => cell.trim())
  const choices = answers.split(' · ').map(answer => ({
    label: answer.replace(/\*\*/g, '').replace(/^[ABC]\. /, ''),
    correct: answer.startsWith('**'),
    feedback: explanation,
  }))
  return { prompt, choices }
})
