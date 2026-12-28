import type { Job } from '../../quote/data/jobs'

export type Service = {
  title: string
  description: string
  job: Job
  /** A strip of renders of one 3D object, seen from ANGLES directions. Made by design/services/services.py. */
  model: string
  /** Width and height of one picture in the strip. */
  size: [number, number]
  /** How the object arrives in its card. */
  entrance: 'drop' | 'swing' | 'roll' | 'rise' | 'hang'
  /** Card colours and grid width. */
  card: string
  /** The object sits beside the text on large screens, instead of above it. */
  wide?: boolean
}

export const ANGLES = 11

export const services: Service[] = [
  { title: 'Lighting', description: 'Kitchens, living rooms and workspaces.', job: 'Lighting', model: '/services/lighting.webp', size: [367, 313], entrance: 'drop', card: 'bg-brand text-white', wide: true },
  { title: 'Fuse boards', description: 'Swap an old board for a safer one.', job: 'Fuse board', model: '/services/fuse-board.webp', size: [337, 263], entrance: 'swing', card: 'bg-accent text-ink' },
  { title: 'Rewiring', description: 'Full or partial rewires for older homes.', job: 'Rewiring', model: '/services/rewiring.webp', size: [376, 325], entrance: 'roll', card: 'bg-glow text-ink' },
  { title: 'EV chargers', description: 'Home charging points, fitted and tested.', job: 'EV charger', model: '/services/ev-charger.webp', size: [257, 384], entrance: 'rise', card: 'bg-line text-ink' },
  { title: 'Outdoor lighting', description: 'Porches, paths and gardens.', job: 'Outdoor lighting', model: '/services/outdoor.webp', size: [230, 371], entrance: 'hang', card: 'bg-ink text-white' },
]
