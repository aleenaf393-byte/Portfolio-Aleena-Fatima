export type ContainerId =
  | 'profile'
  | 'skills'
  | 'services'
  | 'projects'
  | 'experience'
  | 'contact';

export interface ContainerSpec {
  id: ContainerId;
  code: string;
  title: string;
  subtitle: string;
  targetSectionId: string;
  colorHex: string;
  trimHex: string;
  textHex: string;
  tier: 'ground' | 'upper';
  gridPos: [number, number, number];
  rotationY: number;
  summary: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  ctaLabel: string;
}

export interface SkillItem {
  name: string;
  category: 'CMS & Commerce' | 'Frontend Core' | 'Search & Ops' | 'AI Engineering';
  level: number;
  experience: string;
  detail: string;
}

export interface ServiceItem {
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  idealFor: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  client: string;
  region: string;
  year: string;
  category: 'WordPress & Elementor' | 'WooCommerce' | 'Custom Frontend & AI';
  image: string;
  summary: string;
  challenge: string;
  solution: string;
  stack: string[];
  outcomes: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  achievements: string[];
}

export interface EducationItem {
  period: string;
  credential: string;
  institution: string;
  focus: string;
  highlights: string[];
}

export interface ProcessStage {
  step: string;
  title: string;
  duration: string;
  description: string;
  artifacts: string[];
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export const DEVELOPER_PROFILE = {
  name: 'Aleena Fatima',
  title: 'Website Developer',
  email: 'aleenaf393@gmail.com',
  availability: 'Available for International Remote Projects & Retainers',
  timezone: 'GMT+5 · Overlapping EU, UK & US Morning Windows',
  portraitUrl: '/src/assets/images/aleena_developer_portrait_1796729933176.jpg',
  headline: 'Engineering bespoke digital storefronts & high-craft web architecture for global brands.',
  bio: 'I am Aleena Fatima, a Website Developer blending architectural WordPress & Elementor Pro craftsmanship with clean HTML, CSS, JavaScript, WooCommerce conversion strategy, and Technical SEO. By pairing modern GitHub version control with AI-augmented workflows in Claude AI and OpenAI Codex, I ship fast, resilient, and search-dominant websites for international clients.',
  stats: [
    { label: 'Production Launches', value: '45+' },
    { label: 'International Markets', value: '12' },
    { label: 'Avg. Core Web Vitals', value: '96/100' },
    { label: 'Client Retention', value: '94%' },
  ],
};

export const DEPOT_CONTAINERS: ContainerSpec[] = [
  {
    id: 'profile',
    code: 'AF-01',
    title: 'PROFILE',
    subtitle: 'Aleena Fatima · Website Developer',
    targetSectionId: 'section-profile',
    colorHex: '#4A102A', // Dark Burgundy
    trimHex: '#D8C3A5',
    textHex: '#F7F3EC',
    tier: 'ground',
    gridPos: [-4.6, 0, 0.5],
    rotationY: 0.14,
    summary:
      'International Website Developer specializing in luxury editorial WordPress builds, Elementor Pro design systems, WooCommerce flagships, and AI-accelerated frontend engineering.',
    highlights: [
      'WordPress & Elementor Pro Architectural Systems',
      'Semantic HTML5, Modern CSS3 & Vanilla JavaScript',
      'WooCommerce Revenue & Checkout Engineering',
      'AI-Augmented Delivery via Claude AI & OpenAI Codex',
    ],
    metrics: [
      { label: 'Focus', value: 'Global Web' },
      { label: 'Core Stack', value: 'WP · JS · SEO' },
      { label: 'Status', value: 'Open to Ship' },
    ],
    ctaLabel: 'Inspect Full Profile',
  },
  {
    id: 'skills',
    code: 'AF-02',
    title: 'SKILLS',
    subtitle: 'Technical Stack & Tooling',
    targetSectionId: 'section-skills',
    colorHex: '#063F40', // Dark Teal
    trimHex: '#D8C3A5',
    textHex: '#F7F3EC',
    tier: 'ground',
    gridPos: [-1.55, 0, -0.35],
    rotationY: -0.04,
    summary:
      'Full-spectrum website engineering covering CMS architecture, hand-coded responsive interfaces, e-commerce scalability, organic search structure, and AI-assisted code synthesis.',
    highlights: [
      'WordPress & Elementor Pro (Custom Widgets, Theme Builder)',
      'HTML5, CSS3 / Flexbox / Grid & ES6+ JavaScript',
      'WooCommerce Custom Flows, Subscriptions & Gateways',
      'Technical SEO, GitHub CI/CD, Claude AI & OpenAI Codex',
    ],
    metrics: [
      { label: 'Primary CMS', value: 'WordPress' },
      { label: 'AI Copilot', value: 'Claude · Codex' },
      { label: 'Versioning', value: 'GitHub' },
    ],
    ctaLabel: 'Explore Stack Matrix',
  },
  {
    id: 'services',
    code: 'AF-03',
    title: 'SERVICES',
    subtitle: 'Bespoke Client Solutions',
    targetSectionId: 'section-services',
    colorHex: '#C5AE8D', // Champagne Beige
    trimHex: '#4A102A',
    textHex: '#240714',
    tier: 'ground',
    gridPos: [1.55, 0, -0.35],
    rotationY: 0.05,
    summary:
      'End-to-end website design and engineering tailored for agencies, luxury retailers, SaaS founders, and international service businesses.',
    highlights: [
      'Custom WordPress & Elementor Pro Flagship Builds',
      'High-Converting WooCommerce Online Stores',
      'Custom HTML, CSS & JS Interactive Microsites',
      'Technical SEO Audits & Core Web Vitals Tuning',
    ],
    metrics: [
      { label: 'Turnaround', value: '2–5 Weeks' },
      { label: 'Mobile Ready', value: '100% Fluid' },
      { label: 'SEO Baseline', value: 'Schema + CWV' },
    ],
    ctaLabel: 'View All Services',
  },
  {
    id: 'projects',
    code: 'AF-04',
    title: 'PROJECTS',
    subtitle: 'Selected Global Builds',
    targetSectionId: 'section-projects',
    colorHex: '#350B1D', // Deep Espresso Burgundy
    trimHex: '#D8C3A5',
    textHex: '#F7F3EC',
    tier: 'ground',
    gridPos: [4.6, 0, 0.5],
    rotationY: -0.14,
    summary:
      'Curated cargo of international WordPress, WooCommerce, and custom JavaScript websites engineered for speed, visual authority, and measurable conversion growth.',
    highlights: [
      'Aurélie & Co. — Luxury Jewellery WooCommerce Storefront',
      'Studio V Architecture — Bespoke Elementor Pro Editorial',
      'Meridian AI Ops — JavaScript & Claude AI Workflow Hub',
      'Kestrel Logistics — Multilingual Corporate WordPress',
    ],
    metrics: [
      { label: 'Shipped', value: '45+ Sites' },
      { label: 'Lighthouse', value: '95+ Score' },
      { label: 'Markets', value: 'UK · US · UAE' },
    ],
    ctaLabel: 'Browse Case Studies',
  },
  {
    id: 'experience',
    code: 'AF-05',
    title: 'CAREER',
    subtitle: 'Experience & Education',
    targetSectionId: 'section-experience',
    colorHex: '#0A5456', // Deep Slate Teal
    trimHex: '#F7F3EC',
    textHex: '#F7F3EC',
    tier: 'upper',
    gridPos: [-1.58, 2.32, -0.35],
    rotationY: 0.02,
    summary:
      'Proven track record delivering clean, scalable websites across international freelance engagements and agency collaborations, backed by formal Computer Science foundations.',
    highlights: [
      'Senior WordPress & Frontend Developer — Global Clients',
      'WooCommerce & Elementor Pro Specialist',
      'Bachelor in Computer Science / Web Engineering',
      'Certified in Technical SEO & AI-Assisted Engineering',
    ],
    metrics: [
      { label: 'Track Record', value: '4+ Years' },
      { label: 'Delivery', value: 'On-Schedule' },
      { label: 'Workflow', value: 'Git + AI' },
    ],
    ctaLabel: 'Review Career & Education',
  },
  {
    id: 'contact',
    code: 'AF-06',
    title: 'CONTACT',
    subtitle: 'Global Dispatch Terminal',
    targetSectionId: 'section-contact',
    colorHex: '#E6DDD0', // Soft Ivory
    trimHex: '#063F40',
    textHex: '#240714',
    tier: 'upper',
    gridPos: [1.58, 2.32, -0.35],
    rotationY: -0.03,
    summary:
      'Ready to commission a bespoke website, WooCommerce store, or technical SEO overhaul? Dispatch your brief directly for a structured timeline and architecture proposal.',
    highlights: [
      'Direct Email: aleenaf393@gmail.com',
      'Fixed-Scope Projects & Monthly Dev Retainers',
      'GitHub Repository Handover & Documentation',
      '24-Hour Response Window for Global Inquiries',
    ],
    metrics: [
      { label: 'Response', value: '< 24 Hours' },
      { label: 'Engagement', value: 'Remote Global' },
      { label: 'Direct', value: 'aleenaf393' },
    ],
    ctaLabel: 'Open Contact Terminal',
  },
];

export const SKILLS_MATRIX: SkillItem[] = [
  {
    name: 'WordPress',
    category: 'CMS & Commerce',
    level: 98,
    experience: '4+ Years',
    detail: 'Custom theme architecture, ACF Pro, CPT taxonomies, security hardening, and clean editorial dashboards.',
  },
  {
    name: 'Elementor Pro',
    category: 'CMS & Commerce',
    level: 97,
    experience: '4+ Years',
    detail: 'Pixel-accurate container grids, custom CSS extensions, dynamic Loop Builders, and bloat-free DOM output.',
  },
  {
    name: 'WooCommerce',
    category: 'CMS & Commerce',
    level: 95,
    experience: '3.5+ Years',
    detail: 'Custom product templates, multi-currency gateways, streamlined checkouts, and high-SKU performance tuning.',
  },
  {
    name: 'HTML5',
    category: 'Frontend Core',
    level: 99,
    experience: '4.5+ Years',
    detail: 'Semantic document landmarks, WAI-ARIA accessibility compliance, and structured schema-friendly markup.',
  },
  {
    name: 'CSS3 & Modern Layout',
    category: 'Frontend Core',
    level: 97,
    experience: '4.5+ Years',
    detail: 'Responsive Grid & Flexbox choreography, fluid clamp() typography, custom properties, and GPU transitions.',
  },
  {
    name: 'JavaScript (ES6+)',
    category: 'Frontend Core',
    level: 92,
    experience: '3.5+ Years',
    detail: 'Interactive DOM components, REST/AJAX integrations, smooth motion timelines, and modular client scripts.',
  },
  {
    name: 'Technical SEO',
    category: 'Search & Ops',
    level: 94,
    experience: '3.5+ Years',
    detail: 'Core Web Vitals optimization, JSON-LD Schema markup, crawl architecture, and semantic heading hierarchies.',
  },
  {
    name: 'GitHub',
    category: 'Search & Ops',
    level: 91,
    experience: '3+ Years',
    detail: 'Branching workflows, pull-request reviews, clean commit histories, and automated staging deployments.',
  },
  {
    name: 'Claude AI',
    category: 'AI Engineering',
    level: 95,
    experience: '2+ Years',
    detail: 'Architectural prototyping, complex custom JS/CSS refactoring, technical copy structuring, and QA auditing.',
  },
  {
    name: 'OpenAI Codex',
    category: 'AI Engineering',
    level: 93,
    experience: '2+ Years',
    detail: 'Rapid component scaffolding, custom WordPress hooks/shortcodes synthesis, and automated test generation.',
  },
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    index: '01',
    title: 'Custom WordPress & Elementor Pro Websites',
    tagline: 'Editorial precision with effortless client manageability',
    description:
      'Bespoke WordPress builds engineered with Elementor Pro Flexbox Containers, global design tokens, and zero-bloat asset loading so your marketing team can publish effortlessly.',
    deliverables: ['Custom Theme & Header/Footer System', 'Dynamic Loop & ACF Architecture', 'Responsive Fluid Breakpoints'],
    idealFor: 'Agencies, Consultants & Luxury Brands',
  },
  {
    index: '02',
    title: 'High-Converting WooCommerce Flagships',
    tagline: 'Frictionless product discovery to checkout completion',
    description:
      'End-to-end e-commerce stores designed for international conversion—featuring custom product galleries, slide-over carts, multi-currency payments, and fast catalog filtering.',
    deliverables: ['Custom Shop & Checkout Templates', 'Stripe / PayPal / Local Gateways', 'Order & Inventory Workflow Automation'],
    idealFor: 'Retail, Jewellery, Fashion & D2C Labels',
  },
  {
    index: '03',
    title: 'Semantic HTML, CSS & JavaScript Engineering',
    tagline: 'Hand-crafted interactive code beyond template limits',
    description:
      'When off-the-shelf themes fall short, I write custom HTML5, CSS3, and ES6+ JavaScript modules—delivering bespoke animations, calculators, and interactive showcases.',
    deliverables: ['Custom Interactive UI Components', 'Zero-Layout-Shift Motion', 'Cross-Browser Accessibility QA'],
    idealFor: 'Creative Studios & Product Launches',
  },
  {
    index: '04',
    title: 'Technical SEO & Core Web Vitals Acceleration',
    tagline: 'Built to rank fast and pass Google Lighthouse benchmarks',
    description:
      'Comprehensive speed engineering and search structuring—optimizing LCP/CLS, image pipelines, canonical tags, XML sitemaps, and Schema.org structured data.',
    deliverables: ['90+ Mobile & Desktop Lighthouse', 'Schema.org JSON-LD Implementation', 'On-Page Semantic Restructuring'],
    idealFor: 'Growth-Focused International Businesses',
  },
  {
    index: '05',
    title: 'AI-Augmented Rapid Prototyping & GitHub Ops',
    tagline: 'Modern developer velocity with strict version control',
    description:
      'Leveraging Claude AI and OpenAI Codex alongside clean GitHub workflows to accelerate custom WordPress plugins, snippet libraries, and frontend prototypes without sacrificing code clarity.',
    deliverables: ['GitHub Repository & Staging Pipeline', 'AI-Accelerated Custom Snippets', 'Full Documentation & Team Handover'],
    idealFor: 'Tech Startups & Distributed Product Teams',
  },
];

