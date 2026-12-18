import { useState } from 'react'
import { LearningImage, type ImageKind } from './LearningImage'
import type { PracticeProps } from './UpiActivities'

export type Scenario = {
  prompt: string
  options: string[]
  correct: number
  feedback: string
  result?: string
}

export function ScenarioSequence({ cases, report }: PracticeProps & { cases: Scenario[] }) {
  const [index, setIndex] = useState(0)
  const [accepted, setAccepted] = useState(false)
  const item = cases[index]
  return <>
    <p className="eyebrow">படி {index + 1} / {cases.length}</p>
    <p className="example"><strong>{item.prompt}</strong></p>
    {accepted ? <>
      <p className="example">{item.result ?? item.options[item.correct]}</p>
      {index < cases.length - 1 && <button onClick={() => {
        setIndex(index + 1); setAccepted(false); report('')
      }}>அடுத்த படி</button>}
    </> : <div className="stack">{item.options.map((label, i) =>
      <button key={label} onClick={() => {
        const correct = i === item.correct
        if (correct) setAccepted(true)
        report(item.feedback + (correct ? '' : ' மீண்டும் முயலுங்கள்.'), correct && index === cases.length - 1)
      }}>{label}</button>)}</div>}
  </>
}

export type DraftField = { name: string; value: string }

export function DraftBuilder({ fields, title, report, savedLabel = 'வரைவு சேமிக்கப்பட்டது.' }: PracticeProps & {
  fields: DraftField[]; title: string; savedLabel?: string
}) {
  const [added, setAdded] = useState<string[]>([])
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(field => [field.name, field.value.trim()])))
  const [photo, setPhoto] = useState<ImageKind>('fish')
  const [quantity, setQuantity] = useState(1)
  const [saved, setSaved] = useState(false)
  const priceField = fields.find(field => field.name.startsWith('Price '))
  const priceText = priceField ? values[priceField.name] : ''
  const price = Number(priceText)
  const priceAdded = Boolean(priceField && added.includes(priceField.name))
  const priceValid = !priceAdded || (Number.isFinite(price) && price > 0 && price <= 100000)
  const complete = added.length === fields.length && fields.every(field => values[field.name].trim()) && priceValid
  const unit = photo === 'pickle' ? '250 கிராம் பாட்டில்' : 'கிலோ'
  const nextField = fields.find(field => !added.includes(field.name))

  function update(name: string, value: string) {
    setValues({ ...values, [name]: value })
  }

  function choosePhoto(kind: ImageKind) {
    setPhoto(kind)
    const product = kind === 'pickle' ? 'மீன் ஊறுகாய்' : 'கருவாடு'
    setValues(Object.fromEntries(fields.map(field => [
      field.name,
      field.name.startsWith('Name ') ? product
        : field.name.startsWith('Price ') ? kind === 'pickle' ? '180' : '350'
        : field.name.startsWith('Description ') ? product + (kind === 'pickle' ? ' · 250 கிராம் பாட்டில்' : ' · 1 கிலோ பொதி')
        : values[field.name],
    ])))
  }

  return <>
    <h2>{title}</h2>
    {saved ? <div className="draft-preview" aria-label="வரைவு">
      {fields.map(field => {
        const isAdded = added.includes(field.name)
        return <div key={field.name}>
          <strong>{field.name}</strong>
          {isAdded && field.name.startsWith('Photo ') ? <LearningImage kind={photo} className="product-thumbnail" />
            : <p>{isAdded ? field.name.startsWith('Price ') ? '₹' + (price || 0) + ' / ' + unit : values[field.name] : 'இன்னும் சேர்க்கப்படவில்லை'}</p>}
        </div>
      })}
    </div> : <>
      {added.some(name => name.startsWith('Photo ')) && <LearningImage kind={photo} className="product-thumbnail" />}
      {added.length > 0 && <div className="draft-summary">{fields.filter(field => added.includes(field.name) && !field.name.startsWith('Photo ')).map(field =>
        <p key={field.name}><strong>{field.name.match(/\((.+)\)/)?.[1]}:</strong> {values[field.name]}{field.name.startsWith('Price ') && ' ரூபாய் / ' + unit}</p>)}</div>}
    </>}
    {!saved ? <>
      {nextField && <button className="primary full" onClick={() => {
        const nextAdded = [...added, nextField.name]
        setAdded(nextAdded)
        if (nextField.name.startsWith('Price ')) update(nextField.name, photo === 'pickle' ? '180' : '350')
        const following = fields.find(field => !nextAdded.includes(field.name))
        report(following ? 'விவரம் சேர்க்கப்பட்டது. இப்போது ' + following.name.match(/\((.+)\)/)?.[1] + ' சேர்க்கும் பொத்தானைத் தொடுங்கள்.' : 'விவரங்கள் சேர்க்கப்பட்டன. சரியாக இருந்தால் சேமி என்ற பொத்தானைத் தொடுங்கள்.')
      }}>{nextField.name} சேர்</button>}
      {added.some(name => name.startsWith('Photo ')) && <div className="tiles photo-choices">
        <button aria-pressed={photo === 'fish'} onClick={() => choosePhoto('fish')}>கருவாடு படம்</button>
        <button aria-pressed={photo === 'pickle'} onClick={() => choosePhoto('pickle')}>மீன் ஊறுகாய் படம்</button>
      </div>}
      {added.some(name => !name.startsWith('Photo ') && !name.startsWith('Contact ')) && <details className="draft-edit"><summary>விவரத்தை மாற்றிப் பார்</summary>
      <div className="draft-fields">{fields.filter(field => added.includes(field.name)).map(field => {
        if (field.name.startsWith('Photo ')) return null
        if (field.name.startsWith('Contact ')) return <p key={field.name}>Contact (தொடர்பு வழி): நெய்தல் மீன் பொருட்கள் உரையாடல்</p>
        const isPrice = field.name.startsWith('Price ')
        return <label key={field.name}>{field.name}
          <input type={isPrice ? 'number' : 'text'} inputMode={isPrice ? 'decimal' : 'text'}
            min={isPrice ? 1 : undefined} max={isPrice ? 100000 : undefined} step={isPrice ? '0.01' : undefined} maxLength={isPrice ? undefined : 120}
            value={values[field.name]} onChange={event => update(field.name, event.currentTarget.value)}
            autoComplete="off" spellCheck={!isPrice} />
        </label>
      })}</div></details>}
      {priceAdded && <>
        <label>Quantity (அளவு)
          <select className="quantity-select" value={quantity} onChange={event => setQuantity(Number(event.currentTarget.value))}>
            {[1, 2, 3].map(value => <option key={value} value={value}>{value} {photo === 'pickle' ? 'பாட்டில்' : 'கிலோ'}</option>)}
          </select>
        </label>
        {!priceValid && <p role="status">விலையை 1 முதல் 1,00,000 வரை உள்ள எண்ணாக எழுதுங்கள்.</p>}
      </>}
      <button className="primary full" disabled={!complete} onClick={() => {
        setSaved(true); report(savedLabel, true)
      }}>Save (சேமி)</button>
    </> : <p className="example">{savedLabel}</p>}
    {priceAdded && <p className="order-total">அளவு: {quantity} {photo === 'pickle' ? 'பாட்டில்' : 'கிலோ'} · மொத்தம்: ₹{(priceValid ? price * quantity : 0).toLocaleString('en-IN')}</p>}
  </>
}
