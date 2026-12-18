import { useState } from 'react'
import { LearningImage } from './LearningImage'
import { DraftBuilder, ScenarioSequence } from './PracticeBuilders'
import type { PracticeProps } from './UpiActivities'

function ProductStory({ report }: PracticeProps) {
  const [selected, setSelected] = useState(false)
  return <>
    <p className="example">பொருள்: கருவாடு · நெய்தல் வியாபாரம்</p>
    <div className="stack">
      <button onClick={() => report('ஆதாரமில்லாத உடல்நல வாக்குறுதி சொல்ல வேண்டாம். பொருளின் உண்மையான விவரத்தைப் பாருங்கள்.')}>எல்லா நோயும் குணமாகும்</button>
      <button onClick={() => { setSelected(true); report('சரி! பொருளின் விவரத்தை உண்மையாகச் சொல்கிறீர்கள்.', true) }}>கருவாடு எப்படிப் பொதியாகிறது என்று காட்டலாம்</button>
      <button onClick={() => report('விற்பனை உறுதியாக அதிகரிக்கும் என்று வாக்குறுதி சொல்ல வேண்டாம்.')}>விற்பனை கண்டிப்பாக இரட்டிப்பாகும்</button>
    </div>
    {selected && <div className="draft-preview"><LearningImage kind="fish" /><p>கதை: கருவாடு, அதன் பொதி, விலை ஆகியவற்றைக் காட்டும் சிறிய பதிவு.</p></div>}
  </>
}

function FacebookDraft(props: PracticeProps) {
  return <DraftBuilder {...props} title="Facebook Post (பதிவு) " fields={[
    { name: 'Photo (படம்)', value: 'பொருள் படம்' },
    { name: 'Name (பெயர்)', value: 'கருவாடு' },
    { name: 'Price (விலை)', value: '₹350 / கிலோ ' },
    { name: 'Location (வியாபார இடம்)', value: 'கடற்கரைச் சந்தை' },
    { name: 'Contact (தொடர்பு வழி)', value: 'கடை உரையாடல் · உண்மை எண் இல்லை' },
  ]} savedLabel="பதிவு வரைவாகச் சேமிக்கப்பட்டது. இணையத்தில் வெளியிடப்படவில்லை." />
}

function PhotoSetup({ report }: PracticeProps) {
  const [bright, setBright] = useState(false)
  const [clean, setClean] = useState(false)
  const [focused, setFocused] = useState(false)
  const [saved, setSaved] = useState(false)
  return <>
    <div className={'photo-stage' + (clean ? '' : ' busy')} style={{ filter: 'brightness(' + (bright ? 1 : .45) + ') blur(' + (focused ? 0 : 1.5) + 'px)' }}>
      <LearningImage kind="fish" />
    </div>
    <p className="muted">படம் · {bright ? 'நல்ல வெளிச்சம்' : 'இருண்ட வெளிச்சம்'} · {clean ? 'சுத்தமான பின்னணி' : 'குழப்பமான பின்னணி'}</p>
    <div className="stack">
      <button aria-pressed={bright} onClick={() => { setBright(!bright); setFocused(false); setSaved(false); report(bright ? 'வெளிச்சம் குறைந்தது. பொருள் தெளிவாகத் தெரிய நல்ல வெளிச்சம் உதவும்.' : 'படத்தின் வெளிச்சம் அதிகரித்தது.') }}>Light (வெளிச்சம்) மாற்று</button>
      <button aria-pressed={clean} onClick={() => { setClean(!clean); setFocused(false); setSaved(false); report(clean ? 'பின்னணி குழப்பமாக உள்ளது.' : 'சுத்தமான பின்னணியில் பொருள் தெளிவாகத் தெரிகிறது.') }}>Background (பின்னணி) மாற்று</button>
      <button aria-pressed={focused} onClick={() => { setFocused(true); report('பொருளில் கவனம் வைத்தீர்கள்.') }}>Focus (கவனம் வை)</button>
      <button disabled={!bright || !clean || !focused || saved} onClick={() => { setSaved(true); report('நல்ல வெளிச்சம், சுத்தமான பின்னணி, கவனம் ஆகியவற்றுடன் படம் சேமிக்கப்பட்டது.', true) }}>Save (சேமி)</button>
    </div>
  </>
}