export const PROJECTS_SHOWCASE: ProjectItem[] = [
  {
    id: 'aurelie-commerce',
    code: 'PRJ-01',
    title: 'Aurélie & Co. Fine Jewellery',
    client: 'Aurélie Atelier Paris',
    region: 'France · International',
    year: '2026',
    category: 'WooCommerce',
    image: '/src/assets/images/project_luxury_commerce_1796729927696.jpg',
    summary:
      'Bespoke luxury WooCommerce storefront in warm champagne, ivory, and deep burgundy with instant variant previews and a two-step express checkout.',
    challenge:
      'The legacy store suffered from slow mobile catalog filtering and a 68% cart abandonment rate on international shipping steps.',
    solution:
      'Rebuilt the storefront using custom Elementor Pro WooCommerce templates, asynchronous AJAX attribute filtering, and streamlined Stripe/Apple Pay checkout flows.',
    stack: ['WordPress', 'WooCommerce', 'Elementor Pro', 'JavaScript', 'Technical SEO'],
    outcomes: ['+42% Checkout Completion in 90 Days', '1.4s Mobile LCP Load Time', 'Multi-Currency EUR / GBP / USD'],
  },
  {
    id: 'studio-v-arch',
    code: 'PRJ-02',
    title: 'Studio V Architectural Monograph',
    client: 'Studio V Environments',
    region: 'United Kingdom',
    year: '2026',
    category: 'WordPress & Elementor',
    image: '/src/assets/images/project_bespoke_wordpress_1796729953086.jpg',
    summary:
      'Editorial corporate portfolio for a London architectural practice featuring dynamic project archives, asymmetric grids, and clean typographic hierarchy.',
    challenge:
      'Architects needed a self-editable case-study publishing system that preserved strict Swiss grid proportions across every project upload.',
    solution:
      'Engineered an ACF-powered WordPress backend paired with locked Elementor Pro dynamic templates, custom CSS grid rules, and structured Schema markup.',
    stack: ['WordPress', 'Elementor Pro', 'HTML5', 'CSS3', 'Technical SEO'],
    outcomes: ['98/100 Desktop Performance', '+115% Organic Architectural Inquiries', 'Zero-Code Editor Publishing'],
  },
  {
    id: 'meridian-ai-hub',
    code: 'PRJ-03',
    title: 'Meridian AI Engineering Portal',
    client: 'Meridian Labs',
    region: 'United States',
    year: '2025',
    category: 'Custom Frontend & AI',
    image: '/src/assets/images/project_ai_frontend_1796729929217.jpg',
    summary:
      'Interactive JavaScript & custom CSS technical showcase built with AI-assisted rapid prototyping in Claude AI, OpenAI Codex, and GitHub CI deployment.',
    challenge:
      'Needed to translate complex API pipeline diagrams into an interactive, responsive web portal on an accelerated 14-day launch schedule.',
    solution:
      'Synthesized modular ES6+ interactive components using Claude AI and OpenAI Codex workflows, versioned cleanly in GitHub with automated preview builds.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'GitHub', 'Claude AI', 'OpenAI Codex'],
    outcomes: ['Shipped in 12 Days Ahead of Schedule', '100/100 Accessibility Audit', '4.2x Longer Session Engagement'],
  },
  {
    id: 'kestrel-maritime',
    code: 'PRJ-04',
    title: 'Kestrel Global Freight & Logistics',
    client: 'Kestrel Maritime Group',
    region: 'United Arab Emirates',
    year: '2025',
    category: 'WordPress & Elementor',
    image: '/src/assets/images/project_bespoke_wordpress_1796729953086.jpg',
    summary:
      'Enterprise B2B logistics platform with interactive route calculators, multi-region service hubs, and technical SEO localization.',
    challenge:
      'Outdated corporate website lacked mobile usability, structured regional landing pages, and clear freight quote routing.',
    solution:
      'Crafted a clean WordPress + Elementor Pro architecture with custom JavaScript freight estimators and localized JSON-LD service schemas.',
    stack: ['WordPress', 'Elementor Pro', 'JavaScript', 'Technical SEO', 'GitHub'],
    outcomes: ['+84% Qualified Quote Submissions', 'Page-1 Rankings on 14 Core Keywords', 'WCAG AA Contrast Compliant'],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    period: '2024 — Present',
    role: 'Website Developer & Technical SEO Specialist',
    organization: 'Independent Studio · International Clients',
    location: 'Remote (UK, US, EU & MENA)',
    summary:
      'Architecting flagship WordPress, Elementor Pro, and WooCommerce websites for international founders, agencies, and retail brands using AI-accelerated workflows.',
    achievements: [
      'Delivered 25+ production websites with consistent 90+ Google Lighthouse performance scores.',
      'Integrated Claude AI and OpenAI Codex into GitHub-backed development sprints to cut custom component delivery time by 40%.',
      'Engineered custom WooCommerce checkout optimizations driving measurable lift in completed international orders.',
    ],
  },
  {
    period: '2022 — 2024',
    role: 'WordPress & Frontend Developer',
    organization: 'Digital Craft & Commerce Agency',
    location: 'Remote Collaboration',
    summary:
      'Led responsive UI builds across WordPress, Elementor Pro, HTML5, CSS3, and JavaScript for multi-sector corporate and e-commerce clients.',
    achievements: [
      'Built modular Elementor Pro design systems and ACF custom post architectures for 20+ client retainers.',
      'Implemented technical SEO foundations, schema markup, and Core Web Vitals remediation across legacy sites.',
      'Standardized team version control and staging deployments on GitHub.',
    ],
  },
  {
    period: '2021 — 2022',
    role: 'Junior Web Developer (HTML / CSS / JS)',
    organization: 'Web Solutions Collective',
    location: 'Hybrid',
    summary:
      'Translated Figma design systems into pixel-accurate semantic HTML, responsive CSS, and interactive JavaScript components.',
    achievements: [
      'Crafted cross-browser responsive landing pages with zero horizontal overflow across mobile and desktop viewports.',
      'Assisted senior engineers in WordPress theme customization and WooCommerce store QA testing.',
    ],
  },
];

