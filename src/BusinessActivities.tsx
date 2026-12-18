import { useState } from 'react'
import { LearningImage } from './LearningImage'
import { DraftBuilder, ScenarioSequence } from './PracticeBuilders'
import type { PracticeProps } from './UpiActivities'

function BusinessIntro({ report }: PracticeProps) {
  const [selected, setSelected] = useState(false)
  return <>
    <p className="example">வாடிக்கையாளர் கேள்வி: “என்ன பொருள் உள்ளது? விலை என்ன?”</p>
    <div className="stack">
      {['Chat (உரையாடல்)', 'Catalogue (பொருள் பட்டியல்)', 'Calls (அழைப்புகள்)'].map((label, i) =>
        <button key={label} onClick={() => {
          if (i !== 1) { report('பொருளின் படம், பெயர், விலை ஒன்றாக இருக்கும் Catalogue (பொருள் பட்டியல்) என்பதைப் பாருங்கள்.'); return }
          setSelected(true); report('சரி! பொருளின் விவரத்தை ஒரே அட்டையில் காட்டலாம்.', true)
        }}>{label}</button>)}
    </div>
    {selected && <div className="draft-preview"><LearningImage kind="fish" className="product-thumbnail" /><strong>கருவாடு</strong><p>₹350 / கிலோ</p></div>}
  </>
}

function BusinessInstall({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p>தேடும் ஆப்: <strong>நெய்தல் வியாபாரம் · கடற்கரை மென்பொருள்</strong></p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('ஆப் பெயர் மட்டும் போதாது. வெளியிட்டவர் பெயரையும் ஒப்பிடுங்கள்.')}>நெய்தல் வியாபாரம் · வேறொரு பதிப்பகம்</button>
      <button onClick={() => { setStep(1); report('பெயரும் வெளியிட்டவர் பெயரும் பொருந்துகின்றன.') }}>நெய்தல் வியாபாரம் · கடற்கரை மென்பொருள்</button>
    </div>}
    {step === 1 && <button onClick={() => { setStep(2); report('பயிற்சியில் நிறுவும் படி முடிந்தது.') }}>Install (நிறுவு)</button>}
    {step === 2 && <button onClick={() => { setStep(3); report('ஆப் திறந்தது. உண்மையான ஆப் நிறுவப்படவில்லை.', true) }}>Open (திற)</button>}
    {step === 3 && <p className="example">வியாபாரத் திரை திறந்தது</p>}
  </>
}

function Profile(props: PracticeProps) {
  return <DraftBuilder {...props} title="Business Profile (வியாபார விவரம்)" fields={[
    { name: 'Business name (வியாபாரப் பெயர்)', value: 'நெய்தல் மீன் பொருட்கள்' },
    { name: 'Description (விவரம்)', value: 'கருவாடு மற்றும் மீன் ஊறுகாய் · நெய்தல் வியாபாரம்' },
    { name: 'Hours (வேலை நேரம்)', value: 'காலை 9 முதல் மாலை 5 வரை ' },
  ]} />
}

function Catalogue(props: PracticeProps) {
  return <DraftBuilder {...props} title="Catalogue (பொருள் பட்டியல்)" fields={[
    { name: 'Photo (படம்)', value: 'தெளிவான கருவாட்டுப் படம்' },
    { name: 'Name (பெயர்)', value: 'கருவாடு' },
    { name: 'Price (விலை)', value: '₹350 / கிலோ ' },
    { name: 'Description (விவரம்)', value: 'கருவாடு · 1 கிலோ பொதி ' },
  ]} savedLabel="பொருள் பட்டியலில் சேமிக்கப்பட்டது." />
}

