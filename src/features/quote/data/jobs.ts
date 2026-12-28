export const jobs = [
  'Fault or power cut',
  'Lighting',
  'Fuse board',
  'Rewiring',
  'EV charger',
  'Outdoor lighting',
] as const

export type Job = (typeof jobs)[number]
