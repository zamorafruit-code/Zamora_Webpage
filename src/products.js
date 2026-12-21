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
}

export const OTHER = { milk: 'fruits', fruits: 'milk' }
