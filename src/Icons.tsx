const paths = {
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3 17h2',
  wallet: 'M3 7h17a1 1 0 0 1 1 1v11H3V7Zm0 0V5l14-2v4m4 5h-5v3h5',
  chat: 'M21 11a8 8 0 0 1-8 8H9l-5 3 1-6a8 8 0 1 1 16-5ZM8 11h8m-8 4h5',
  shield: 'M12 2 3 6v5c0 6 4 9 9 11 5-2 9-5 9-11V6l-9-4Zm-4 10 3 3 5-6',
  video: 'M3 5h18v14H3V5Zm7 3 6 4-6 4V8Z',
  camera: 'M3 7h5l2-3h4l2 3h5v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 4 6 6',
  mic: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V5Zm-3 6a6 6 0 0 0 12 0m-6 6v5m-3 0h6',
  speaker: 'M3 9h4l5-4v14l-5-4H3V9Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  pause: 'M8 5v14m8-14v14',
  play: 'm8 5 11 7-11 7V5Z',
  qr: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m3-4h12m-7-6 3 3m-3 6 3 3',
  image: 'M3 4h18v16H3V4Zm0 13 6-6 4 4 3-3 5 5M15 8h.01',
  check: 'm4 12 5 5L20 6',
  home: 'm3 10 9-7 9 7v10h-6v-6H9v6H3V10Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  waves: 'M2 7c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 13c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 19c3 0 3-3 6-3s3 3 6 3 3-3 6-3',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