function TrimVideo({ report }: PracticeProps) {
  const [startRemoved, setStartRemoved] = useState(false)
  const [endRemoved, setEndRemoved] = useState(false)
  const [preview, setPreview] = useState(false)
  const [saved, setSaved] = useState(false)
  return <>
    <p>வீடியோவின் காட்சி வரிசை</p>
    <ol className="scene-list">
      {!startRemoved && <li>தேவையற்ற குலுங்கும் தொடக்கம்</li>}
      <li><LearningImage kind="fish" className="product-thumbnail" />பொருளின் தெளிவான காட்சி</li><li>பொதியும் அளவும்</li>
      {!endRemoved && <li>தேவையற்ற நீண்ட முடிவு</li>}
    </ol>
    <div className="stack">
      <button disabled={startRemoved} onClick={() => { setStartRemoved(true); report('தேவையற்ற தொடக்கம் நீக்கப்பட்டது.') }}>Trim start (தொடக்கத்தை வெட்டு)</button>
      <button disabled={endRemoved} onClick={() => { setEndRemoved(true); report('தேவையற்ற முடிவு நீக்கப்பட்டது.') }}>Trim end (முடிவை வெட்டு)</button>
      <button disabled={!startRemoved || !endRemoved} onClick={() => { setPreview(true); report('தேவையான இரண்டு காட்சிகள் மட்டும் உள்ளன. இப்போது சேமிக்கலாம்.') }}>Preview (காட்சி வரிசையைப் பார்)</button>
      {preview && <><div className="draft-preview">பொருளின் தெளிவான காட்சி → பொதியும் அளவும்</div>
        <button disabled={saved} onClick={() => { setSaved(true); report('திருத்திய காட்சி வரிசை சேமிக்கப்பட்டது.', true) }}>Save (சேமி)</button></>}
    </div>
  </>
}

function ShortsDraft({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  const [visibility, setVisibility] = useState('')
  return <>
    <p className="eyebrow">YouTube Short </p>
    {step === 0 && <button onClick={() => { setStep(1); report('பொருள் வீடியோ தேர்ந்தெடுக்கப்பட்டது. தலைப்பைத் தேர்ந்தெடுங்கள்.') }}>Select video (வீடியோ தேர்ந்தெடு) </button>}
    {step === 1 && <div className="stack">
      <button onClick={() => report('தலைப்பில் என்ன பொருள் என்று தெளிவாக இருக்கட்டும்.')}>Title (தலைப்பு): இதைப் பாருங்கள்!!!</button>
      <button onClick={() => { setStep(2); report('பொருள் தெரியும் தலைப்பு தேர்ந்தெடுக்கப்பட்டது. யார் பார்க்கலாம் என்பதைப் பாருங்கள்.') }}>Title (தலைப்பு): கருவாடு பொதி செய்வது</button>
    </div>}
    {step === 2 && <>
      <p><strong>Visibility (யார் பார்க்கலாம்)</strong></p>
      <div className="stack">
        <button aria-pressed={visibility === 'public'} onClick={() => { setVisibility('public'); report('பயிற்சிக்கு Private (தனிப்பட்டது) தேர்வைப் பயன்படுத்துங்கள்.') }}>Public (அனைவரும்)</button>
        <button aria-pressed={visibility === 'private'} onClick={() => { setVisibility('private'); report('பயிற்சிக்கு தனிப்பட்ட தேர்வை வைத்தீர்கள்.') }}>Private (தனிப்பட்டது)</button>
        <button disabled={visibility !== 'private'} onClick={() => { setStep(3); report('தலைப்பு மற்றும் தனிப்பட்ட தேர்வை மீண்டும் பாருங்கள்.') }}>Review (சரிபார்)</button>
      </div>
    </>}
    {step >= 3 && <div className="draft-preview"><LearningImage kind="fish" className="product-thumbnail" /><strong>Upload (பதிவேற்று)</strong><p>கருவாடு பொதி செய்வது<br/>Private (தனிப்பட்டது)</p></div>}
    {step === 3 && <button onClick={() => { setStep(4); report('வரைவு சேமிக்கப்பட்டது. எதுவும் YouTube-க்கு அனுப்பப்படவில்லை.', true) }}>Save Draft (வரைவைச் சேமி)</button>}
  </>
}

function CustomerReply({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  const reply = 'வணக்கம். கருவாடு ₹350 / கிலோ. நாளை கடற்கரைச் சந்தையில் வழங்கலாம். எவ்வளவு வேண்டும்? நன்றி.'
  return <>
    <p className="example">வாடிக்கையாளர்: “ஒரு கிலோ என்ன விலை? எப்போது கிடைக்கும்?”</p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('மரியாதையாக விலையும் வழங்கும் விவரமும் சொல்லுங்கள்.')}>மீண்டும் மீண்டும் கேட்காதீர்கள்</button>
      <button onClick={() => { setStep(1); report('பதில் தெளிவாகவும் மரியாதையாகவும் உள்ளது. அனுப்பும் முன் பாருங்கள்.') }}>{reply}</button>
      <button onClick={() => report('விலையும் எப்போது வழங்கலாம் என்பதும் தெளிவாக இருக்கட்டும்.')}>எப்போதாவது கிடைக்கும்</button>
    </div>}
    {step >= 1 && <div className="draft-preview">{reply}</div>}
    {step === 1 && <button onClick={() => { setStep(2); report('வாடிக்கையாளருக்குப் பதில் அனுப்பப்பட்டது.', true) }}>Send (அனுப்பு)</button>}
    {step === 2 && <p className="example">பதில் அனுப்பப்பட்டது</p>}
  </>
}

