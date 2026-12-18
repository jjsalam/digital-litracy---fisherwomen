import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { AudioPlayer } from './AudioPlayer'
import { LearningImage } from './LearningImage'
import { GuidanceContext } from './Guidance'
import { upiActivities } from './UpiActivities'
import { businessActivities } from './BusinessActivities'
import { safetyActivities } from './SafetyActivities'
import { promotionActivities } from './PromotionActivities'
import type { PracticeProps } from './UpiActivities'

type ActivityProps = { report: (message: string, done?: boolean) => void }

function UsePhone({ report }: ActivityProps) {
  const [picked, setPicked] = useState<'photo' | 'search'>()
  return <>
    <LearningImage kind="seller" caption="போன் மூலம் வியாபாரத்தை ஒழுங்குபடுத்தலாம்" />
    <div className="tiles">
      <button aria-pressed={picked === 'photo'} onClick={() => { setPicked('photo'); report('படத்தைப் பார்த்தால், நீங்கள் விற்கும் பொருள் எப்படி இருக்கும் என்று தெரியும்.', true) }}><Icon name="camera" />பொருளைப் படம் எடுக்க</button>
      <button aria-pressed={picked === 'search'} onClick={() => { setPicked('search'); report('தேடினால், உங்களுக்குத் தேவையான தகவலைக் கண்டுபிடிக்கலாம்.', true) }}><Icon name="search" />தகவல் தேட</button>
    </div>
    {picked && <div className="example"><Icon name={picked === 'photo' ? 'image' : 'search'} />
      <span>{picked === 'photo' ? 'விற்கும் பொருள் → பொருளின் படம்' : 'உங்கள் கேள்வி → தேடல் முடிவு'}</span></div>}
  </>
}

const parts = ['Power (பவர் பொத்தான்)', 'Volume (ஒலி அளவு)', 'Front camera (முன்பக்க கேமரா)', 'Rear camera (பின்பக்க கேமரா)', 'Charging port (சார்ஜிங் போர்ட்)']
function PhoneParts({ report }: ActivityProps) {
  const [part, setPart] = useState(-1)
  function select(index: number) {
    setPart(index)
    report(index === 4 ? 'சரி! சார்ஜ் கம்பியை இணைக்கும் இடம் இதுதான்.' : parts[index] + '. சார்ஜ் கம்பியைச் செருகும் இடத்தைத் தேடுங்கள்.', index === 4)
  }
  return <>
    <svg className="phone-diagram" viewBox="0 0 240 145" aria-hidden="true">
      <rect x="32" y="5" width="73" height="120" rx="12" fill="#d9eeea" stroke="#123f3a" strokeWidth="3"/>
      <rect x="137" y="5" width="73" height="120" rx="12" fill="#f0e6d4" stroke="#123f3a" strokeWidth="3"/>
      <rect x="43" y="24" width="51" height="82" rx="5" fill="#fff"/>
      {[[105,55],[32,44],[68,15],[154,22],[68,123]].map(([x,y], i) => <g key={i}>
        <circle cx={x} cy={y} r="9" fill={i === part ? '#f7b553' : '#123f3a'} />
        <text x={x} y={y+4} textAnchor="middle" fill={i === part ? '#123f3a' : '#fff'} fontSize="11">{i+1}</text>
      </g>)}
    </svg>
    <div className="tiles">{parts.map((name, i) => <button key={name} aria-pressed={part === i} onClick={() => select(i)}><span className="number">{i+1}</span>{name}</button>)}</div>
  </>
}

