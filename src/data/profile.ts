// Everything on the homepage that comes from the resume lives here.
// Edit this file to change wording; the components only lay it out.

export const profile = {
  name: 'Evelyn Wei',
  tagline: 'Product, data, and quantitative finance. Turning complex processes and messy data into products and decisions.',
  typewriter: [
    'I turn complex data into strategic business decisions.',
    'I connect business needs with technical solutions.',
    'Product thinking, backed by quantitative rigor.',
  ],
  links: {
    linkedin: 'https://www.linkedin.com/in/evelyn-yifei-wei/',
    github: 'https://github.com/weiyifei-evelyn',
  },
  // Words wrapped in *asterisks* light up in the accent color.
  about:
    'I’m drawn to problems where *business,* *data,* and *technology* meet. I’ve led change and automation initiatives in financial services, most recently taking *AI* *agents* from first idea to global rollout as the *bridge* between business, risk, and engineering. I’m now deepening my *quantitative* toolkit in statistics, optimization, and machine learning, and looking for *product* *and* *data* *roles* in tech and finance.',
};

export const education = [
  {
    school: 'Stanford University',
    current: true, // shows the "In progress" highlight
    when: 'Sep 2026 – Jun 2028 (expected)',
    degree: 'M.S. Computational & Mathematical Engineering, Mathematical & Computational Finance track',
    note: 'Numerical linear algebra, investment science, convex optimization, statistical arbitrage, stochastic simulation, machine learning in finance',
  },
  {
    school: 'National University of Singapore',
    when: 'Aug 2019 – May 2023',
    degree: 'B.S. Business Analytics with Honors (Highest Distinction)',
    note: 'Financial Analytics specialization, minor in Economics · Dean’s List',
  },
  {
    school: 'UC San Diego',
    when: 'Jan – Apr 2022',
    degree: 'Exchange program, Computer Science & Economics',
  },
];

export const experience = [
  {
    title: 'Technical Business Analyst (Associate)',
    org: 'UBS · Global Wealth Management Group Technology, AI Transformation Agentic Products',
    place: 'Singapore',
    when: 'Jul 2025 – Aug 2026',
    summary: 'Owned agent features and technical design for UBS’s first agentic AI product built for regulatory compliance, turning business requirements into multi-agent LLM workflows, technical specifications, and acceptance criteria for engineering and QA.',
    skills: ['Agentic AI', 'LLM applications', 'Multi-agent orchestration', 'AI product management', 'Prompt engineering', 'Requirements & acceptance criteria'],
  },
  {
    title: 'Business Transformation Analyst (Graduate Talent Program, Analyst)',
    org: 'UBS · Global Wealth Management COO',
    place: 'Singapore',
    when: 'Jul 2023 – Jul 2025',
    summary: 'Led change initiatives across front-to-back wealth management operations, redesigning processes for efficiency, controls, and regulatory change, and built automation that saved operations teams hours of manual work each week, driving adoption through change communication and documentation.',
    // Continues the same paragraph, after a small "Rotation" tag.
    rotation: {
      team: 'Investment Bank IT Risk',
      text: 'Managed technology risk remediation as a technical project manager and built an LLM policy Q&A chatbot for application owners.',
    },
    skills: ['Change management', 'Process re-engineering', 'Regulatory change', 'Automation', 'Change communication', 'Technology risk', 'LLM applications'],
  },
  {
    title: 'Business Analyst & Automation Developer (Intern)',
    org: 'UBS · Global Wealth Management COO',
    place: 'Singapore',
    when: 'May – Jul 2022',
    summary: 'Automated approval-archiving workflows with RPA and built executive dashboards for tracking agile delivery of automation solutions.',
    skills: ['RPA', 'Automation Anywhere', 'Tableau', 'Process automation'],
  },
  {
    title: 'Warehouse Operations Data Analyst (Intern)',
    org: 'Louis Vuitton',
    place: 'Singapore',
    when: 'May – Nov 2021',
    summary: 'Built an automated R data integration pipeline that streamlined logistics billing, and developed regional Power BI dashboards and operational cost simulations to identify logistics optimization opportunities.',
    skills: ['R', 'Python', 'Power BI', 'Cost simulation', 'Logistics analytics', 'Supply chain management'],
  },
  {
    title: 'Teaching Assistant (Part-time)',
    org: 'National University of Singapore',
    place: 'Singapore',
    when: 'Aug 2020 – May 2023',
    summary: 'Coached undergraduates in R programming and graded student assignments and coding work.',
    skills: ['R', 'Teaching'],
  },
];

export const leadership = {
  title: 'Chairperson, UBS Singapore Staff Club',
  when: 'Dec 2023 – Aug 2026',
  summary: 'Led the team running staff events, interest clubs, and employee benefits for UBS Singapore.',
  skills: ['Team leadership', 'Event management', 'Stakeholder management'],
};

export const skillAreas = {
  data: {
    title: 'Data',
    headline: 'Python, R, SQL, and machine learning',
    points: ['Python (pandas, NumPy, scikit-learn), R, SQL', 'Data visualizations: Power BI and Tableau dashboards', 'Machine learning', 'Regression and model selection'],
  },
  product: {
    title: 'Product',
    headline: 'AI agents taken from idea to global rollout',
    points: ['Product lifecycle of AI agents, from idea to rollout', 'Technical specs that guide engineering teams', 'Google Project Management certificate'],
  },
  finance: {
    title: 'Finance',
    headline: 'Wealth management experience and graduate training in quantitative finance',
    points: ['Wealth management and financial-services experience', 'Graduate degree in mathematical & computational finance', 'Statistical arbitrage, stochastic simulation, investment science'],
  },
};

export const skills = [
  'Python', 'pandas · NumPy · scikit-learn', 'R', 'SQL', 'Excel VBA', 'Power BI', 'Tableau',
  'Multi-agent systems', 'Prompt engineering', 'Machine learning', 'Git'
];

export const certificates = [
  { name: 'Google Project Management', kind: 'Professional Certificate', issuer: 'Google' },
  { name: 'Azure AI Fundamentals AI-900', kind: 'Microsoft Certified', issuer: 'Microsoft' },
];
