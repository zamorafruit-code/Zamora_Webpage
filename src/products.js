// Per-product config for the dedicated ad-landing pages.
// The homepage ("/") shows both; each product also has its own focused page
// at /products/<slug> that an advertisement can link straight to.
export const PRODUCTS = {
  milk: {
    slug: 'milk',
    tone: 'milk',
    name: 'Zamora Milk',
    line: 'African donkey milk and pure honey, blended into a light face milk for your daily ritual.',
    facts: [
      ['Use', 'Every day'],
      ['Apply', 'Cotton ball, three sweeps, five minutes apart'],
      ['Rinse', 'After twenty minutes'],
      ['Results', 'Smoother in 10 days, brighter in a month'],
    ],
    // <title> / meta description for the landing page (ad-specific SEO)
    title: 'Zamora Milk — daily donkey-milk face milk',
    description:
      'A light daily face milk of African donkey milk and honey. Cleanses, nourishes and tightens for soft, supple, glowing skin.',
  },
  fruits: {
    slug: 'fruits',
    tone: 'cream',
    name: 'Zamora Fruits Cream',
    line: 'A soursop and avocado fruit mask for fair, brighter and softer-looking skin.',
    facts: [
      ['Use', 'Twice a week, as a face mask'],
      ['Fruits', 'Soursop and avocado'],
      ['Rich in', 'Vitamin C, glutathione, antioxidants'],
      ['For', 'Hyperpigmentation; brighter, fairer skin'],
    ],
    title: 'Zamora Fruits Cream — soursop & avocado mask',
    description:
      'A twice-weekly soursop and avocado fruit mask. Glutathione, vitamin C and antioxidants for brighter, fairer, softer skin.',
  },
  soursop: {
    slug: 'soursop',
    tone: 'leaf',
    name: 'Fresh Organic Soursop',
    line: [
      'Our fresh fruit and soursop leaves are sourced from our farm in Punganur. Fruit is hand-picked; leaves are shade-dried.',
      'Fruit and leaf inventory is maintained at our Castle Hills office. Choose fruit by the kilogram or leaves by the one-month packet; contact us to confirm current availability and delivery.',
    ],
    facts: [
      ['Price', 'Rs. 299 per kg'],
      ['Leaves', 'Soursop leaves · 1 month packet · Rs. 1200'],
      ['Source', 'Farm in Punganur · stock at Castle Hills'],
      ['Enjoy', 'Fresh, chilled or blended'],
      ['Also called', 'Lakshman Phal · Hanuman Phal · Graviola · Guanabana'],
    ],
    title: 'Fresh Organic Soursop from Punganur | Zamora',
    description:
      'Fresh organic soursop fruit and leaves sourced from Zamora’s farm in Punganur. Fruit is hand-picked and leaves are shade-dried. Stock is maintained at Castle Hills. Fruit Rs. 299 per kg; contact Zamora to confirm current availability and delivery.',
  },
}

export const OTHER = { milk: 'fruits', fruits: 'soursop', soursop: 'milk' }
