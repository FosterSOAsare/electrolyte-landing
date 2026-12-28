import type { RoomId } from './rooms'

/** Where each room is in the picture, for clicking. Written by design/house/house.py as rooms.json, in a 1000 by 660 frame. */
export const roomShapes: Record<RoomId, string> = {
  loft: '147.1,218.9 690.4,228.8 409.9,54.7',
  bedroom: '151.8,373.5 412.5,382.5 411.3,234.8 147.4,229.7',
  bathroom: '412.5,382.5 687.7,391.9 690.2,240.2 411.3,234.8',
  living: '156.4,524.1 355.9,534 354.1,391.2 152.1,384',
  hall: '355.9,534 472.1,539.8 471.8,395.4 354.1,391.2',
  kitchen: '472.1,539.8 685,550.5 687.5,403 471.8,395.4',
  outside: '693.9,556.3 952.3,589.3 944.8,400.6 696.7,392.2',
}
