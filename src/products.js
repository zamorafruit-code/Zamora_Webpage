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
    name: 'Soursop Fruit',
    badge: '100% Organic',
    line: [
      'The tropical superfruit — creamy, refreshing and unforgettable. Grown on our own farm in Punganur and brought to you fresh.',
      'Mainly used to fight all types of Cancer. Always use Soursop leaves decoction daily along with Soursop fruit to fight cancer effectively.',
    ],
    facts: [
      ['Price', 'Rs. 299 per kg'],
      ['Leaves', 'Organic Soursop leaves · 1 month packet · Rs. 1200'],
      ['Source', 'Our own farm in Punganur'],
      ['Rich in', 'Vitamin C, antioxidants, fibre'],
      ['Also called', 'Laxman Phal · Hanuman Phal · Graviola · Guanabana '],
    ],
    title: 'Soursop Fruit — fresh tropical superfruit',
    description:
      'Fresh soursop (Laxman Phal, Hanuman Phal, Graviola, Guanabana), grown on our own farm in Punganur. The tropical superfruit, rich in vitamin C, antioxidants and fibre. Rs. 299 per kg.',
  },
}

export const OTHER = { milk: 'fruits', fruits: 'soursop', soursop: 'milk' }
