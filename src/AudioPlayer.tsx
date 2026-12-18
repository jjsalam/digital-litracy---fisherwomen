import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icons'

type Playback = 'idle' | 'playing' | 'paused' | 'ended' | 'error' | 'blocked'
let currentPlayback: { owner: symbol; stop: () => void } | undefined

function localTamilVoice(engine: SpeechSynthesis) {
  const voices = engine.getVoices().filter(voice => voice.localService && /^ta(?:[-_]|$)/i.test(voice.lang))
  return voices.find(voice => /^ta[-_]in$/i.test(voice.lang)) ?? voices[0]
}

export function AudioPlayer({ source, transcript, children, label = 'பாட உரை', showUnavailable = true, autoPlay = false, buttonText }: {
  source?: string; transcript: string; children?: ReactNode; label?: string; showUnavailable?: boolean; autoPlay?: boolean; buttonText?: string
}) {
  const owner = useRef(Symbol('narration'))
  const engine = typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : undefined
  const player = useRef<HTMLAudioElement>(null)
  const active = useRef<SpeechSynthesisUtterance | null>(null)
  const cursor = useRef(0)
  const autoAttempted = useRef(false)
  const startTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [voice, setVoice] = useState<SpeechSynthesisVoice>()
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState<Playback>('idle')
  // Read the Tamil meanings of annotated interface labels in the spoken script.
  const spoken = transcript.replace(/[A-Za-z]+(?:[ -][A-Za-z]+)* \(([\u0B80-\u0BFF][^()]*)\)/g, '$1')
  const segments = spoken.match(/[^.!?]+[.!?]*[’”]?/g)?.map(segment => segment.trim()).filter(Boolean) ?? [spoken]
  const available = source ? ready : Boolean(voice)

  useEffect(() => {
    if (!engine || source) return
    const refresh = () => setVoice(localTamilVoice(engine))
    refresh()
    engine.addEventListener('voiceschanged', refresh)
    return () => engine.removeEventListener('voiceschanged', refresh)
  }, [engine, source])

  useEffect(() => {
    const audio = player.current
    const token = owner.current
    function silence() {
      clearTimeout(startTimer.current)
      audio?.pause()
      if (active.current) {
        active.current = null
        engine?.cancel()
      }
    }
    function onPageHide() {
      silence()
      if (audio) audio.currentTime = 0
      cursor.current = 0
      setStatus('idle')
    }
    window.addEventListener('pagehide', onPageHide)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      silence()
      if (currentPlayback?.owner === token) currentPlayback = undefined
    }
  }, [engine])

  function cancelSpeech() {
    clearTimeout(startTimer.current)
    if (!active.current) return
    active.current = null
    engine?.cancel()
  }

  function speakSegment(selected: SpeechSynthesisVoice, automatic = false) {
    if (!engine) return
    const utterance = new SpeechSynthesisUtterance(segments[cursor.current])
    utterance.lang = selected.lang
    utterance.voice = selected
    utterance.rate = 1
    active.current = utterance
    utterance.onstart = () => {
      if (active.current === utterance) clearTimeout(startTimer.current)
    }
    utterance.onend = () => {
      if (active.current !== utterance) return
      active.current = null
      cursor.current++
      if (cursor.current < segments.length) speakSegment(selected)
      else setStatus('ended')
    }
    utterance.onerror = event => {
      if (active.current !== utterance) return
      clearTimeout(startTimer.current)
      active.current = null
      setStatus(event.error === 'not-allowed' ? 'blocked' : 'error')
    }
    if (automatic) startTimer.current = setTimeout(() => {
      if (active.current !== utterance) return
      cancelSpeech()
      setStatus('blocked')
    }, 4000)
    try {
      engine.speak(utterance)
    } catch {
      active.current = null
      setStatus('error')
    }
  }

  async function play(automatic = false) {
    if (currentPlayback?.owner !== owner.current) currentPlayback?.stop()
    currentPlayback = { owner: owner.current, stop: () => {
      cancelSpeech()
      player.current?.pause()
      cursor.current = 0
      setStatus('idle')
    } }
    const audio = player.current
    if (audio) {
      if (!ready) return
      if (status === 'ended') audio.currentTime = 0
      try { await audio.play() } catch (error) {
        setStatus(error instanceof DOMException && error.name === 'NotAllowedError' ? 'blocked' : 'error')
      }
      return
    }
    if (!engine) return
    const selected = localTamilVoice(engine)
    setVoice(selected)
    if (!selected) return
    cancelSpeech()
    if (status !== 'paused') cursor.current = 0
    setStatus('playing')
    speakSegment(selected, automatic)
  }

  function pause() {
    if (player.current) player.current.pause()
    else {
      // Some Android engines cancel on pause. Keep the sentence cursor ourselves.
      cancelSpeech()
      setStatus('paused')
    }
  }

  const playRef = useRef(play)
  playRef.current = play
  useEffect(() => {
    if (autoPlay && available && !autoAttempted.current) {
      autoAttempted.current = true
      void playRef.current(true)
    }
    if (!autoPlay && autoAttempted.current) {
      autoAttempted.current = false
      cancelSpeech()
      player.current?.pause()
      setStatus('idle')
    }
  }, [autoPlay, available])

  const controls = label === 'பாட உரை'
    ? ['பாட ஒலியைக் கேள்', 'பாட ஒலியை இடைநிறுத்து', 'பாட ஒலியைத் தொடர்ந்து கேள்']
    : [label + ' கேள்', label + ' இடைநிறுத்து', label + ' தொடர்ந்து கேள்']
  const controlLabel = controls[status === 'playing' ? 1 : status === 'paused' ? 2 : 0]

  return <section className="audio" aria-label={label}>
    {source && <audio ref={player} src={source} preload="auto"
      onCanPlay={() => setReady(true)}
      onPlaying={() => setStatus('playing')}
      onPause={() => setStatus(current => current === 'playing' ? 'paused' : current)}
      onEnded={() => setStatus('ended')}
      onError={() => { setReady(false); setStatus('error') }} />}
    {status === 'blocked' ? <p className="audio-notice" role={showUnavailable ? 'status' : undefined}>ஒலியைக் கேட்க speaker பொத்தானைத் தொடுங்கள்.</p>
      : status === 'error' ? <p className="audio-notice" role={showUnavailable ? 'status' : undefined}>ஒலியை இயக்க முடியவில்லை. கீழே பாட உரையைப் படிக்கலாம்.</p>
      : !available && showUnavailable && <p className="audio-notice" role="status">{source ? 'ஒலி தயாராகிறது…' : 'இந்த உலாவியில் சாதனத் தமிழ் குரல் கிடைக்கவில்லை. கீழே பாட உரையைப் படிக்கலாம்.'}</p>}
    <div className="narration">
      <div className="narration-text">{children ?? <p>{transcript}</p>}</div>
      {available && <button className={'audio-toggle' + (buttonText ? ' audio-labeled' : '')} type="button" aria-label={controlLabel}
        onClick={() => { if (status === 'playing') pause(); else void play() }}>
        <Icon name={status === 'playing' ? 'pause' : status === 'paused' ? 'play' : 'speaker'} />
        {buttonText && <span>{status === 'playing' ? 'இடைநிறுத்து' : status === 'paused' ? 'தொடர்ந்து கேள்' : buttonText}</span>}
      </button>}
    </div>
  </section>
}