function Gestures({ report }: ActivityProps) {
  const [opened, setOpened] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [demo, setDemo] = useState<'hold' | 'zoom'>()
  const list = useRef<HTMLDivElement>(null)
  function finishScroll() {
    if (!scrolled) {
      setScrolled(true)
      report('பட்டியலை நகர்த்தியதால் கீழே இருந்த பொருள் தெரிகிறது.', true)
    }
  }
  return <>
    <p className="eyebrow">படி {opened ? 2 : 1} / 2</p>
    {!opened ? <button className="picture-button" aria-label="படத்தைத் திற" onClick={() => {
      setOpened(true)
      report('ஒருமுறை தொட்டதும் படம் திறந்துவிட்டது.')
    }}><img className="option-image" src={import.meta.env.BASE_URL + "images/dried-fish.webp"} alt="கருவாடு" width="800" height="533" /> படத்தைத் திற</button> : <>
      <LearningImage kind="fish" />
      <div ref={list} className="scroll-demo" tabIndex={0} role="region" aria-label="பயிற்சிப் பட்டியல்"
        onScroll={event => {
          const target = event.currentTarget
          if (target.scrollTop + target.clientHeight >= target.scrollHeight - 3) finishScroll()
        }}>
        <p>படகு</p><p>மீன் வலை</p><p>கூடை</p><p>பனிப்பெட்டி</p><p><strong>கீழே உள்ள பொருள்: விளக்கு</strong></p>
      </div>
      <button onClick={() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; finishScroll() }}>பட்டியலில் கீழே செல்</button>
    </>}
    <details className="gesture-tips"><summary>மற்ற தொடு முறைகள்</summary>
      <div className="stack">
        <button aria-pressed={demo === 'hold'} onClick={() => setDemo('hold')}>அழுத்திப் பிடிக்கும் மாதிரி</button>
        <button aria-pressed={demo === 'zoom'} onClick={() => setDemo('zoom')}>பெரிதாக்கும் மாதிரி</button>
      </div>
      {demo === 'hold' && <div className="example"><Icon name="image" /><span>அழுத்திப் பிடித்தால், படத்துக்கான தேர்வுகள் தெரியும்.<br/><strong>தேர்வுகள்: Save (சேமி) · Share (பகிர்)</strong></span></div>}
      {demo === 'zoom' && <div className="example"><Icon name="image" size={24} /><span aria-hidden="true">→</span><Icon name="image" size={48} /><span>இரண்டு விரல்களை விலக்கினால் படம் பெரிதாகும்.</span></div>}
    </details>
  </>
}

function Settings({ report }: ActivityProps) {
  const [on, setOn] = useState(false)
  return <>
    <div className="tiles">
      <button role="switch" aria-checked={on} aria-label="Mobile data (மொபைல் டேட்டா)" onClick={() => {
        setOn(!on)
        report(on ? 'பயிற்சியில் மொபைல் டேட்டா அணைந்துள்ளது.' : 'பயிற்சியில் மொபைல் டேட்டாவை இயக்கிவிட்டீர்கள்.', !on)
      }}>Mobile data (மொபைல் டேட்டா) <strong>{on ? 'On (இயங்குகிறது)' : 'Off (அணைந்துள்ளது)'}</strong></button>
      {['Wi-Fi (வைஃபை)', 'Bluetooth (புளூடூத்)', 'Airplane mode (விமானப் பயன்முறை)'].map(label => <button key={label}
        onClick={() => report('இது வேறு அமைப்பு. Mobile data (மொபைல் டேட்டா) என்ற பெயரைப் பாருங்கள்.')}>{label}</button>)}
    </div>
    <details><summary>Settings (அமைப்புகள்)</summary><ul><li>Volume (ஒலி அளவு): சத்தத்தைக் கூட்ட அல்லது குறைக்க</li><li>Brightness (திரை வெளிச்சம்): வெளிச்சத்தைக் கூட்ட அல்லது குறைக்க</li><li>Battery (பேட்டரி): மீதமுள்ள சார்ஜைப் பார்க்க</li></ul></details>
  </>
}

function Browser({ report }: ActivityProps) {
  const [open, setOpen] = useState(false)
  return <>
    <div className="example"><Icon name="waves" /> கடலில் படகு உதவுவது போல, இணையப் பக்கத்தைத் திறக்க பிரவுசர் உதவும்.</div>
    <div className="tiles">
      <button onClick={() => { setOpen(true); report('சரி! Chrome (குரோம் உலாவி) இணையப் பக்கத்தைத் திறக்கும்.', true) }}><Icon name="search" />Chrome (குரோம் உலாவி)</button>
      <button onClick={() => report('படம் எடுக்க கேமரா உதவும். இணையப் பக்கத்துக்கு Chrome (குரோம் உலாவி) என்பதைத் தேர்ந்தெடுங்கள்.')}><Icon name="camera" />Camera (கேமரா)</button>
      <button onClick={() => report('இங்கே சேமித்த படங்களைப் பார்க்கலாம். இணையப் பக்கத்துக்கு Chrome (குரோம் உலாவி) என்பதைத் தேர்ந்தெடுங்கள்.')}><Icon name="image" />Photos (படங்கள்)</button>
    </div>
    {open && <div className="draft-preview"><LearningImage kind="pickle" /><strong>நெய்தல் மீன் பொருட்கள் · மீன் ஊறுகாய்</strong><p>இணையப் பக்கம் திறந்தது</p></div>}
  </>
}