function Campaign({ report }: PracticeProps) {
  const [reviewed, setReviewed] = useState(false)
  const [saved, setSaved] = useState(false)
  return <>
    <ScenarioSequence report={(message, done) => {
      report(message)
      if (done) setReviewed(true)
    }} cases={[
      { prompt: 'விளம்பரத்துக்கான படம் எது?', options: ['தெளிவான பொருள் படம்', 'இருண்ட குழப்பமான படம்'], correct: 0, feedback: 'தெளிவான படம் பொருளைப் புரிந்துகொள்ள உதவும்.' },
      { prompt: 'பதிவில் எந்த விவரம்?', options: ['விலை இல்லாத நீண்ட செய்தி', 'பொருள் பெயர், அளவுடன் விலை, வியாபார இடம், தொடர்பு வழி'], correct: 1, feedback: 'வாடிக்கையாளருக்குத் தேவையான விவரங்களைச் சேருங்கள்.' },
      { prompt: 'வீடியோவுக்கான தலைப்பு?', options: ['வாவ்!!!', 'கருவாடு பொதி செய்வது'], correct: 1, feedback: 'தலைப்பில் பொருளும் காட்சியும் தெளிவாக இருக்கட்டும்.' },
      { prompt: 'வாடிக்கையாளருக்கான பதில்?', options: ['மரியாதையான விலை மற்றும் வழங்கும் விவரம்', 'தெரியாது. பிறகு கேள்.'], correct: 0, feedback: 'மரியாதையுடன் தெளிவான பதிலைத் தேர்ந்தெடுத்தீர்கள்.' },
    ]} />
    {reviewed && <div className="draft-preview"><strong>திட்டம்</strong><p>தெளிவான படம் · விலையுள்ள பதிவு · பொருள் தெரியும் தலைப்பு · மரியாதையான பதில்</p>
      <button disabled={saved} onClick={() => { setSaved(true); report('விளம்பரப் பயிற்சித் திட்டம் சேமிக்கப்பட்டது. உண்மைப் பதிவு வெளியிடப்படவில்லை.', true) }}>Save plan (திட்டத்தைச் சேமி)</button></div>}
  </>
}

export const promotionActivities = { P01: ProductStory, P02: FacebookDraft, P03: PhotoSetup, P04: TrimVideo, P05: ShortsDraft, P06: CustomerReply, P07: Campaign }

