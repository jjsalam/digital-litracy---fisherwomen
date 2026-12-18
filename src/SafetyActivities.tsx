import { useState } from 'react'
import { Icon } from './Icons'
import { ScenarioSequence } from './PracticeBuilders'
import type { PracticeProps } from './UpiActivities'

function SuspiciousCall({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    {step === 0 && <>
      <div className="example"><Icon name="phone" /><span>அழைப்பு: “கணக்கு முடங்கும். உங்கள் OTP சொல்லுங்கள். இந்த ஆப்பை நிறுவுங்கள்.”</span></div>
      <div className="stack">
        <button onClick={() => report('OTP பகிரவும் தெரியாதவர் சொன்ன ஆப்பை நிறுவவும் வேண்டாம். அழைப்பை முடிக்கலாம்.')}>அழைப்பாளர் சொல்வதை ஏற்றுக்கொள்</button>
        <button onClick={() => { setStep(1); report('அழைப்பை முடித்துவிட்டீர்கள். இப்போது வங்கியைத் தனியாகச் சரிபார்க்கலாம்.') }}>End call (அழைப்பை முடி)</button>
      </div>
    </>}
    {step === 1 && <div className="stack">
      <button onClick={() => report('அழைத்தவர் கொடுத்த எண்ணை நம்ப வேண்டாம். ஏற்கனவே உறுதியான வங்கி தொடர்பு வழியைப் பயன்படுத்துங்கள்.')}>அழைப்பாளர் சொன்ன எண்ணை நம்பு</button>
      <button onClick={() => { setStep(2); report('சரி! உறுதியான வங்கி தொடர்பு வழியைத் தனியாகப் பார்த்தீர்கள்.', true) }}>வங்கியின் உறுதியான தொடர்பு வழியைப் பார்</button>
    </div>}
    {step === 2 && <p className="example"><Icon name="shield" /> அழைப்பு முடிக்கப்பட்டது · தனியாகச் சரிபார்க்கும் வழி தேர்ந்தெடுக்கப்பட்டது</p>}
  </>
}

function PrizeMessage({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p className="example">செய்தி: “பரிசு வென்றுள்ளீர்கள்! இங்கே தொடுங்கள்!” · இணைப்பு இல்லாத உதாரணம்</p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('தெரியாத பரிசுச் செய்தியைத் திறக்க வேண்டாம். இது இணைப்பு இல்லாத பயிற்சி மட்டும்.')}>Open (திற)</button>
      <button onClick={() => report('சந்தேகச் செய்தியை மற்றவர்களுக்கும் அனுப்ப வேண்டாம்.')}>Forward (மற்றவருக்கு அனுப்பு)</button>
      <button onClick={() => { setStep(1); report('சந்தேகச் செய்தியைத் திறக்காமல் விட்டீர்கள்.') }}>Ignore (தவிர்)</button>
    </div>}
    {step === 1 && <button onClick={() => { setStep(2); report('செய்தி புகாரளிக்கப்பட்டதாகக் குறிக்கப்பட்டது. உண்மைப் புகார் அனுப்பப்படவில்லை.', true) }}>Report (புகாரளி) · பயிற்சி</button>}
    {step === 2 && <p className="example"><Icon name="shield" /> சந்தேகச் செய்தி தவிர்க்கப்பட்டது</p>}
  </>
}

function PinSafety({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p className="example">செய்தி: “பணம் பெற PIN சொல்லுங்கள். பணம் அனுப்ப ஒப்புதல் கொடுங்கள்.”</p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('பணம் பெற PIN பகிர வேண்டியதில்லை. பணம் அனுப்பும் கோரிக்கையை ஏற்க வேண்டாம்.')}>Approve (ஒப்புதல் அளி)</button>
      <button onClick={() => { setStep(1); report('சரி! இப்போது வரவைப் பதிவில் பாருங்கள்.') }}>Decline (நிராகரி)</button>
    </div>}
    {step === 1 && <button onClick={() => { setStep(2); report('பண வரவைப் பதிவில் பார்த்தீர்கள். ரகசிய தகவல் பகிரப்படவில்லை.', true) }}>Transaction History (பரிவர்த்தனை வரலாறு)</button>}
    {step === 2 && <div className="draft-preview"><strong>வரவுப் பதிவு</strong><p>Credit (வரவு) · Success (வெற்றி) · கற்பனை உதாரணம்</p></div>}
  </>
}