function ShareCatalogue({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  return <>
    <p>வாடிக்கையாளர் செல்வி பொருளின் விவரம் கேட்டுள்ளார்.</p>
    {step === 0 && <div className="stack">
      <button onClick={() => report('இந்தக் கேள்வியை செல்விதான் கேட்டுள்ளார். சரியான உரையாடலைத் தேர்ந்தெடுங்கள்.')}>Chat (உரையாடல்): குமார்</button>
      <button onClick={() => { setStep(1); report('சரியான வாடிக்கையாளர் உரையாடல் திறந்தது.') }}>Chat (உரையாடல்): செல்வி</button>
    </div>}
    {step === 1 && <button onClick={() => { setStep(2); report('பொருளின் விலையையும் அளவையும் பாருங்கள்.') }}>Catalogue (பொருள் பட்டியல்)</button>}
    {step === 2 && <button className="product-option" onClick={() => { setStep(3); report('அனுப்பும் முன் அட்டையைப் பாருங்கள்.') }}>
      <img className="option-image" src={import.meta.env.BASE_URL + "images/dried-fish.webp"} alt="" width="800" height="533" />கருவாடு · ₹350 / கிலோ
    </button>}
    {step >= 3 && <div className="draft-preview"><LearningImage kind="fish" className="product-thumbnail" /><strong>செல்விக்கான செய்தி</strong><p>கருவாடு · ₹350 / கிலோ · 1 கிலோ பொதி</p></div>}
    {step === 3 && <button onClick={() => { setStep(4); report('உரையாடலில் பொருள் அட்டை அனுப்பப்பட்டது.', true) }}>Send (அனுப்பு)</button>}
    {step === 4 && <p className="example">செல்வி: “விவரத்தைப் பார்த்துவிட்டேன். நன்றி.”</p>}
  </>
}

function QuickReply({ report }: PracticeProps) {
  const [step, setStep] = useState(0)
  const message = 'வணக்கம். கருவாடு ₹350 / கிலோ. 1 கிலோ பொதி உள்ளது. நன்றி.'
  return <>
    <p className="eyebrow">Quick Replies (விரைவுப் பதில்கள்)</p>
    <div className="draft-preview"><p>{message}</p><strong>Shortcut (குறுக்குச் சொல்): /price</strong></div>
    {step === 0 && <button onClick={() => { setStep(1); report('விலைப் பதில் சேமிக்கப்பட்டது. வாடிக்கையாளர் விலை கேட்டுள்ளார்.') }}>Save (சேமி)</button>}
    {step === 1 && <button onClick={() => { setStep(2); report('சேமித்த பதில் கிடைத்தது. உரையாடலில் சேர்த்துப் பாருங்கள்.') }}>/price</button>}
    {step === 2 && <button onClick={() => { setStep(3); report('பதில் சேர்க்கப்பட்டது. விலை சரியா என்று பார்த்த பிறகு அனுப்புங்கள்.') }}>Insert reply (பதிலைச் சேர்)</button>}
    {step >= 3 && <div className="example"><span><strong>உரையாடல்</strong><br/>{message}</span></div>}
    {step === 3 && <button onClick={() => { setStep(4); report('பதிலைச் சரிபார்த்து அனுப்பிவிட்டீர்கள்.', true) }}>Send (அனுப்பு)</button>}
    {step === 4 && <p>பதில் அனுப்பப்பட்டது</p>}
  </>
}

function Labels(props: PracticeProps) {
  return <ScenarioSequence {...props} cases={[
    { prompt: 'செல்வி புதிதாக 1 கிலோ கேட்டுள்ளார்.', options: ['Paid (பணம் கிடைத்தது)', 'New Order (புதிய ஆர்டர்)', 'Delivered (வழங்கப்பட்டது)'], correct: 1, feedback: 'இது புதிய ஆர்டர். இன்னும் பணமோ பொருளோ வழங்கப்படவில்லை.', result: 'ஆர்டரின் குறிச்சொல்: New Order (புதிய ஆர்டர்)' },
    { prompt: 'பதிவில் செல்வியின் சரியான தொகை வரவாக உறுதிசெய்யப்பட்டுள்ளது.', options: ['Paid (பணம் கிடைத்தது)', 'Delivered (வழங்கப்பட்டது)'], correct: 0, feedback: 'வரவைச் சரிபார்த்த பிறகே Paid (பணம் கிடைத்தது) என்று குறிக்கலாம்.', result: 'ஆர்டரின் குறிச்சொல்: Paid (பணம் கிடைத்தது)' },
    { prompt: 'பொருள் செல்வியிடம் வழங்கப்பட்டுவிட்டது.', options: ['New Order (புதிய ஆர்டர்)', 'Delivered (வழங்கப்பட்டது)'], correct: 1, feedback: 'பொருள் வழங்கப்பட்டதும் அதன் நிலையைப் புதுப்பிக்கலாம்.', result: 'ஆர்டரின் குறிச்சொல்: Delivered (வழங்கப்பட்டது)' },
  ]} />
}

export const businessActivities = { B01: BusinessIntro, B02: BusinessInstall, B03: Profile, B04: Catalogue, B05: ShareCatalogue, B06: QuickReply, B07: Labels }

