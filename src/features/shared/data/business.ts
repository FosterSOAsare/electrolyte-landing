// This is a portfolio project: the business is fictional. Values in [brackets] are still placeholders.
export const business = {
  name: 'Electrolyte',
  town: '[your town]',
  areas: '[list the towns you cover]',
  hours: '[your opening hours]',
  phone: '000 000 0000',
  phoneHref: 'tel:0000000000',
  credentials: [
    { label: 'Licence', value: '[licence number]' },
    { label: 'Insurance', value: '[amount covered]' },
    { label: 'Trading since', value: '[year]' },
    { label: 'Guarantee', value: '[length of guarantee]' },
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
