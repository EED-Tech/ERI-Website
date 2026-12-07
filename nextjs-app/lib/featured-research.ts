import { PUBLICATIONS } from './mock-content';

export const FEATURED_RESEARCH_HEADING = 'Featured research';
export const FEATURED_RESEARCH_INTRO = 'Selected studies and papers from our research portfolio.';

const highlights = [
  {
    slug: 'decentralized-safe-water-enterprise-kiosks',
    summary: 'An evaluation of six safe water enterprise kiosks in Kenya, examining community access, governance, and local delivery models.',
    image: '/assets/about/wash-field.jpg',
    imageAlt: 'Water flowing from a tap into cupped hands',
    label: 'Safe Water Supply',
  },
  {
    slug: 'kenya-electricity-overcapacity-claim',
    summary: 'Why electricity planning in Kenya must account for grid infrastructure, ageing plants, and variable generation when assessing available capacity.',
    image: '/assets/hero/hero-portfolio-grid.jpg',
    imageAlt: 'Illustration of electricity transmission lines and a substation',
    label: 'Energy Policy',
  },
];

// Reuse the portfolio titles and published-source links in every homepage path.
export const FEATURED_RESEARCH = highlights.flatMap((highlight) => {
  const publication = PUBLICATIONS.find((item) => item.slug === highlight.slug);
  return publication ? [{ ...publication, ...highlight }] : [];
});
