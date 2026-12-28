const cc0 = { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }
// CC BY photos must keep a visible credit wherever they are published.
const ccBy = { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' }
const ccBy3 = { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' }

export type Photo = {
  src: string
  alt: string
  use: string
  creator: string
  source: string
  license: { name: string; url: string }
}

export const photos = {
  socket: {
    src: '/photos/socket.jpg',
    alt: 'Electrician in a hard hat fitting a wall socket',
    use: 'Homepage header, repairs',
    creator: 'Michal Jarmoluk',
    source: 'https://stocksnap.io/photo/electrician-electricity-QJ55PI34SY',
    license: cc0,
  },
  fuseBoard: {
    src: '/photos/fuse-board.jpg',
    alt: 'Electrician working on the breakers in an open fuse board',
    use: 'Fuse board upgrades',
    creator: 'Michal Jarmoluk',
    source: 'https://stocksnap.io/photo/electrician-electricity-5OFPE51CY7',
    license: cc0,
  },
  wiring: {
    src: '/photos/wiring.webp',
    alt: 'Neat rows of wires connected to terminal blocks',
    use: 'Rewiring, commercial work',
    creator: 'Rawpixel',
    source: 'https://www.rawpixel.com/image/5904900/photo-image-public-domain-line-free',
    license: cc0,
  },
  kitchenLighting: {
    src: '/photos/kitchen-lighting.jpg',
    alt: 'Kitchen worktop lit by warm strip lights under the cabinets',
    use: 'Lighting',
    creator: 'Shixart1985',
    source: 'https://commons.wikimedia.org/w/index.php?curid=196345538',
    license: ccBy,
  },
  livingSpace: {
    src: '/photos/living-space.jpg',
    alt: 'Open kitchen and dining room with pendant lights',
    use: 'Home electrics, recent work',
    creator: 'Shixart1985',
    source: 'https://commons.wikimedia.org/w/index.php?curid=186239762',
    license: ccBy,
  },
  evCharger: {
    src: '/photos/ev-charger.jpg',
    alt: 'Wall-mounted electric car charger with a coiled yellow cable',
    use: 'EV chargers',
    creator: 'Ivan Radic',
    source: 'https://commons.wikimedia.org/w/index.php?curid=122910916',
    license: ccBy,
  },
  outdoorLight: {
    src: '/photos/outdoor-light.webp',
    alt: 'Lit lantern on an outside brick wall',
    use: 'Outdoor lighting',
    creator: 'IceBlade710',
    source: 'https://commons.wikimedia.org/w/index.php?curid=10503525',
    license: ccBy3,
  },
  restaurant: {
    src: '/photos/restaurant.jpg',
    alt: 'Restaurant dining room with rows of ceiling spotlights',
    use: 'Business work',
    creator: 'Nilo Velez',
    source: 'https://wordpress.org/photos/photo/46677d64d9/',
    license: cc0,
  },
  globeLights: {
    src: '/photos/globe-lights.jpg',
    alt: 'Two glass globe lights hanging from a dark ceiling',
    use: 'Business work, lighting',
    creator: 'Leeroy',
    source: 'https://stocksnap.io/photo/lights-bulb-NV8X8WSZJC',
    license: cc0,
  },
  lightSwitch: {
    src: '/photos/light-switch.jpg',
    alt: 'Hand pressing a light switch on a white wall',
    use: 'Questions',
    creator: 'Shixart1985',
    source: 'https://commons.wikimedia.org/w/index.php?curid=198466012',
    license: ccBy,
  },
} satisfies Record<string, Photo>
