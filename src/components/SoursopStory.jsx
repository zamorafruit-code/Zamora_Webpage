// Zamora Soursop (the fresh fruit): the film's slides (title + text, with the scroll range each one
// shows for) and the step pills. The story is the fruit itself — grown, opened and enjoyed.

export const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora <br /><em>Soursop Fruit</em></>,
    body: 'The tropical superfruit — creamy, refreshing, unforgettable. Watch one open.',
  },
  {
    r: [0.09, 0.24],
    title: <>From our <em>farm.</em></>,
    body: 'Grown and hand-picked on our own farm in Punganur, then brought to you fresh. Also known as Graviola, Guanabana, Hanuman Phal and Laxman Phal.',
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
    title: <>Rich <em>inside.</em></>,
    body: 'Naturally rich in vitamin C, antioxidants, dietary fibre and minerals like potassium — a wholesome, chilled-and-fresh treat.',
  },
  {
    r: [0.86, 1.01], cta: true,
    title: <>Zamora <br /><em>Soursop Fruit.</em></>,
    body: 'Bring home the goodness of the tropics — Rs. 299 per kg, fresh from our farm.',
  },
]

export const STEPS = [
  { label: 'Farm', r: [0.08, 0.26] },
  { label: 'Skin', r: [0.26, 0.42] },
  { label: 'Open', r: [0.42, 0.62] },
  { label: 'Inside', r: [0.62, 0.86] },
  { label: 'Enjoy', r: [0.86, 1.01] },
]