function VoiceSearch({ report }: ActivityProps) {
  const [open, setOpen] = useState(false)
  return <>
    <div className="mock-search"><span>{open ? 'நாளைக்கு வானிலை எப்படி இருக்கும்?' : 'Search (தேடு)'}</span>
      <button onClick={() => { setOpen(true); report('Search by voice (பேசித் தேடு) குறியைக் கண்டுபிடித்துவிட்டீர்கள். ஒரு சிறிய கேள்வியாகச் சொல்லலாம்.', true) }}><Icon name="mic" />Search by voice (பேசித் தேடு)</button>
    </div>
    {open && <p>விரும்பினால் இந்தக் கேள்வியைச் சொல்லிப் பாருங்கள். பயிற்சித் திரை உங்கள் குரலைப் பதிவு செய்யாது.</p>}
  </>
}

function SearchChallenge({ report }: ActivityProps) {
  const [query, setQuery] = useState(false)
  const [revealed, setRevealed] = useState<string[]>([])
  return <>
    <p className="eyebrow">Search (தேடு) · படி {query ? 2 : 1} / 2</p>
    {!query ? <div className="stack">{['வானிலை', 'நெய்தல்குப்பம் இன்று கடல் வானிலை', 'மீன்'].map((label,i) => <button key={label} onClick={() => {
      if (i === 1) { setQuery(true); report('இடமும் தேடும் தகவலும் தெளிவாக இருக்கின்றன. இப்போது மூலத்தையும் தேதியையும் பாருங்கள்.') }
      else report('எந்த இடம், என்ன தகவல் என்று இரண்டையும் சேர்த்துத் தேடிப் பாருங்கள்.')
    }}>{label}</button>)}</div> : <div className="stack">
      <strong>கற்பனை உதாரணம்</strong>
      <p>கடலுக்குச் செல்லும் முடிவுக்கு இதைப் பயன்படுத்தக் கூடாது.</p>
      {Object.entries({ மூலம்: 'பயிற்சித் தகவல்', தேதி: '12/11/2026' }).map(([label, value]) => <button key={label}
        aria-expanded={revealed.includes(label)} onClick={() => {
          const next = [...new Set([...revealed, label])]
          setRevealed(next)
          report(next.length === 2 ? 'தகவலின் மூலத்தையும் தேதியையும் பார்த்துவிட்டீர்கள்.' : 'இன்னொரு விவரத்தையும் பாருங்கள்.', next.length === 2)
        }}>{revealed.includes(label) ? label + ': ' + value : label + ' பார்'}</button>)}
    </div>}
  </>
}

function InstallApp({ report }: ActivityProps) {
  const [step, setStep] = useState(0)
  return <>
    <p className="eyebrow">படி {Math.min(step + 1, 3)} / 3</p>
    <div className="example"><Icon name="phone" /><span><strong>கடலோசை கற்றல்</strong><br/>கடற்கரை மென்பொருள்</span></div>
    {step === 0 && <div className="stack">
      <button onClick={() => { setStep(1); report('ஆப் பெயரும் வெளியிட்டவர் பெயரும் பொருந்துகின்றன.') }}>Play Store (ஆப் கடை): கடலோசை கற்றல் · கடற்கரை மென்பொருள்</button>
      <button onClick={() => report('தெரியாத இணைப்பைத் தவிருங்கள். ஆப் பெயரையும் வெளியிட்டவர் பெயரையும் ஒப்பிடுங்கள்.')}>தெரியாத செய்தி: Download (பதிவிறக்கு)</button>
    </div>}
    {step === 1 && <button className="primary" onClick={() => { setStep(2); report('பயிற்சியில் ஆப் சேர்ந்துவிட்டது. இப்போது Open (திற) என்பதைத் தொடுங்கள்.') }}>Install (நிறுவு)</button>}
    {step === 2 && <button className="primary" onClick={() => { setStep(3); report('பயிற்சியை முடித்துவிட்டீர்கள். உங்கள் போனில் ஆப் எதுவும் சேர்க்கப்படவில்லை.', true) }}>Open (திற)</button>}
    {step === 3 && <div className="example"><Icon name="check" /> ஆப் திறந்தது</div>}
  </>
}