function ShareSafely(props: PracticeProps) {
  return <ScenarioSequence {...props} cases={[
    { prompt: 'அட்டை: பொருளின் படம் மற்றும் விலை', options: ['பொருள் விளம்பரத்தில் பகிரலாம்', 'ரகசியமாக மட்டும் வை'], correct: 0, feedback: 'பொருளின் படமும் விலையும் வாடிக்கையாளருக்கு உதவும்.' },
    { prompt: 'அட்டை: OTP · எண் காட்டப்படவில்லை', options: ['பொதுவாகப் பகிர்', 'ரகசியமாக வை'], correct: 1, feedback: 'OTP ரகசியம். மற்றவர்களுக்குப் பகிர வேண்டாம்.' },
    { prompt: 'அட்டை: தனிப்பட்ட அடையாள அட்டைப் படம் · படம் காட்டப்படவில்லை', options: ['தனிப்பட்ட தகவலாகப் பாதுகாத்திடு', 'பொருள் பதிவுடன் பகிர்'], correct: 0, feedback: 'அடையாள ஆவணங்களைப் பொதுவில் பகிர வேண்டாம். தேவையுள்ள உறுதியான வழியில் மட்டும் கவனமாகச் செயல்படுங்கள்.' },
  ]} />
}

function ScreenLock({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p className="eyebrow">Settings (அமைப்புகள்) </p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('திரைப் பூட்டை அமைக்க Screen Lock (திரைப் பூட்டு) என்பதைத் தேர்ந்தெடுங்கள்.')}>Brightness (திரை வெளிச்சம்)</button>
      <button onClick={() => { setStep(1); report('திரைப் பூட்டு அமைப்பு திறந்தது.') }}>Screen Lock (திரைப் பூட்டு)</button>
    </div>}
    {step === 1 && <div className="stack">
      <button onClick={() => report('பிறந்த ஆண்டு போன்றவற்றை எளிதில் ஊகிக்கலாம். வலுவான தேர்வைப் பாருங்கள்.')}>எளிதில் அறியக்கூடிய பிறந்த ஆண்டு</button>
      <button onClick={() => { setStep(2); report('வலுவான பூட்டின் தேர்ந்தெடுக்கப்பட்டது. உண்மையான ரகசிய எண் தேவையில்லை.') }}>எளிதில் ஊகிக்க முடியாத பூட்டு</button>
    </div>}
    {step === 2 && <button onClick={() => { setStep(3); report('திரை பூட்டப்பட்டது. உங்கள் போனின் அமைப்பு மாறவில்லை.', true) }}>Lock (பூட்டு) </button>}
    {step === 3 && <p className="example"><Icon name="shield" /> திரை பூட்டப்பட்டுள்ளது</p>}
  </>
}

