// Projects shown on the homepage. Each one gets a card and a pop-up summary;
// `href` points to its full write-up page under src/pages/projects/.
import markets from './stats203/markets.json';
import results from './stats203/results.json';
import bakerlabShot from '../assets/bakerlab.png';

export interface Project {
  slug: string;
  kicker: string;
  title: string;
  blurb: string;
  tags: string[];
  summary: { question: string; approach: string; result: string };
  href: string;
  spark: string; // polyline points for the little line drawn on hover (viewBox 0 0 100 30)
  // Optional real-data scatter, shown when the card is displayed wide.
  preview?: { points: [number, number][]; fit: { intercept: number; slope: number }; x: string; y: string };
}

export const projects: Project[] = [
  {
    slug: 'bond-immunization',
    kicker: 'Fixed income · 2026',
    title: 'Can two bonds protect a pension?',
    blurb: 'Pricing U.S. Treasuries, fitting the yield curve, and building a bond portfolio that moves with a pension fund’s obligations when rates change.',
    tags: ['Bond pricing', 'Yield curve', 'Immunization'],
    summary: {
      question: 'A pension fund owes seven growing annual payments. Which Treasury bonds should it buy today so that a move in interest rates does not open a funding gap?',
      approach: 'Priced 18 Treasuries from market quotes, built the spot curve from synthetic zero-coupon bonds, and matched the portfolio’s present value and duration to the obligations, keeping convexity as close as possible.',
      result: 'Two Treasuries, costing about $64.0 million, match the obligations’ value and duration. When all rates rise by 0.2%, the funding gap is only $113.',
    },
    href: '/projects/bond-immunization/',
    spark: '0,24 8,19 18,16 30,14 44,13 60,12.4 78,12 100,11.8',
  },
  {
    slug: 'portfolio-optimization',
    kicker: 'Portfolio theory · 2026',
    title: 'Does the optimal portfolio stay optimal?',
    blurb: 'Building Markowitz portfolios from four sector indices, testing the CAPM, and checking the optimizer’s promise against what happened next.',
    tags: ['Mean-variance', 'CAPM', 'Backtesting'],
    summary: {
      question: 'With 26 years of weekly returns for four sector indices, how should a fund reach an 8% expected return, and can the optimizer’s weights be trusted?',
      approach: 'Estimated returns, volatilities, and correlations, derived the minimum-variance and tangency portfolios, tested the CAPM, then froze the weights and tested them on 2021–2025 data.',
      result: 'The optimized portfolio promised a Sharpe ratio of 0.63 but delivered 0.28 out of sample, behind both an equal-weight mix and the S&P 500. I recommended equal weights plus the risk-free asset.',
    },
    href: '/projects/portfolio-optimization/',
    spark: '0,28 5,21 12,15 22,10 36,7 54,4.6 76,3 100,2',
  },
  {
    slug: 'airfares',
    kicker: 'Regression analysis · 2026',
    title: 'Who do airlines follow on price?',
    blurb: 'Do smaller airlines price like the market leader or like the cheapest rival? A regression study of U.S. domestic routes.',
    tags: ['R', 'Linear regression', 'Cross-validation'],
    summary: {
      question: 'On U.S. domestic routes, do the remaining airlines set fares closer to the dominant carrier or to the lowest-fare carrier?',
      approach: 'Cleaned three decades of DOT airfare data down to one comparable quarter, derived each route’s residual fare, and chose a model with repeated cross-validation.',
      result: 'No clear winner on average. Which airlines are on the route matters more: rivals track United-led markets far more closely than Delta-led ones.',
    },
    href: '/projects/airfares/',
    spark: '0,24 12,20 22,22 34,14 46,16 58,9 70,12 82,5 100,3',
    preview: {
      // x = dominant carrier's fare, y = residual carriers' fare (columns 3 and 5)
      points: markets.rows.map((r) => [Number(r[3]), Number(r[5])] as [number, number]),
      fit: results.simpleFits.dominant,
      x: 'dominant carrier’s fare',
      y: 'other airlines’ fare',
    },
  },
];

export const builtThings = [
  {
    name: 'BakerLab',
    href: 'https://weiyifei-evelyn.github.io/bakerlab/en/',
    blurb: 'A bilingual (中文 / English) baking site. Recipes scale to your pan size, and you can search by what’s in your kitchen. Built with Astro.',
    tags: ['Astro', 'TypeScript', 'Live'],
    shot: bakerlabShot, // wide desktop screenshot of a recipe page (photo + scaling); leave out to show a drawn placeholder
  },
];
