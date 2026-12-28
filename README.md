# Electrolyte

A website for a fictional electrician, built as a portfolio project. The lamp in the header assembles itself as you scroll, the house has working light switches, and four 3D models show the warning signs of bad wiring.

**[See it live](https://electrolyte-landing.vercel.app/)**

![The Electrolyte homepage on desktop and phone, with a coral lamp lighting a kitchen](docs/images/home.jpg)

## What's on the page

### A lamp you build by scrolling

The parts of a pendant lamp float in the dark. Scrolling brings them together, and then the lamp lights the kitchen. It is real-time 3D, made with React Three Fiber.

![The lamp parts join together and the kitchen lights up](docs/images/lamp.gif)

### A house with working lights

Every room has its own switch, and you can also click the rooms in the picture. Each light is a separate Blender render layered over the dark house, so any combination works.

![Rooms in a cutaway house switching on and off](docs/images/house.gif)

### Four warning signs

A carousel that turns with the scroll. Each model shows its fault when it reaches the front: a flickering bulb, a scorched socket, overheating leads and a buzzing switch.

![The carousel turning from a flickering bulb to a scorched socket](docs/images/carousel.gif)

### Open for business

The sign flips to Open, then the lights come on across the room.

![A dark restaurant lighting up from left to right](docs/images/business.gif)

### Services

Each service has a 3D object with its own entrance. The objects turn with the scroll, or follow the mouse on a desktop.

![Service cards with 3D lights, a fuse board, a cable reel, a car charger and a lantern](docs/images/services.jpg)

### Fault finder

Press the switch that matches the problem to see what is safe to try and when to call.

![A fuse board with four switches next to advice for the selected one](docs/images/fault-finder.jpg)

### How it works, reviews and quotes

The three steps stack like cards, the reviews are dealt out from a pile, and the lantern beside the quote form gets brighter with each field you fill in.

| How it works | Reviews | Quote form |
| --- | --- | --- |
| ![Stacked cards showing a signed quote](docs/images/how-it-works.jpg) | ![Customer reviews in a grid](docs/images/reviews.jpg) | ![The quote form beside a glowing lantern](docs/images/quote.jpg) |

People who ask their device for reduced motion get a calmer version of the page.

## Run it

You need Node.js 22.22 or newer.

```sh
git clone https://github.com/FosterSOAsare/electrolyte-landing.git
cd electrolyte-landing
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Checks the types and builds into `dist` |
| `npm run preview` | Serves the finished build |
| `npm run lint` | Runs the linter |

The style guide, with the colours, type, buttons and form fields, is at `/style-guide`.

## Built with

- React, TypeScript and Vite
- Tailwind CSS
- Motion for the animations
- Three.js and React Three Fiber for the lamp
- Blender for the house and the other 3D models
- React Router and Lucide icons

## Where things are

```text
src/features/<feature>/ui    Components, grouped by feature
src/features/shared          Buttons, fields and data used across features
src/index.css                Colours, type and other design tokens
public                       Photos and rendered images
design                       Blender scripts for the rendered images, and the share card
docs/images                  Pictures for this README
```

Business details, reviews and the phone number are in `src/features/shared/data/business.ts`.

To change a 3D model, edit its script in `design` and render it again. The command is at the top of each script.

## Before using it for a real business

- **Connect the quote form.** It isn't connected to a form service, so it shows an error and asks visitors to call. Add the request in `src/features/quote/api/sendQuoteRequest.ts`.
- **Replace the invented details.** The business, licence number, figures and reviews are made up.

## Deploy

`vercel.json` has the settings for Vercel. Import the repository there and deploy. It needs no environment variables.

## Photo credits

The site and the pictures above use these photos, cropped:

- Kitchen lighting, living space and light switch by Shixart1985 ([1](https://commons.wikimedia.org/w/index.php?curid=196345538), [2](https://commons.wikimedia.org/w/index.php?curid=186239762), [3](https://commons.wikimedia.org/w/index.php?curid=198466012)), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [Car charger](https://commons.wikimedia.org/w/index.php?curid=122910916) by Ivan Radic, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- [Lantern](https://commons.wikimedia.org/w/index.php?curid=10503525) by IceBlade710, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

The other photos are CC0. Every source is listed in `src/features/shared/data/photos.ts`.