function VerifyInformation({ report }: PracticeProps) {
  const [revealed, setRevealed] = useState<string[]>([])
  const [step, setStep] = useState(0)
  function reveal(label: string) {
    setRevealed([...new Set([...revealed, label])])
    report(label === 'Source' ? 'மூலம்: யார் என்று உறுதியாகத் தெரியாத செய்தி.' : 'தேதி: குறிப்பிடப்படவில்லை.')
  }
  return <>
    {step === 0 && <>
      <p className="example">கற்பனை வானிலைச் செய்தி · கடலுக்குச் செல்லும் முடிவுக்குப் பயன்படுத்தக் கூடாது</p>
      <div className="stack">
        <button onClick={() => reveal('Source')}>Source (மூலம்) பார்</button>
        <button onClick={() => reveal('Date')}>Date (தேதி) பார்</button>
        <button onClick={() => report('பலர் அனுப்பியிருந்தாலும் உண்மை என்று முடிவு செய்ய வேண்டாம். மூலத்தையும் தேதியையும் பாருங்கள்.')}>Forward (மற்றவருக்கு அனுப்பு)</button>
        <button disabled={revealed.length !== 2} onClick={() => { setStep(1); report('உறுதியான துறையின் தகவலுடன் ஒப்பிட வேண்டும். இப்போது ஆப் நிறுவும் உதாரணத்தைப் பார்ப்போம்.') }}>Verify (சரிபார்)</button>
      </div>
    </>}
    {step === 1 && <>
      <p>தேடும் ஆப்: கடல் தகவல் · கடற்கரை மென்பொருள்</p>
      <div className="stack">
        <button onClick={() => report('தெரியாத APK இணைப்பைத் தவிருங்கள். ஆப் கடையில் வெளியிட்டவர் பெயரையும் பாருங்கள்.')}>செய்தியில் தெரியாத APK இணைப்பு</button>
        <button onClick={() => { setStep(2); report('ஆப் கடையில் பெயரையும் வெளியிட்டவர் பெயரையும் ஒப்பிட்டீர்கள்.', true) }}>Play Store (ஆப் கடை): கடல் தகவல் · கடற்கரை மென்பொருள்</button>
      </div>
    </>}
    {step === 2 && <p className="example">தகவலின் மூலத்தைப் பார்த்து, நம்பகமான நிறுவல் வழியைத் தேர்ந்தெடுத்தீர்கள்.</p>}
  </>
}

function ReportFraud({ report }: PracticeProps) {
  const [actions, setActions] = useState<string[]>([])
  const [evidence, setEvidence] = useState(false)
  const [done, setDone] = useState(false)
  function choose(action: string) {
    setActions([...new Set([...actions, action])])
    report(action === 'help' ? '1930 நிதி இணைய மோசடி உதவி எண்ணை அறிந்துகொண்டீர்கள். இங்கே அழைப்பு செய்யப்படவில்லை.' : 'வங்கிக்கு விரைவாகத் தகவல் சொல்லும் செயலைத் தேர்ந்தெடுத்தீர்கள். இங்கே தொடர்பு அனுப்பப்படவில்லை.')
  }
  return <>
    <p className="example">சூழல்: இணைய மோசடியில் பணம் கழிந்துவிட்டது.</p>
    <div className="stack">
      <button aria-pressed={actions.includes('help')} onClick={() => choose('help')}>1930 · நிதி இணைய மோசடி உதவி</button>
      <button aria-pressed={actions.includes('bank')} onClick={() => choose('bank')}>வங்கிக்கு உடனே தகவல் சொல் </button>
    </div>
    {actions.length === 2 && !done && <>
      <div className="draft-preview">சான்றுகள்: செய்தி, பரிவர்த்தனைப் பதிவு, நாள், நேரம் · உண்மைத் தகவல்கள் இல்லை</div>
      <button aria-pressed={evidence} onClick={() => { setEvidence(true); report('சான்றுகளைப் பாதுகாக்கும் படி முடிந்தது.') }}>சான்றுகளைப் பாதுகாத்திடு</button>
      <p>இந்திய இணைய குற்றப் புகார் தளம்: cybercrime.gov.in</p>
      <button disabled={!evidence} onClick={() => { setDone(true); report('உதவி கேட்பது, சான்றுகளைப் பாதுகாப்பது, புகாரளிப்பது ஆகிய பயிற்சிகளை முடித்தீர்கள். உண்மைப் புகார் அனுப்பப்படவில்லை.', true) }}>Report (புகாரளி) ப் பட்டியலை முடி</button>
    </>}
    {done && <p className="example"><Icon name="check" /> உதவி கேட்கும் பயிற்சி முடிந்தது</p>}
  </>
}

export const safetyActivities = { S01: SuspiciousCall, S02: PrizeMessage, S03: PinSafety, S04: ShareSafely, S05: ScreenLock, S06: VerifyInformation, S07: ReportFraud }

