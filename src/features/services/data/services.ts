import type { Job } from '../../quote/data/jobs'
import { photos, type Photo } from '../../shared/data/photos'

export type Service = {
  title: string
  description: string
  job: Job
  photo: Photo
  /** Grid width, and how the photo is framed. */
  span: string
  crop?: string
}

export const services: Service[] = [
  { title: 'Lighting', description: 'Kitchens, living rooms and workspaces.', job: 'Lighting', photo: photos.livingSpace, span: 'lg:col-span-7' },
  { title: 'Fuse boards', description: 'Swap an old board for a safer one.', job: 'Fuse board', photo: photos.fuseBoard, span: 'lg:col-span-5' },
  { title: 'Rewiring', description: 'Full or partial rewires for older homes.', job: 'Rewiring', photo: photos.wiring, span: 'lg:col-span-4' },
  { title: 'EV chargers', description: 'Home charging points, fitted and tested.', job: 'EV charger', photo: photos.evCharger, span: 'lg:col-span-4', crop: 'origin-right scale-140' },
  { title: 'Outdoor lighting', description: 'Porches, paths and gardens.', job: 'Outdoor lighting', photo: photos.outdoorLight, span: 'sm:col-span-2 lg:col-span-4' },
]
