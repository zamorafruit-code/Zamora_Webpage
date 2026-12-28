// Zamora Soursop (the fresh fruit): the film's slides (title + text, with the scroll range each one
// shows for) and the step pills. The story is the fruit itself — grown, opened and enjoyed.

export const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Soursop <br /><em>Fruit</em></>,
    body: 'The tropical superfruit — creamy, refreshing, unforgettable. Watch one open.',
  },
  {
    r: [0.09, 0.24],
    title: <>From our <em>farm.</em></>,
    body: 'Our fruit and leaves are sourced from our farm in Punganur. Fruit is hand-picked, leaves are shade-dried, and inventory is maintained at Castle Hills. Also known as Lakshman Phal, Hanuman Phal, Graviola and Guanabana.',
  },
  {
    r: [0.26, 0.4],
    title: <>Soft green <em>spines.</em></>,
    body: 'Under a skin of soft green spines, a soursop holds a cool, fragrant fruit — one of the tropics’ most loved.',
  },
  {
    r: [0.42, 0.6],
    title: <>Cut <em>open.</em></>,
    body: 'One clean cut and it falls open: creamy white flesh and glossy black seeds, with a taste like sweet pineapple, wild strawberry and citrus cream.',
  },
  {
    r: [0.62, 0.84],
    title: <>Creamy <em>inside.</em></>,
    body: 'Soft white flesh, glossy seeds and a sweet-tart tropical flavour. Enjoy it fresh and chilled, or try it in a favourite recipe.',
  },
  {
    r: [0.86, 1.01], cta: true,
    title: <>Soursop <br /><em>Fruit.</em></>,
    body: 'Fresh soursop from our farm is Rs. 299 per kg. Contact Zamora to check current harvest availability.',
  },
]

export const STEPS = [
  { label: 'Farm', r: [0.08, 0.26] },
  { label: 'Skin', r: [0.26, 0.42] },
  { label: 'Open', r: [0.42, 0.62] },
  { label: 'Inside', r: [0.62, 0.86] },
  { label: 'Enjoy', r: [0.86, 1.01] },
]
