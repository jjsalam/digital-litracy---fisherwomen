import { useState } from 'react'
import { Icon } from './Icons'
import { LearningImage } from './LearningImage'

export type PracticeProps = { report: (message: string, done?: boolean) => void }

const shop = 'அலை வலைக் கடை'
const other = 'நெய்தல் மீன் கடை'
const scan = 'Scan QR (QR குறியைப் படி)'
const cancel = 'Cancel (ரத்து செய்)'
const back = 'Back (திரும்பு)'
const continueLabel = 'Continue (தொடர்)'
const history = 'Transaction History (பரிவர்த்தனைப் பதிவு)'

function Direction({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  const [answered, setAnswered] = useState(false)
  const selling = step === 1
  function choose(receive: boolean) {
    if (receive !== selling) {
      report('பணத்தைக் கொடுப்பவர் யார் என்று முதலில் பாருங்கள்.')
      return
    }
    setAnswered(true)
    report(selling ? 'மீன் விற்கும்போது வாடிக்கையாளரின் பணம் உங்களுக்கு வரும்.' : 'வலை வாங்கும்போது உங்கள் பணம் கடைக்காரருக்குப் போகும்.', selling)
  }
  return <>
    <p className="eyebrow">சூழல் {step + 1} / 2</p>
    <p className="example"><strong>{selling ? 'நீங்கள் மீன் விற்கிறீர்கள்.' : 'நீங்கள் வலை வாங்குகிறீர்கள்.'}</strong></p>
    {selling && <LearningImage kind="seller" />}
    {answered ? <>
      <p className="example">{selling ? 'வாடிக்கையாளர் → நீங்கள்' : 'நீங்கள் → கடைக்காரர்'}</p>
      {!selling && <button onClick={() => { setStep(1); setAnswered(false); report('') }}>அடுத்த சூழல்</button>}
    </> : <div className="stack">
      <button onClick={() => choose(false)}>Send (அனுப்பு)</button>
      <button onClick={() => choose(true)}>Receive (பெறு)</button>
    </div>}
  </>
}

function AppOptions({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p>ஆப் உதாரணங்கள்: <span lang="en">BHIM, Google Pay, PhonePe, Paytm</span></p>
    <p className="example"><strong>நெய்தல் Pay · கடற்கரை மென்பொருள்</strong></p>
    {step === 0 && <div className="stack">
      <button onClick={() => { setStep(1); report('சரி! நிறுவும் பொத்தானைக் கண்டுபிடித்தீர்கள். இது திரை.') }}>Install (நிறுவு)</button>
      <button onClick={() => report('தெரியாத இணைப்பைத் தவிருங்கள். ஆப் கடையில் பெயரையும் வெளியிட்டவர் பெயரையும் பாருங்கள்.')}>தெரியாத செய்தி: Download (பதிவிறக்கு)</button>
    </div>}
    {step === 1 && <button onClick={() => { setStep(2); report('ஆப் திறந்தது. உங்கள் போனில் எதுவும் நிறுவப்படவில்லை.', true) }}>Open (திற)</button>}
    {step === 2 && <p className="example">உண்மையான ஆப்பின் ஆரம்ப அமைப்புகள் அந்த ஆப்பில் தனியாக இருக்கும்.</p>}
  </>
}

function ScanPractice({ report }: PracticeProps) {
  const [step, setStep] = useState<'start' | 'choose' | 'check' | 'done'>('start')
  const [matched, setMatched] = useState(false)
  return <>
    <p><strong>எதிர்பார்க்கும் பெயர்:</strong> {shop}</p>
    {step === 'start' && <button onClick={() => { setStep('choose'); report('பயிற்சி QR படத்தைத் தேர்ந்தெடுங்கள்.') }}>{scan}</button>}
    {step === 'choose' && <div className="tiles">
      <button onClick={() => { setStep('check'); report('திரையில் காட்டும் பெயரை ஒப்பிட்டுப் பாருங்கள்.') }}>
        <Icon name="qr" size={40} />பயிற்சி QR படம்
      </button>
      <button onClick={() => report('இது சாதாரண படம். சதுர வடிவ பயிற்சி QR படத்தைத் தேர்ந்தெடுங்கள்.')}>
        <Icon name="image" size={40} />சாதாரண படம்
      </button>
    </div>}
    {step === 'check' && <>
      <p className="example"><strong>திரையில் காட்டும் பெயர்:</strong> {matched ? shop : other}</p>
      <div className="stack">
        <button onClick={() => {
          setStep('choose')
          setMatched(true)
          report(matched ? 'பயிற்சி QR படத்தை மீண்டும் தேர்ந்தெடுங்கள்.' : 'பெயர் பொருந்தவில்லை. பணம் செலுத்தாமல் நிறுத்தினீர்கள்.')
        }}>{cancel}</button>
        <button onClick={() => {
          if (!matched) { report('பெயர் பொருந்தவில்லை. பணம் செலுத்தாமல் நிறுத்துங்கள்.'); return }
          setStep('done')
          report('பெயர் பொருந்துகிறது. அடுத்து தொகையையும் பார்க்க வேண்டும்.', true)
        }}>{continueLabel}</button>
      </div>
    </>}
    {step === 'done' && <p className="example"><Icon name="check" /> {shop}</p>}
  </>
}

function Payment({ report }: PracticeProps) {
  const [method, setMethod] = useState('')
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState(0)
  const [step, setStep] = useState<'method' | 'recipient' | 'amount' | 'review' | 'done'>('method')
  const valid = recipient === shop && amount === 120
  return <>
    <p><strong>பணி:</strong> {shop} · ₹120</p>
    {step === 'method' && <div className="stack">
      {[scan, 'Pay Contacts (தொடர்பில் உள்ளவருக்குச் செலுத்து)'].map(label => <button key={label} onClick={() => {
        setMethod(label); setStep('recipient'); report('பணம் பெறுபவரைத் தேர்ந்தெடுங்கள்.')
      }}>{label}</button>)}
    </div>}
    {step === 'recipient' && <div className="stack">
      {[shop, other].map(name => <button key={name} onClick={() => {
        setRecipient(name); setStep('amount'); report('கடைக்காரர் சொன்ன தொகையைத் தேர்ந்தெடுங்கள்.')
      }}>{method === scan && <Icon name="qr" size={20} />} {name}</button>)}
      <button onClick={() => { setStep('method'); report('') }}>{back}</button>
    </div>}
    {step === 'amount' && <div className="stack">
      <div className="tiles">{[120, 210].map(value => <button key={value} aria-pressed={amount === value} onClick={() => setAmount(value)}>₹{value}</button>)}</div>
      <button disabled={!amount} onClick={() => {
        setStep('review')
        report(recipient !== shop ? 'பெயர் பொருந்தவில்லை. திரும்பிச் சென்று சரியான பெயரைத் தேர்ந்தெடுங்கள்.'
          : amount !== 120 ? 'தொகை பொருந்தவில்லை. திரும்பிச் சென்று சரியான தொகையைத் தேர்ந்தெடுங்கள்.'
          : 'பெயரும் தொகையும் பொருந்துகின்றன. பயிற்சியை உறுதிசெய்யலாம்.')
      }}>Review (சரிபார்)</button>
      <button onClick={() => { setStep('recipient'); report('') }}>{back}</button>
    </div>}
    {step === 'review' && <>
      <p className="example"><strong>{recipient} · ₹{amount}</strong></p>
      <div className="stack">
        <button onClick={() => { setStep(recipient === shop ? 'amount' : 'recipient'); report('') }}>{back}</button>
        {valid && <button onClick={() => {
          setStep('done'); report('சரி! பயிற்சிப் பணம் மட்டும் பதிவானது. உண்மைப் பணம் செல்லவில்லை.', true)
        }}>Confirm Practice Payment (பயிற்சிப் பணத்தை உறுதிசெய்)</button>}
      </div>
    </>}
    {step === 'done' && <p className="example"><Icon name="check" /> Success (வெற்றி) · {shop} · ₹120</p>}
  </>
}

function Suspicious({ report }: PracticeProps) {
  const [declined, setDeclined] = useState(false)
  return <>
    <p className="example">செய்தி: “மீனுக்கான பணத்தைப் பெற இந்தக் கோரிக்கையை ஏற்றுக்கொள்ளுங்கள்.”</p>
    <p><strong>Payment request (பணம் கேட்கும் கோரிக்கை)</strong></p>
    {declined ? <p className="example"><Icon name="shield" /> கோரிக்கை நிராகரிக்கப்பட்டது</p> : <div className="stack">
      <button onClick={() => report('ஒப்புதல் கொடுத்தால் பணம் உங்களிடமிருந்து போகலாம். இந்தக் கோரிக்கையை நிராகரியுங்கள்.')}>Approve (ஒப்புதல் அளி)</button>
      <button onClick={() => {
        setDeclined(true); report('சரி! இந்தக் கோரிக்கை உங்களிடமிருந்து பணம் கேட்கிறது. பதிவைப் பார்த்து வரவை உறுதிசெய்யுங்கள்.', true)
      }}>Decline (நிராகரி)</button>
    </div>}
  </>
}

const cases = [
  { name: shop, amount: 120, date: '05/08', status: 'Success (வெற்றி)', right: 'பொருந்தும் ரசீதை ஏற்றுக்கொள்', wrong: 'அனுப்பிய படத்தை மட்டும் நம்பு', feedback: 'சரியான பதிவைப் பார்த்தீர்கள். பெயர், தொகை, நாள், நிலை பொருந்துகின்றன.' },
  { name: 'கடற்கரை பனிக்கடை', amount: 80, date: '06/08', status: 'Pending (நிலுவையில்)', right: 'பதிவின் நிலையை மீண்டும் பார்', wrong: 'பணம் சென்றுவிட்டது என்று முடிவு செய்', feedback: 'நிலுவையில் இருந்தால் முடிவு இன்னும் தெரியவில்லை. உடனே மீண்டும் அனுப்ப வேண்டாம்.' },
  { name: other, amount: 150, date: '07/08', status: 'Failed (தோல்வி)', right: 'பணம் கழிந்ததா என்று சரிபார்', wrong: 'பதிவைப் பார்க்காமல் விடு', feedback: 'தோல்வி என்று இருந்தால் பணம் கழிந்ததா என்று சரிபாருங்கள். சந்தேகம் இருந்தால் ஆப்பில் உள்ள உதவியைப் பயன்படுத்துங்கள்.' },
]
function History({ report }: PracticeProps) {
  const [step, setStep] = useState<'menu' | 'records' | 'action' | 'next'>('menu')
  const [balance, setBalance] = useState(false)
  const [index, setIndex] = useState(0)
  const sample = cases[index]
  return <>
    {step === 'menu' ? <div className="stack">
      <button onClick={() => { setStep('records'); report('பெயர், தொகை, நாள் பொருந்தும் பதிவைத் தேர்ந்தெடுங்கள்.') }}>{history}</button>
      <button onClick={() => { setBalance(true); report('இருப்புத் தொகை ஒரு குறிப்பிட்ட பரிவர்த்தனைக்குச் சான்றல்ல.') }}>Check Balance (இருப்புத் தொகையைப் பார்)</button>
      {balance && <p className="example">இருப்புத் தொகை: ₹450</p>}
    </div> : <>
      <p className="eyebrow">பதிவு {index + 1} / 3</p>
      <p><strong>தேடும் பதிவு:</strong> {sample.name} · ₹{sample.amount} · {sample.date}</p>
      {step === 'records' && <div className="stack">{cases.map((entry, i) =>
        <button key={entry.name} onClick={() => {
          if (i !== index) { report('இந்தப் பதிவு பொருந்தவில்லை. பெயர், தொகை, நாள் மூன்றையும் பாருங்கள்.'); return }
          setStep('action')
          report('சரியான பதிவு. இப்போது அதன் நிலையைப் பாருங்கள்.')
        }}>{entry.name} · ₹{entry.amount} · {entry.date}</button>)}</div>}
      {step !== 'records' && <p className="example"><strong>{sample.status}</strong></p>}
      {step === 'action' && <div className="stack">
        {(index === 1 ? [sample.wrong, sample.right] : [sample.right, sample.wrong]).map(action => <button key={action} onClick={() => {
          if (action !== sample.right) { report(sample.feedback + ' மீண்டும் முயலுங்கள்.'); return }
          setStep('next')
          report(sample.feedback, index === cases.length - 1)
        }}>{action}</button>)}
      </div>}
      {step === 'next' && index < cases.length - 1 && <button onClick={() => {
        setIndex(index + 1); setStep('records'); report('')
      }}>அடுத்த பதிவு</button>}
    </>}
  </>
}

function Benefit({ report }: PracticeProps) {
  const [selected, setSelected] = useState(false)
  return <>
    <div className="stack">
      <button aria-pressed={selected} onClick={() => {
        setSelected(true); report('சரி! இந்த வங்கிப் பதிவில் வரவு தெரிகிறது.', true)
      }}>வங்கிப் பதிவு: Credit (வரவு)</button>
      <button onClick={() => report('செய்தி மட்டும் வரவுக்குச் சான்றல்ல. வங்கிப் பதிவைப் பாருங்கள். கட்டணம் கேட்கும் செய்தியை ஏற்க வேண்டாம்.')}>செய்தி: நலத்தொகை பெற கட்டணம் செலுத்துங்கள்</button>
    </div>
  </>
}

export const upiActivities: Record<string, (props: PracticeProps) => React.JSX.Element> = {
  U01: Direction, U02: AppOptions, U03: ScanPractice, U04: Payment,
  U05: Suspicious, U06: History, U07: Benefit,
}

