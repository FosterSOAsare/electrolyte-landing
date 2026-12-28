// This is a portfolio project: the business is fictional and every value here is invented.
// The phone number is from the range Ofcom keeps for fiction, so it reaches nobody.
export const business = {
  name: 'Electrolyte',
  areas: 'Harrowmere, Eastvale and Little\u00a0Fenn',
  hours: 'Monday to Saturday, 7am\u00a0to\u00a07pm',
  phone: '01632 960 427',
  phoneHref: 'tel:+441632960427',
  credentials: [
    { label: 'Licence', value: 'No. 40718' },
    { label: 'Insurance', value: '£5 million' },
    { label: 'Trading since', value: '2009' },
    { label: 'Guarantee', value: '6 years' },
  ],
  // Invented for the portfolio, like the reviews below.
  metrics: { jobs: '1,240', rating: '4.9', firstVisit: '9 in 10' },
  // Invented for the portfolio. Never publish these for a real business.
  reviews: [
    {
      quote: 'Half the house went dark on a Sunday night. They told us what to switch off over the phone, and had the lights back on before school the next morning.',
      name: 'Maya R.',
      job: 'Fault repair',
    },
    { quote: 'The price on the quote was the price on the bill. I had stopped expecting that.', name: 'Tom H.', job: 'New fuse board' },
    { quote: 'They rewired the whole place and left it cleaner than they found it.', name: 'Priya S.', job: 'Full rewire' },
    { quote: 'We only closed the cafe for one morning. New counter lights, and the oven finally has its own circuit.', name: 'Daniel O.', job: 'Cafe lighting and power' },
    { quote: 'I asked a lot of questions about the car charger. I got a clear answer to every one.', name: 'Elena K.', job: 'EV charger' },
    { quote: 'The kitchen used to feel gloomy. Now everyone ends up in there.', name: 'Marcus B.', job: 'Kitchen lighting' },
  ],
}