export const EDUCATION_CREDENTIALS: EducationItem[] = [
  {
    period: '2019 — 2023',
    credential: 'Bachelor of Science in Computer Science (BSCS)',
    institution: 'Department of Computing & Software Engineering',
    focus: 'Web Engineering, Algorithms, Human-Computer Interaction & Database Systems',
    highlights: [
      'Capstone thesis focused on accessible responsive web architectures and performance optimization.',
      'Strong academic foundation in structured programming, data modeling, and software lifecycle management.',
    ],
  },
  {
    period: '2024 — 2026',
    credential: 'Specialized AI-Assisted Engineering & Technical SEO Mastery',
    institution: 'Continuous Professional Certification',
    focus: 'Claude AI, OpenAI Codex, Core Web Vitals & Schema Architecture',
    highlights: [
      'Advanced prompt-to-production engineering workflows using Claude AI and OpenAI Codex.',
      'Technical SEO auditing, crawl budget optimization, and structured JSON-LD data governance.',
    ],
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: '01',
    title: 'Cargo Discovery & Architecture',
    duration: 'Days 1–3',
    description:
      'Auditing business goals, international audience expectations, sitemap hierarchy, and SEO keyword architecture before writing a single line of code.',
    artifacts: ['Site Architecture Map', 'Technical Stack Spec', 'SEO Keyword Blueprint'],
  },
  {
    step: '02',
    title: 'Design System & Core Engineering',
    duration: 'Days 4–12',
    description:
      'Building clean semantic layouts in WordPress, Elementor Pro, HTML5, CSS3, and JavaScript—accelerated by Claude AI and OpenAI Codex with GitHub commits.',
    artifacts: ['Staging Preview URL', 'Custom CSS/JS Modules', 'Responsive Breakpoint QA'],
  },
  {
    step: '03',
    title: 'Commerce, Speed & SEO Hardening',
    duration: 'Days 13–17',
    description:
      'Configuring WooCommerce payment & shipping logic, compressing assets, tuning Core Web Vitals, and validating JSON-LD Schema markup.',
    artifacts: ['Lighthouse 90+ Verification', 'Checkout Flow Testing', 'Schema & Meta Validation'],
  },
  {
    step: '04',
    title: 'Global Launch & Clean Handover',
    duration: 'Days 18–21',
    description:
      'Zero-downtime DNS & SSL launch, GitHub repository transfer, video walkthroughs, and post-launch monitoring for complete client autonomy.',
    artifacts: ['Production Deployment', 'GitHub Repo & Docs', 'Team Training Walkthrough'],
  },
];

export const CLIENT_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Aleena transformed our slow, fragmented online store into a calm, editorial WooCommerce flagship. Checkout abandonment dropped within the first month and our international buyers finally experience the luxury standard our jewellery represents.',
    author: 'Camille Laurent',
    role: 'Creative Director',
    company: 'Aurélie & Co. Atelier',
    outcome: '+42% Checkout Completion · 1.4s Mobile Load',
  },
  {
    quote:
      'Her command of WordPress and Elementor Pro is rare—she writes clean custom CSS and JavaScript rather than stacking heavy plugins. Our editorial team now publishes complex case studies effortlessly.',
    author: 'Julian Vance',
    role: 'Managing Partner',
    company: 'Studio V Architecture, London',
    outcome: '98/100 Performance · +115% Organic Inquiries',
  },
  {
    quote:
      'Combining GitHub discipline with Claude AI and OpenAI Codex prototyping, Aleena delivered our interactive frontend portal ahead of schedule without compromising accessibility or code readability.',
    author: 'Nadia Al-Mansoor',
    role: 'Head of Digital Operations',
    company: 'Kestrel Maritime Group, Dubai',
    outcome: '+84% Quote Leads · 14 Page-1 Keywords',
  },
];
