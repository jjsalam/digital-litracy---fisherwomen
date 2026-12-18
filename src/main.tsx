import { useContext, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ActivityPanel } from './Activities'
import { AudioPlayer } from './AudioPlayer'
import { Icon, type IconName } from './Icons'
import { Quiz } from './Quiz'
import { lessons, questions, upiLessons, upiQuestions, remainingCurricula, type Lesson, type Question } from './curriculum'
import { emptyProgress, readProgress, writeProgress, type Progress, type ProgressState } from './progress'
import { GuidanceContext, readGuidance, saveGuidance } from './Guidance'
import './style.css'

type Module = { id: number; title: string; icon: IconName; storage: string; lessons: Lesson[]; questions: Question[] }
const modules: Module[] = [
  { id: 1, title: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்', icon: 'phone', storage: 'sheconnects.progress.v1', lessons, questions },
  { id: 2, title: 'UPI & டிஜிட்டல் பணப் பரிவர்த்தனை', icon: 'wallet', storage: 'sheconnects.module2.progress.v1', lessons: upiLessons, questions: upiQuestions },
]
modules.push(...remainingCurricula.map((curriculum, index): Module => ({
  id: index + 3, title: curriculum.title, icon: (['chat', 'shield', 'video'] as const)[index],
  storage: 'sheconnects.module' + (index + 3) + '.progress.v1',
  lessons: curriculum.lessons, questions: curriculum.questions,
})))
const route = (course: Module, screen: string) => course.id === 1 ? screen
  : screen === 'module' ? 'module-' + course.id : 'module-' + course.id + '/' + screen
const lessonPath = (course: Module, index: number) => route(course, 'lesson/' + course.lessons[index].id)
const moduleNumber = (course: Module) => '0' + course.id
const percent = (part: number, total: number) => Math.round(part / total * 100)
const currentPath = () => location.hash.slice(2)
const navigate = (path: string) => { location.hash = '/' + path }
const hasStarted = (progress: Progress) => progress.last !== null

function ProgressIndicator({ count, course }: { count: number; course: Module }) {
  const total = course.lessons.length
  return <div className="progress">
    <span>{count} / {total} பாடங்கள் முடிந்தன{course.id >= 2 && ' · ' + percent(count, total) + '%'}</span>
    <progress aria-label="முடித்த பாடங்கள்" max={total} value={count} />
  </div>
}

function Home({ states, resume, guided, setGuided }: {
  states: Record<Module['id'], ProgressState>; resume: (course: Module) => void
  guided: boolean; setGuided: (enabled: boolean) => void
}) {
  const names = ['போன்', 'பணம்', 'வியாபாரம்', 'பாதுகாப்பு', 'விளம்பரம்']
  const welcome = 'வணக்கம்! எதைக் கற்க வேண்டும் என்று கீழே உள்ள படத்தைத் தொடுங்கள். போன், பணம், வியாபாரம், பாதுகாப்பு, விளம்பரம் என்று ஐந்து பகுதிகள் உள்ளன. ஒலிபெருக்கி குறியைத் தொட்டால் விளக்கத்தைக் கேட்கலாம். பேசும்போது அதையே தொட்டால் இடைநிறுத்தலாம். மீண்டும் தொட்டால் தொடரலாம். முதல் முறையாகக் கற்கிறீர்கள் என்றால் போன் படத்தைத் தொடுங்கள்.'
  return <>
    <h1 className="home-title" tabIndex={-1}>போனில் கற்போம்</h1>
    <div className="welcome-guide">
      <AudioPlayer transcript={welcome} label="முகப்பு வழிகாட்டல்" autoPlay={guided} buttonText="கேட்டு தொடங்குங்கள்">
        <p>படத்தைத் தொட்டு தொடங்குங்கள்.</p>
      </AudioPlayer>
      <button className="guidance-switch" role="switch" aria-checked={guided} onClick={() => setGuided(!guided)}>
        <Icon name="speaker" size={20} />கேட்டு கற்க <strong>{guided ? 'இயங்குகிறது' : 'அணைந்துள்ளது'}</strong>
      </button>
    </div>
    <h2 className="sr-only">கற்றல் பகுதிகள்</h2>
    <div className="module-grid">
      {modules.map(course => {
        const progress = states[course.id].value
        const count = progress.completed.length
        return <section key={course.id} className={'module active module-tile tile-' + course.id} aria-labelledby={'module-title-' + course.id}>
          <h3 className="sr-only" id={'module-title-' + course.id}>{course.title}</h3>
          <button className="module-open" aria-label={hasStarted(progress) ? 'தொடருங்கள்' : 'தொடங்குங்கள்'}
            onClick={() => hasStarted(progress) ? resume(course) : navigate(route(course, 'module'))}>
            <span className="module-icon"><Icon name={course.icon} size={38} /></span>
            <strong className="module-short">{names[course.id - 1]}</strong>
            <span className="module-action">{hasStarted(progress) ? 'தொடர்' : 'தொடங்கு'} <Icon name="arrow" size={16} /></span>
          </button>
          <div className="tile-progress">
            <span aria-hidden="true">{count}/{course.lessons.length} {progress.score !== null && <Icon name="check" size={16} />}</span>
            <span className="sr-only">{count} / {course.lessons.length} பாடங்கள் முடிந்தன{course.id >= 2 && ' · ' + percent(count, course.lessons.length) + '%'}</span>
            <progress aria-label={course.title + ' முடித்த பாடங்கள்'} max={course.lessons.length} value={count} />
          </div>
          {progress.score !== null && <span className="sr-only">பகுதி {course.id} முடிந்தது</span>}
        </section>
      })}
    </div>
    <details className="home-information"><summary>பயிற்சி பற்றிய தகவல்</summary>
      <p className="muted simulation-note">இங்குள்ள பெயர்கள், கடைகள், விலைகள் பயிற்சிக்கான கற்பனைத் தகவல்கள். பணம் செலுத்துதல், செய்தி அனுப்புதல் போன்ற செயல்கள் பயிற்சித் திரைக்குள் மட்டுமே நடக்கும்.</p>
    </details>
  </>
}
function Overview({ course, progress, resume, reset }: { course: Module; progress: Progress; resume: () => void; reset: () => void }) {
  const guided = useContext(GuidanceContext)
  const dialog = useRef<HTMLDialogElement>(null)
  const [confirming, setConfirming] = useState(false)
  function openReset() {
    setConfirming(true)
    dialog.current?.showModal()
  }
  return <>
    <p className="eyebrow">பகுதி {moduleNumber(course)}</p><h1 tabIndex={-1}>{course.title}</h1>
    <AudioPlayer label="பகுதி வழிகாட்டல்" autoPlay={guided} transcript={course.title + '. தொடங்குங்கள் அல்லது தொடருங்கள் என்ற பெரிய பொத்தானைத் தொடுங்கள். ஒவ்வொரு பாடத்திலும் ஒரு சிறிய பயிற்சி செய்யலாம். முடித்த பிறகு அடுத்தது என்ற அம்புக் குறியைத் தொடுங்கள்.'}>
      <p>ஒரு சிறிய பயிற்சி செய்து கற்போம்.</p>
    </AudioPlayer>
    <ProgressIndicator count={progress.completed.length} course={course} />
    <button className="primary full overview-start" onClick={resume}><Icon name="arrow" />{hasStarted(progress) ? 'தொடருங்கள்' : 'தொடங்குங்கள்'}</button>
    <details className="overview-lessons"><summary>பாடங்களைப் பார்</summary><ol className="lesson-list">
      {course.lessons.map(({ id, title }, i) => <li key={id}>
        {progress.completed.includes(i) ?
          <button onClick={() => navigate(lessonPath(course, i))}><span className="number">{i+1}</span>{title}<Icon name="check" size={18} /><span className="sr-only">முடிந்தது</span></button> :
          <span className="lesson-item"><span className="number">{i+1}</span>{title}</span>}
      </li>)}
    </ol></details>
    <p className="muted">உங்கள் கற்றல் பதிவு இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும். உலாவியின் தரவை அழித்தால் பதிவும் அழியலாம்.</p>
    <button className="quiet" onClick={openReset}>கற்றல் பதிவை அழி</button>
    <dialog ref={dialog} aria-labelledby="reset-title" onClose={() => setConfirming(false)}>
      <h2 id="reset-title">கற்றல் பதிவை அழிக்கவா?</h2>
      <p>{course.id !== 1 && 'பகுதி ' + course.id + '-இல் '}முடித்த பாடங்களும் மதிப்பெண்ணும் இந்தச் சாதனத்திலிருந்து அழியும்.</p>
      {confirming && <div className="stack">
        <button autoFocus onClick={() => dialog.current?.close()}>வேண்டாம்</button>
        <button className="danger" onClick={() => { dialog.current?.close(); reset() }}>பதிவை அழி</button>
      </div>}
    </dialog>
  </>
}

function LessonScreen({ course, index, done, onComplete }: { course: Module; index: number; done: boolean; onComplete: () => void }) {
  const guided = useContext(GuidanceContext)
  const { lessons } = course
  const lesson = lessons[index]
  const isUpi = course.id === 2
  return <>
    <p className="eyebrow">பாடம் {index+1} / {lessons.length}</p>
    <h1 tabIndex={-1}>{lesson.title}</h1>
    <AudioPlayer source={lesson.audio} transcript={lesson.transcript} autoPlay={guided}>
      <p className="instruction">{lesson.instruction}</p>
    </AudioPlayer>
    <ActivityPanel id={lesson.id} onComplete={onComplete} />
    <details className="lesson-transcript"><summary>முழு விளக்கம்</summary><p>{lesson.transcript}</p></details>
    <details className="source-details"><summary>பாட ஆதாரம்</summary>
    {course.id >= 3 ? <p className="muted source-note">
      மூலப் படவில்லைகள்: {lesson.slides} · எளிமைப்படுத்திய விளக்கமும் பயிற்சியும் · வழிமுறைகள் இறுதி மதிப்பாய்வில்
    </p> : isUpi ? <p className="muted source-note">
      {lesson.id !== 'U05' && <>மூலப் படவில்லைகள்: {lesson.slides.match(/[\d–]+/)?.[0]} · </>}
      {lesson.id === 'U05' || lesson.id === 'U06' ? 'புதிதாகச் சேர்த்த பாதுகாப்புப் பயிற்சி' : 'மூலத்திலிருந்து எளிமைப்படுத்திய பயிற்சி'}
      {lesson.id !== 'U01' && ' · உண்மை ஆப்பின் திரை அல்லது நடைமுறை சரிபார்க்கப்பட வேண்டும்'}
    </p> : <p className="muted source-note">பயிற்சி மூலப் படவில்லைகள்: {lesson.slides} · எளிய விளக்கமும் பயிற்சியும்</p>}</details>
    {!done && <p id="next-hint" className="muted">அடுத்த பாடத்துக்குச் செல்ல பயிற்சியை முடிக்கவும்.</p>}
    <nav className="lesson-nav" aria-label="பாட வழிசெலுத்தல்">
      <button onClick={() => navigate(index === 0 ? route(course, 'module') : lessonPath(course, index - 1))}><span className="previous-arrow"><Icon name="arrow" size={20} /></span>முந்தையது</button>
      <button className="primary" disabled={!done} aria-describedby={done ? undefined : 'next-hint'}
        onClick={() => navigate(index + 1 === lessons.length ? route(course, 'assessment') : lessonPath(course, index + 1))}>அடுத்தது<Icon name="arrow" size={20} /></button>
    </nav>
  </>
}

function App() {
  const [guided, setGuided] = useState(readGuidance)
  function changeGuidance(enabled: boolean) { setGuided(enabled); saveGuidance(enabled) }
  const [states, setStates] = useState(() => Object.fromEntries(modules.map(course => [
    course.id, readProgress(course.storage, course.lessons.length, course.questions.length),
  ])) as Record<number, ProgressState>)
  const progressRef = useRef(states)
  const [path, setPath] = useState(currentPath)
  const main = useRef<HTMLElement>(null)
  const course = modules.find(item => path === 'module-' + item.id || path.startsWith('module-' + item.id + '/')) ?? modules[0]
  const { lessons, questions } = course
  const state = states[course.id]
  const progress = state.value
  const assessmentPath = route(course, 'assessment')
  const quizPath = route(course, 'quiz')
  const resultsPath = route(course, 'results')
  const allDone = progress.completed.length === lessons.length
  const lessonIndex = lessons.findIndex((_, index) => path === lessonPath(course, index))
  const firstUnfinished = lessons.findIndex((_, index) => !progress.completed.includes(index))
  const canOpenLesson = lessonIndex >= 0 && (allDone || lessonIndex <= firstUnfinished || progress.completed.includes(lessonIndex))
  const canAssess = allDone && [assessmentPath, quizPath, resultsPath].includes(path)
  const showingQuiz = canAssess && path === quizPath

  function save(course: Module, value: Progress) {
    const next = { ...progressRef.current, [course.id]: { value, available: writeProgress(course.storage, value) } }
    progressRef.current = next
    setStates(next)
  }

  useEffect(() => {
    const handle = () => setPath(currentPath())
    addEventListener('hashchange', handle)
    return () => removeEventListener('hashchange', handle)
  }, [])

  useEffect(() => {
    const latest = progressRef.current[course.id].value
    if (canOpenLesson && latest.last !== lessonIndex) save(course, { ...latest, last: lessonIndex })
    // An unfinished quiz resumes at its entry screen after a reload or deep link.
    if (path === quizPath && !history.state?.sheconnectsAttempt) {
      history.replaceState(null, '', '#/' + assessmentPath)
      setPath(assessmentPath)
      return
    }
    if (path !== quizPath) {
      window.scrollTo(0, 0)
      main.current?.querySelector('h1')?.focus()
    }
  }, [path, lessonIndex, canOpenLesson, course, quizPath, assessmentPath])

  function resume(target: Module) {
    const saved = progressRef.current[target.id].value
    const unfinished = target.lessons.findIndex((_, index) => !saved.completed.includes(index))
    if (unfinished === -1) navigate(route(target, saved.score === null ? 'assessment' : 'results'))
    else navigate(lessonPath(target, saved.last ?? unfinished))
  }

  function startQuiz() {
    history.pushState({ sheconnectsAttempt: true }, '', '#/' + quizPath)
    setPath(quizPath)
    window.scrollTo(0, 0)
  }

  function leaveQuiz(destination: 'results' | 'assessment') {
    const next = route(course, destination)
    history.replaceState(null, '', '#/' + next)
    setPath(next)
  }

  const showHome = path === ''
  return <GuidanceContext.Provider value={guided}>
    <header className="top">
      <div className="top-inner">
        <span className="brand-icon"><Icon name="waves" size={21} /></span>
        <span className="wordmark" lang="en">SheConnects</span>
        {!showHome && <button className="home-link" onClick={() => navigate('')}><Icon name="home" size={20} />முகப்பு</button>}
      </div>
    </header>
    <main ref={main} className={"shell" + (canOpenLesson ? " lesson-page" : "")}>
      {!state.available && <p role="status" className="feedback">கற்றல் பதிவு சேமிக்கப்படவில்லை. இந்தப் பக்கம் திறந்திருக்கும் வரை மட்டுமே பதிவு இருக்கும்.</p>}
      {showHome ? <Home states={states} resume={resume} guided={guided} setGuided={changeGuidance} />
        : canOpenLesson ? <LessonScreen key={lessons[lessonIndex].id} course={course} index={lessonIndex} done={progress.completed.includes(lessonIndex)}
            onComplete={() => {
              const latest = progressRef.current[course.id].value
              if (!latest.completed.includes(lessonIndex)) save(course, { ...latest, completed: [...latest.completed, lessonIndex] })
            }} />
        : showingQuiz ? <Quiz key={course.id} questions={questions} onExit={() => leaveQuiz('assessment')} onFinish={score => { save(course, { ...progressRef.current[course.id].value, score }); leaveQuiz('results') }} />
        : canAssess && path === resultsPath && progress.score !== null ? <>
          <span className="module-icon"><Icon name="check" /></span>
          <h1 tabIndex={-1}>பகுதி {course.id} முடிந்தது!</h1>
          <p className="score">{progress.score} / {questions.length}</p><p>முதல் பதில்களின் மதிப்பெண்{course.id >= 2 && ' · ' + percent(progress.score, questions.length) + '%'}</p>
          <div className="stack"><button className="primary" onClick={startQuiz}>மீண்டும் முயலுங்கள்</button>
            <button onClick={() => navigate(route(course, 'module'))}>பாடங்களைப் பாருங்கள்</button>
            <button onClick={() => navigate('')}>முகப்புக்குச் செல்லுங்கள்</button></div>
        </> : canAssess ? <>
          <p className="eyebrow">பகுதி {moduleNumber(course)}</p><h1 tabIndex={-1}>கற்றதைச் சரிபார்ப்போம்</h1>
          <AudioPlayer label="மதிப்பீட்டு வழிகாட்டல்" autoPlay={guided} transcript="ஐந்து கேள்விகள் உள்ளன. ஒவ்வொரு கேள்வியையும் கேளுங்கள். பதிலுக்கு அருகில் உள்ள ஒலிபெருக்கியைத் தொட்டு அதை மட்டும் மீண்டும் கேட்கலாம். ஒரு பதிலைத் தேர்ந்தெடுத்து, பதிலைச் சரிபார் என்ற பொத்தானைத் தொடுங்கள். முதல் பதிலுக்குத்தான் மதிப்பெண் கிடைக்கும். தவறினாலும் மீண்டும் முயன்று கற்றுக்கொள்ளலாம். பாதியில் வெளியேறினால் முதல் கேள்வியிலிருந்து தொடங்கலாம்.">
            <p>கேளுங்கள். ஒரு பதிலைத் தேர்ந்தெடுங்கள்.</p>
          </AudioPlayer>
          <div className="stack"><button className="primary" onClick={startQuiz}>தொடங்குங்கள்</button>
            <button onClick={() => navigate(route(course, 'module'))}>பாடங்களுக்குத் திரும்பு</button></div>
        </> : <Overview key={course.id} course={course} progress={progress} resume={() => resume(course)} reset={() => { save(course, emptyProgress); navigate('') }} />}
      <footer>முன்மாதிரி · பாட உள்ளடக்கம் இறுதி மதிப்பாய்வில்</footer>
    </main>
  </GuidanceContext.Provider>
}

for (const course of modules) {
  if (currentPath() === route(course, 'quiz')) history.replaceState(null, '', '#/' + route(course, 'assessment'))
}
createRoot(document.getElementById('root')!).render(<App />)