const situations = [
  ['தெரியாத எண்ணிலிருந்து பரிசுச் செய்தி வருகிறது.', 'திறக்காமல் விடு', 'இணைப்பைத் திற', 'தெரியாத பரிசுச் செய்தியின் இணைப்பைத் திறக்காமல் இருப்பது பாதுகாப்பானது.'],
  ['போனில் வீடியோக்கள் அதிகம். இடம் குறைந்துவிட்டது.', 'தேவையில்லாததை மட்டும் பார்', 'எல்லாவற்றையும் நீக்கு', 'தேவையான வீடியோக்களை வைத்துக்கொள்ளுங்கள். தேவையில்லாதவற்றை மட்டும் நீக்கினால் இடம் கிடைக்கும்.'],
  ['உங்கள் கைகள் ஈரமாக இருக்கின்றன.', 'முதலில் கைகளை உலர்த்து', 'உடனே போனை எடு', 'கைகளை உலர்த்திய பிறகு போனைப் பயன்படுத்துங்கள்.'],
]
function SafeHabits({ report }: ActivityProps) {
  const [step, setStep] = useState(0)
  const [result, setResult] = useState<'right' | 'wrong'>()
  const [scenario, right, wrong, reason] = situations[step]
  return <>
    <p className="eyebrow">சூழல் {step + 1} / 3</p><div className="example"><Icon name="shield" /><strong>{scenario}</strong></div>
    {!result && <div className="stack">
      {(step === 1 ? [wrong, right] : [right, wrong]).map(label => <button key={label} onClick={() => {
        const correct = label === right
        setResult(correct ? 'right' : 'wrong')
        report(reason, correct && step === situations.length - 1)
      }}>{label}</button>)}
    </div>}
    {result === 'wrong' && <button onClick={() => { setResult(undefined); report('மறுபடியும் தேர்ந்தெடுங்கள்.') }}>மீண்டும் முயலுங்கள்</button>}
    {result === 'right' && step < 2 && <button onClick={() => { setStep(step + 1); setResult(undefined); report('') }}>அடுத்த சூழல்</button>}
  </>
}

const activities = { L01: UsePhone, L02: PhoneParts, L03: Gestures, L04: Settings, L05: Browser, L06: VoiceSearch, L07: SearchChallenge, L08: InstallApp, L09: SafeHabits }
const additionalActivities: Record<string, (props: PracticeProps) => React.JSX.Element> = {
  ...upiActivities, ...businessActivities, ...safetyActivities, ...promotionActivities,
}

export function ActivityPanel({ id, onComplete }: { id: string; onComplete: () => void }) {
  const guided = useContext(GuidanceContext)
  const [run, setRun] = useState(0)
  const [feedback, setFeedback] = useState<{ message: string; previousFocus: Element | null; done?: boolean }>({ message: '', previousFocus: null })
  const panel = useRef<HTMLElement>(null)
  const feedbackRegion = useRef<HTMLDivElement>(null)
  const isUpi = id in upiActivities
  const isAdditional = id in additionalActivities
  const Activity = isAdditional ? additionalActivities[id] : activities[id as keyof typeof activities]

  useLayoutEffect(() => {
    if (!feedback.previousFocus || feedback.previousFocus.isConnected || document.activeElement !== document.body) return
    const target = feedback.message ? feedbackRegion.current : panel.current?.querySelector('button')
    target?.focus()
  }, [feedback])

  function announce(message: string, done = false) {
    const active = document.activeElement
    setFeedback({ message, previousFocus: panel.current?.contains(active) ? active : null, done })
  }

  return <section ref={panel} className="practice" aria-label="பயிற்சி">
    <span className="tag">{isUpi ? 'பயிற்சி மட்டும் · உண்மைப் பணம் செலுத்தப்படாது' : 'பயிற்சி மட்டும்'}</span>
    <Activity key={run} report={(message, done) => { announce(message, done); if (done) onComplete() }} />
    <div ref={feedbackRegion} tabIndex={-1} className={feedback.message ? 'feedback' : ''} role="status">
      {feedback.message && <AudioPlayer key={run + '-' + feedback.message} transcript={feedback.message + (feedback.done ? ' இப்போது கீழே உள்ள அடுத்தது என்ற அம்புப் பொத்தானைத் தொடலாம்.' : '')} label="பயிற்சி விளக்கம்" showUnavailable={false} autoPlay={guided}>
        <p>{feedback.message}</p>
      </AudioPlayer>}
    </div>
    {(isAdditional || ['L03','L04','L07','L08','L09'].includes(id)) && <button className="quiet" onClick={() => { setRun(run + 1); announce('பயிற்சி மீண்டும் தொடங்கியது.') }}>பயிற்சியை மீண்டும் தொடங்கு</button>}
  </section>
}
