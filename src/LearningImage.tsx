import { useState } from 'react'

const images = {
  fish: { file: 'dried-fish.webp', alt: 'தட்டில் ஒழுங்காக வைக்கப்பட்ட கருவாடு' },
  pickle: { file: 'fish-pickle.webp', alt: 'சுத்தமான கண்ணாடிப் பாட்டில்களில் மீன் ஊறுகாய்' },
  seller: { file: 'coastal-seller.webp', alt: 'மீன் கடையில் போனைப் பயன்படுத்தும் வியாபாரப் பெண்' },
}

export type ImageKind = keyof typeof images

export function LearningImage({ kind, className = '', caption }: { kind: ImageKind; className?: string; caption?: string }) {
  const [failed, setFailed] = useState(false)
  const image = images[kind]
  return <figure className={'learning-image ' + className}>
    {failed ? <p>{image.alt} · படத்தைத் திறக்க முடியவில்லை.</p> : <img src={import.meta.env.BASE_URL + 'images/' + image.file} alt={image.alt}
      width="800" height="533" loading="lazy" decoding="async" onError={() => setFailed(true)} />}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}

