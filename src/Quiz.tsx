import { useContext, useEffect, useRef, useState } from 'react'
import type { Question } from './curriculum'
import { AudioPlayer } from './AudioPlayer'
import { GuidanceContext } from './Guidance'

export function Quiz({ questions, onFinish, onExit }: { questions: Question[]; onFinish: (score: number) => void; onExit: () => void }) {
  const guided = useContext(GuidanceContext)
  const [firstAnswers, setFirstAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<number | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedbackRegion = useRef<HTMLDivElement>(null)
  const question = questions[index]
  const questionAudio = [question.prompt, ...question.choices.map((item, i) =>
    ['முதல் தேர்வு.', 'இரண்டாவது தேர்வு.', 'மூன்றாவது தேர்வு.'][i] + ' ' + item.label + '.',
  )].join(' ')
  const explanation = feedback === null ? '' : (question.choices[feedback].correct
    ? 'சரியான பதில். ' : 'இந்தப் பதில் சரியில்லை. ') + question.choices[feedback].feedback

  useEffect(() => { heading.current?.focus() }, [index])
  useEffect(() => {
    if (feedback !== null) feedbackRegion.current?.focus()
  }, [feedback])

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (choice === null || feedback !== null) return
    setFeedback(choice)
    if (firstAnswers[index] === undefined) setFirstAnswers([...firstAnswers, choice])
  }

  function advance() {
    if (index === questions.length - 1) {
      onFinish(firstAnswers.filter((answer, i) => questions[i].choices[answer].correct).length)
    } else {
      setIndex(index + 1)
      setChoice(null)
      setFeedback(null)
    }
  }

  return <>
    <p className="eyebrow">கேள்வி {index + 1} / {questions.length}</p>
    <AudioPlayer key={index + '-' + (feedback === null ? 'question' : 'submitted')} transcript={questionAudio} label="கேள்வியும் தேர்வுகளும்" autoPlay={guided && feedback === null}>
      <h1 tabIndex={-1} ref={heading}>{question.prompt}</h1>
    </AudioPlayer>
    <form onSubmit={submit}>
      <fieldset className="stack" disabled={feedback !== null}>
        <legend className="sr-only">ஒரு பதிலைத் தேர்ந்தெடுங்கள்</legend>
        {question.choices.map(({ label }, i) => <div className="answer-row" key={index + '-' + (feedback === null ? 'select' : 'submitted') + '-' + i}>
          <label className="choice">
            <input type="radio" name="answer" aria-label={(i + 1) + '. ' + label} checked={choice === i} onChange={() => setChoice(i)} />
            <span className="number" aria-hidden="true">{i + 1}</span><span>{label}</span>
          </label>
          <div className="choice-audio">
            <AudioPlayer transcript={['முதல் தேர்வு. ', 'இரண்டாவது தேர்வு. ', 'மூன்றாவது தேர்வு. '][i] + label} label={'தேர்வு ' + (i + 1)} showUnavailable={false}>
              <span className="sr-only">{label}</span>
            </AudioPlayer>
          </div>
        </div>)}
      </fieldset>
      <div ref={feedbackRegion} tabIndex={-1} role="status" className={feedback === null ? '' : 'feedback'}>
        {feedback !== null && <AudioPlayer key={index + '-' + feedback} transcript={explanation} label="பதிலின் விளக்கம்" showUnavailable={false} autoPlay={guided}>
          <p>{question.choices[feedback].feedback}</p>
        </AudioPlayer>}
      </div>
      {feedback === null ? <button className="primary full" disabled={choice === null}>பதிலைச் சரிபார்</button> : <div className="stack">
        {!question.choices[feedback].correct && <button type="button" onClick={() => { setChoice(null); setFeedback(null); heading.current?.focus() }}>மீண்டும் முயலுங்கள்</button>}
        <button className="primary" type="button" onClick={advance}>{index + 1 === questions.length ? 'முடிவைப் பார்' : 'அடுத்த கேள்வி'}</button>
      </div>}
    </form>
    <button className="quiet" onClick={onExit}>மதிப்பீட்டை விட்டு வெளியேறு</button>
  </>
}
