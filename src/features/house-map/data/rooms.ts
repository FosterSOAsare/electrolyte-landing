export type RoomId = 'loft' | 'bedroom' | 'bathroom' | 'living' | 'hall' | 'kitchen' | 'outside'

export const rooms: { id: RoomId; name: string; title: string; work: string[] }[] = [
  { id: 'loft', name: 'Loft', title: 'Make the loft usable', work: ['Lights and a switch by the hatch', 'Sockets for a home office', 'Wiring for loft conversions'] },
  { id: 'bedroom', name: 'Bedroom', title: 'Switches within reach', work: ['Bedside sockets and reading lights', 'Dimmer switches', 'Extra sockets, so no more extension leads'] },
  { id: 'bathroom', name: 'Bathroom', title: 'Safe around water', work: ['Lights made for damp rooms', 'Extractor fans', 'Shaver points and heated mirrors'] },
  { id: 'living', name: 'Living room', title: 'Light for every evening', work: ['Pendants, wall lights and lamps', 'More sockets behind the TV', 'Lights you can control by zone'] },
  { id: 'hall', name: 'Hall', title: 'Where it all begins', work: ['Fuse board upgrades', 'Lights switched from both floors', 'Mains-powered smoke alarms'] },
  { id: 'kitchen', name: 'Kitchen', title: 'The hardest-working room', work: ['Lights under the cabinets', 'Circuits for ovens and hobs', 'Sockets where you prepare food'] },
  { id: 'outside', name: 'Outside', title: 'Beyond the front door', work: ['EV chargers', 'Porch, path and garden lights', 'Weatherproof sockets'] },
]
