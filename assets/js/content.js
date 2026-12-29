/* =====================================================================
   CONTENT: everything you may want to edit is in this file.
   Projects, roles, training, charts, notes, translations and answers.
   Behaviour lives in main.js, the demo dashboard in pulse.js.
   ===================================================================== */

// Get a free access key at https://web3forms.com (enter raychardatienza@gmail.com).
// Until a key is set, the contact form opens the visitor's email app instead.
const WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';
const CONTACT_EMAIL = 'raychardatienza@gmail.com';
const SITE_URL = 'https://raychardatienza.github.io/portfolio/';
const GITLAB = 'https://gitlab.com/b279-atienza';
// Optional: a scheduling link (e.g. https://cal.com/your-name). When set, a "Book a call" button appears in Contact.
const BOOKING_URL = '';
const ROLES = ['Information System Analyst II', 'Full-Stack Developer', 'Laravel Developer', 'Certified Project Management Specialist', 'Certified Agile Scrum Master'];

/* PROJECTS: cat is gov | web | eng. featured: true puts it in the big showcase
   (short: name in the showcase bar, color: its accent). links: [{ label, href, icon, internal }] */
const PROJECTS = [
  // ---------- Public sector (2026) ----------
  {
    cat: 'gov', featured: true, acronym: 'NCIP-PULSE', short: 'PULSE', color: '#00ffcc', image: './assets/images/work/pulse.webp',
    title: 'Pulsing Uptime, Latency & Server Endpoints',
    org: 'Public sector', year: '2026', role: 'Creator & Lead Architect',
    description: 'Designed and built the agency-wide monitoring platform. It checks 16 agency systems every 60 seconds over HTTP and ICMP, keeps 24-hour, 7-day and 30-day uptime, counts down SSL certificate expiry, reads Cloudflare edge analytics and speaks its alerts out loud.',
    impact: 'Outages show up on a screen within a minute instead of arriving by phone call, with 90 days of history behind every system.',
    tech: ['Laravel 12', 'React.js', 'Inertia.js', 'Tailwind CSS', 'Cloudflare GraphQL API', 'Recharts', 'ICMP Telemetry'],
    links: [
      { label: 'Try the dashboard', href: '#monitoring-sandbox', icon: 'target', internal: true },
      { label: 'Read how it works', href: './notes/ncip-pulse-observability-cloudflare.html', icon: 'book', internal: true },
    ],
  },
  {
    cat: 'gov', featured: true, acronym: 'PDMIS', short: 'PDMIS', color: '#ff5a4d', image: './assets/images/work/pdmis.webp',
    title: 'Project Development & Management Information System',
    org: 'Public sector', year: '2026', role: 'Lead Developer',
    description: 'Led the development of the agency-wide system that plans, tracks and monitors projects end-to-end, including proposals, Work & Financial Plans (WFP) and PPMP, with dashboards, calendars and Excel/PDF reports.',
    impact: 'Moves spreadsheet-driven planning into one workflow, with digital document signing through the agency\'s e-signature service.',
    tech: ['Laravel 12', 'Inertia.js', 'React.js', 'Tailwind CSS', 'MySQL', 'Sanctum', 'Chart.js', 'Pest'],
    links: [{ label: 'Read the case study', href: './case-studies/pdmis.html', icon: 'book', internal: true }],
  },
  {
    cat: 'gov', featured: true, acronym: 'DRIP', short: 'DRIP', color: '#38bdf8', image: './assets/images/work/drip.webp',
    title: 'Data Repository on Indigenous Peoples',
    org: 'Public sector', year: '2026', role: 'Co-creator',
    description: 'A centralized repository that consolidates Indigenous Peoples data gathered across regional and field offices into one structured, searchable system.',
    impact: 'Gives the agency a single, reliable source of data for planning, reporting and policy decisions.',
    tech: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS'],
  },
  {
    cat: 'gov', featured: true, acronym: 'SSO', short: 'SSO', color: '#2dd4bf', image: './assets/images/work/sso.webp',
    title: 'IPSGSIS Single Sign-On Website',
    org: 'Public sector', year: '2026', role: 'Developer',
    description: 'A Single Sign-On (SSO) website for the IPSGSIS. Users authenticate once and move securely between the agency\'s systems.',
    impact: 'Fewer passwords to manage, centralized access control, and one consistent login experience across every platform.',
    tech: ['Laravel', 'Single Sign-On', 'MySQL'],
  },
  {
    cat: 'gov', featured: true, acronym: 'COC', short: 'COC', color: '#34d399', image: './assets/images/work/coc.webp',
    title: 'Certificate of Confirmation (COC) System',
    org: 'Public sector', year: '2026', role: 'Lead Developer',
    description: 'Led the development to digitize the processing and issuance of Certificates of Confirmation, with QR-based verification built on the earlier QRAS authenticator.',
    impact: 'Faster certificate processing, and partner agencies can confirm a COC\'s authenticity in seconds.',
    tech: ['Laravel', 'PHP', 'MySQL', 'QR Code Verification'],
  },
  {
    cat: 'gov', featured: true, acronym: 'IPS · IPO', short: 'IPS · IPO', color: '#a78bfa', image: './assets/images/work/ips-ipo.webp',
    title: 'IPS & IPO Information System',
    org: 'Public sector', year: '2026', role: 'Lead Developer',
    description: 'Led the development of an enterprise information system managing records of Indigenous Political Structures (IPS) and Indigenous Peoples Organizations (IPO), covering registration, profiles and status in one place.',
    impact: 'Consistent IPS/IPO data that field and central offices can retrieve and report on quickly.',
    tech: ['Laravel', 'PHP', 'MySQL', 'Responsive Web App'],
  },
  // ---------- Public sector (2024–2025) ----------
  {
    cat: 'gov', acronym: 'DOTS v2', image: './assets/images/work/dots.webp',
    title: 'Document Tracking System (DOTS v2)',
    org: 'Public sector', year: '2024–2025', role: 'Developer & trainer',
    description: 'Second version of an agency-wide document tracking platform built on CodeIgniter for routing and monitoring official documents across offices.',
    impact: 'I conducted the end-user training for employees, which drove agency-wide adoption.',
    tech: ['CodeIgniter', 'PHP', 'MySQL', 'JavaScript'],
  },
  {
    cat: 'gov', acronym: 'QRAS', image: './assets/images/work/qras.webp',
    title: 'Quick Response Authenticator System',
    org: 'Public sector', year: '2024', role: 'Lead Developer',
    description: 'Led the development of a QR-code authenticator used to confirm the validity of issued Certificates of Confirmation.',
    impact: 'Cut manual verification requests and laid the groundwork for the 2026 COC System.',
    tech: ['Laravel', 'MySQL', 'QR Code'],
  },
  {
    cat: 'gov', acronym: 'EAIS v3', image: './assets/images/work/eais.webp',
    title: 'Educational Assistance Information System v3',
    org: 'Public sector', year: '2024', role: 'Co-developer',
    description: 'Enhancements to the system that manages an educational assistance program for Indigenous Peoples students.',
    impact: 'Smoother scholarship processing and better data handling for grantees and program staff.',
    tech: ['PHP', 'MySQL', 'JavaScript', 'Bootstrap'],
  },
  {
    cat: 'gov', acronym: 'ABIS', image: './assets/images/work/abis.webp',
    title: 'Accounting & Budget Information System',
    org: 'Public sector', year: '2024–Present', role: 'Technical lead & focal person',
    description: 'Documented requirements, evaluated vendors and CodeIgniter-based architecture, and steered deployment of an agency-wide accounting and budget system.',
    impact: 'Now the ABIS focal person, coordinating support, issues and user concerns.',
    tech: ['CodeIgniter', 'PHP', 'MySQL', 'Requirements Analysis', 'UAT', 'Deployment'],
  },

  // ---------- Web development ----------
  {
    cat: 'web', featured: true, short: 'E-COMMERCE', color: '#fbbf24', image: './assets/images/work/shop.webp',
    title: 'E-commerce Website (Full-stack Capstone)',
    org: 'Zuitt Coding Bootcamp', year: '2023',
    description: 'A full-stack online store with product catalog, user accounts, checkout and an admin dashboard for managing products.',
    impact: 'End-to-end MERN build: REST API, token-based auth and a responsive React front-end.',
    tech: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Bootstrap'],
    links: [{ label: 'Code', href: GITLAB, icon: 'gitlab' }],
  },
  {
    cat: 'web', image: './assets/images/work/shop-api.webp',
    title: 'E-commerce API (Back-end Capstone)',
    org: 'Zuitt Coding Bootcamp', year: '2023',
    description: 'RESTful back-end API for an online store covering users, products and orders, with authentication and admin-only routes.',
    impact: 'Clean, Postman-tested endpoints that became the back end of the full-stack capstone.',
    tech: ['Node.js', 'Express.js', 'MongoDB', 'Postman'],
    links: [{ label: 'Code', href: GITLAB, icon: 'gitlab' }],
  },
  {
    cat: 'web', image: './assets/images/work/architect.webp',
    title: 'Architect Personal Portfolio',
    org: 'Byte Brew Solutions · Freelance', year: '',
    description: 'Portfolio website for an Italy-based architectural designer, with a clean, image-led layout that puts the work first.',
    impact: 'Gave the client a professional online presence to share with international clients.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Web Design'],
  },
  {
    cat: 'web', image: './assets/images/work/first-portfolio.webp',
    title: 'Personal Portfolio (Front-end Capstone)',
    org: 'Zuitt Coding Bootcamp', year: '2023',
    description: 'My first responsive portfolio, hand-built with semantic HTML, custom CSS and the Bootstrap grid.',
    impact: 'Foundation for the front-end skills behind this site.',
    tech: ['HTML5', 'CSS3', 'Bootstrap', 'Responsive Web App'],
    links: [],
  },

  // ---------- Engineering, security & IoT ----------
  {
    cat: 'eng', image: './assets/images/projects/fruit.svg',
    title: 'Thesis: Automated Fruit Picking Machine',
    org: 'De La Salle Lipa', year: '2016',
    description: 'A machine that identifies ripe fruit and picks it while leaving unripe fruit on the plant.',
    impact: 'Explored automation for agriculture, cutting manual sorting effort.',
    tech: ['Embedded Systems', 'Sensors', 'Automation'],
  },
  {
    cat: 'eng', image: './assets/images/projects/cctv.svg',
    title: 'CCTV & Video Surveillance',
    org: 'Calvelo Engineered Systems', year: '2016–2018',
    description: 'End-to-end analog and IP network video surveillance installation, configuration and support for clients across industries.',
    impact: '100% project completion under my supervision, with satisfied customers.',
    tech: ['IP CCTV', 'NVR / DVR', 'Networking'],
  },
  {
    cat: 'eng', image: './assets/images/projects/access.svg',
    title: 'Access Control Systems',
    org: 'Calvelo Engineered Systems', year: '2016–2018',
    description: 'Standalone and PC-based access control (cards, readers, keypads, biometrics and locks) integrated with management software.',
    impact: 'Secured client facilities with centrally managed entry.',
    tech: ['Biometrics', 'Access Control Software', 'Hardware Integration'],
  },
  {
    cat: 'eng', image: './assets/images/projects/water.svg',
    title: 'Water Leak Detection',
    org: 'Calvelo Engineered Systems', year: '2016–2018',
    description: 'Installation and configuration of leak-detection sensors and alarms for client facilities.',
    impact: 'Early warning against water damage to critical rooms and equipment.',
    tech: ['Sensors', 'Alarm Systems', 'Security Systems'],
  },
  {
    cat: 'eng', image: './assets/images/projects/advise.svg',
    title: 'Automated Advising System',
    org: 'De La Salle Lipa', year: '',
    description: 'Manages Computer Engineering student data and turns it into usable advising information.',
    impact: 'Faster, more consistent academic advising for students and faculty.',
    tech: ['Database', 'Software Development'],
  },
  {
    cat: 'eng', image: './assets/images/projects/lighting.svg',
    title: 'Room Lighting System',
    org: 'De La Salle Lipa', year: '',
    description: 'Adjusts room lighting automatically based on current light levels using servo-driven controls.',
    impact: 'Demonstrated energy-aware automation with a desktop control GUI.',
    tech: ['Arduino Uno', 'Servo Motors', 'MATLAB GUIDE'],
  },
  {
    cat: 'eng', image: './assets/images/projects/pp.svg',
    title: 'Ping Pong on Arduino',
    org: 'De La Salle Lipa', year: '',
    description: 'A playable Pong game on an Arduino Uno driving an 8×8 monochrome LED matrix.',
    impact: 'Real-time input handling and display multiplexing on constrained hardware.',
    tech: ['Arduino Uno', 'C/C++', 'LED Matrix'],
  },
  {
    cat: 'eng', image: './assets/images/projects/burglar.svg',
    title: 'Burglar Alarm Prototype',
    org: 'De La Salle Lipa', year: '',
    description: 'An infrared proximity alarm that sounds when the sensor beam is interrupted.',
    impact: 'Early hands-on work in the security systems I later deployed professionally.',
    tech: ['Infrared Sensors', 'Electronics'],
  },
  {
    cat: 'eng', image: './assets/images/projects/calculator.svg',
    title: 'Assembly Language Calculator',
    org: 'De La Salle Lipa', year: '',
    description: 'A calculator supporting basic arithmetic, written in low-level assembly.',
    impact: 'Deep understanding of registers, memory and instruction flow.',
    tech: ['Assembly Language'],
  },
  {
    cat: 'eng', image: './assets/images/projects/pasystem.svg',
    title: 'Public Address System',
    org: 'De La Salle Lipa', year: '',
    description: 'Amplifies sound by converting it to electrical signals and back to audio.',
    impact: 'Applied analog circuit design and signal amplification.',
    tech: ['Analog Electronics', 'Amplifiers'],
  },
  {
    cat: 'eng', image: './assets/images/projects/dc.svg',
    title: 'DC Power Supply',
    org: 'De La Salle Lipa', year: '',
    description: 'Converts 220V AC into selectable 3V, 6V, 9V and 12V DC through rectification, regulation and voltage division.',
    impact: 'Fundamentals of power electronics and circuit safety.',
    tech: ['Power Electronics', 'Voltage Regulation'],
  },
];

/* EXPERIENCE TIMELINE: type is role | milestone */
const TIMELINE = [
  {
    type: 'milestone', date: '2026', icon: 'sparkle',
    title: 'Built NCIP-PULSE and led a new wave of public-sector platforms',
    org: 'In-house government development team',
    bullets: [
      'Designed and built NCIP-PULSE (SystemOnlineHealth), which watches 16 agency systems around the clock: uptime, response time, SSL expiry and Cloudflare edge analytics.',
      'Led the development and launch of PDMIS, the COC System, and the IPS & IPO Information System; co-developed DRIP.',
      'Built the Single Sign-On (SSO) website for the IPSGSIS, giving users one login across the agency\'s systems.',
    ],
    tags: ['Laravel 12', 'React.js', 'Cloudflare API', 'ICMP Telemetry', 'MySQL', 'SSO'],
  },
  {
    type: 'milestone', date: 'Aug 2026', icon: 'award',
    title: 'Earned three project management certifications',
    org: 'NievGen · Makati City',
    bullets: [
      'Certified Project Management Specialist (CPMS), Certified Agile Scrum Master (CASM) and Certified Project Scheduling and Controls Analyst (CPSCA): 108 hours of leadership and management training.',
    ],
    tags: ['Project Management', 'Agile Scrum', 'Scheduling & Controls'],
  },
  {
    type: 'role', date: 'Jun 2025 – Present', current: true,
    title: 'Information System Analyst II',
    org: 'National Commission on Indigenous Peoples · ICT Division',
    location: 'Quezon City, Metro Manila', status: 'Regular · Permanent',
    bullets: [
      'Created NCIP-PULSE (SystemOnlineHealth): 60-second HTTP and ICMP checks, 90-day uptime history and SSL certificate tracking across 16 agency platforms.',
      'Led the development of the Project Development and Management Information System (PDMIS); co-develop the Data Repository on Indigenous Peoples (DRIP).',
      'Led the development of the COC System and the IPS & IPO Information System; developed the IPSGSIS SSO website (2026).',
      'Technical lead and focal person for the Accounting and Budget Information System (ABIS).',
      'Conducted user training for employees on the Document Tracking System (DOTS v2).',
      'Develop, enhance and maintain other in-house information systems.',
    ],
    tags: ['Laravel', 'Inertia.js', 'React.js', 'Cloudflare API', 'MySQL', 'Tailwind CSS'],
  },
  {
    type: 'milestone', date: 'Aug 2024', icon: 'award',
    title: 'Passed the Career Service Professional Examination',
    org: 'Civil Service Commission',
  },
  {
    type: 'role', date: 'Jan 2024 – Jun 2025',
    title: 'Project Development Officer II',
    org: 'National Commission on Indigenous Peoples · ICT Division',
    location: 'Quezon City, Metro Manila', status: 'Contract of Service',
    bullets: [
      'Led the development of the Quick Response Authenticator System (QRAS) for COC confirmation.',
      'Developed and trained on the Document Tracking System (DOTS v2) built with CodeIgniter.',
      'Enhanced the Educational Assistance Information System (EAIS) to version 3.',
      'Steered ABIS requirements, CodeIgniter architecture evaluation, and deployment.',
      'Planned and ran user orientations, technical trainings and workshops; provided end-user technical support.',
      'Ran testing & QA on in-house systems; maintained documentation of configurations, procedures and troubleshooting.',
    ],
    tags: ['CodeIgniter', 'System Analysis', 'QA & UAT', 'User Training', 'Documentation'],
  },
  {
    type: 'milestone', date: '2023', icon: 'cap',
    title: 'Full-stack web development training',
    org: 'Zuitt Coding Bootcamp · Udemy',
    bullets: ['540+ hours across front-end, back-end and full-stack (MERN) development, JavaScript OOP, unit testing, C# and ASP.NET.'],
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Postman'],
  },
  {
    type: 'role', date: 'May 2018 – Dec 2022',
    title: 'Hardware & System Maintenance',
    org: 'Freelance · on-call',
    bullets: [
      'Provided on-call hardware troubleshooting, repair and preventive maintenance for client computers and peripherals.',
      'Installed, configured and maintained operating systems, software and small networks, on site and remotely.',
      'Kept clients running with fast diagnosis and clear explanations of fixes and next steps.',
    ],
    tags: ['Hardware Troubleshooting', 'System Maintenance', 'Networking'],
  },
  {
    type: 'role', date: 'May 2018 – Dec 2022',
    title: 'Crypto Trader',
    org: 'Self-employed',
    bullets: [
      'Self-directed cryptocurrency trading and market analysis, alongside beta testing a trading platform and reporting usability issues.',
    ],
    tags: ['Market Analysis', 'QA Testing'],
  },
  {
    type: 'role', date: 'Dec 2016 – Apr 2018',
    title: 'Systems Engineer',
    org: 'Calvelo Engineered Systems Corp. · Security Systems Division',
    location: 'Makati City, Metro Manila', status: 'Regular',
    bullets: [
      'Achieved 100% project completion under my supervision, resulting in customer satisfaction.',
      'Trained and mentored technicians on company projects.',
      'Delivered end-to-end analog & IP network video surveillance solutions for various industries.',
      'Deployed standalone and PC-based access control (cards, readers, keypads, biometrics, locks) integrated with management software.',
    ],
    tags: ['CCTV', 'Access Control', 'Networking', 'Security Software'],
  },
  {
    type: 'milestone', date: '2016', icon: 'cap',
    title: 'BS Computer Engineering',
    org: 'De La Salle Lipa',
    bullets: ['Thesis: Automated Fruit Picking Machine. Merit for Student Leadership and Merit of Volunteerism.'],
  },
  {
    type: 'role', date: 'Jan 2015 – Jan 2016',
    title: 'Project Support Engineer (OJT)',
    org: 'MG Exeo Network Inc.',
    bullets: [
      'Copper and fiber installation for PLDT home services.',
      'Telephone cabinet troubleshooting following strict safety protocols.',
    ],
    tags: ['Fiber Optics', 'Troubleshooting'],
  },
];

const TRAINING = [
  ['Business Intelligence Workshop using Microsoft Power BI', 'In-house · 2025'],
  ['Training of Trainers on the DICT PNPKI Digital Signature', 'In-house · 2025'],
  ['HRIS User Acceptance Testing & Training', 'In-house · 2024'],
  ['ICT Capacity Building: "Unleashing the Power of Data"', 'In-house · 2024'],
  ['Data Privacy Training', 'In-house · 2024'],
  ['Sophos Next-Gen Firewall & Ruijie Managed Switches', 'In-house · 2024'],
  ['Full-Stack Web Development (88 hrs)', 'Zuitt Coding Bootcamp · 2023'],
  ['Back-End Web Development (144 hrs)', 'Zuitt Coding Bootcamp · 2023'],
  ['Front-End Web Development (104 hrs)', 'Zuitt Coding Bootcamp · 2023'],
  ['Intro & Advanced JavaScript OOP', 'Zuitt Coding Bootcamp · 2023'],
  ['Unit Testing · MySQL for MongoDB Developers', 'Zuitt Coding Bootcamp · 2023'],
  ['Introduction to C# · Introduction to ASP.NET', 'Zuitt Coding Bootcamp · 2023'],
  ['Web Development Bootcamp (85 hrs)', 'Udemy · Dr. Angela Yu · 2023'],
];

/* CHART DATA (from the PDS L&D record and certificates) */
const CAREER = [
  { label: 'Project Support Engineer (OJT)', org: 'MG Exeo Network Inc.', start: '2015-01', end: '2016-01', kind: 'past' },
  { label: 'Systems Engineer', org: 'Calvelo Engineered Systems', start: '2016-12', end: '2018-04', kind: 'past' },
  { label: 'Crypto Trader', org: 'Self-employed', start: '2018-05', end: '2022-12', kind: 'past' },
  { label: 'Hardware & System Maintenance', org: 'Freelance · on-call', start: '2018-05', end: '2022-12', kind: 'past' },
  { label: 'Full-stack bootcamp', org: 'Zuitt Coding Bootcamp · Udemy', start: '2023-01', end: '2023-10', kind: 'training', note: '← pivot to software' },
  { label: 'Project Development Officer II', org: 'NCIP · ICT Division', start: '2024-01', end: '2025-06', kind: 'past' },
  { label: 'Information System Analyst II', org: 'NCIP · ICT Division', start: '2025-06', end: null, kind: 'current' },
];
const CAREER_MILESTONES = [
  { date: '2016-06', label: 'BS Computer Engineering', org: 'De La Salle Lipa' },
  { date: '2024-08', label: 'Career Service Professional eligibility', org: 'Civil Service Commission' },
  { date: '2026-08', label: 'CPMS · CASM · CPSCA certified', org: 'NievGen, Makati City' },
];
const TRAINING_HOURS = [
  { year: '2023', hours: 541, note: 'full-stack bootcamp', items: [['Zuitt Coding Bootcamp (10 courses)', 456], ['Udemy Web Development Bootcamp', 85]] },
  { year: '2024', hours: 88, items: [['HRIS UAT & Training', 40], ['ICT Capacity Building', 24], ['Data Privacy Training', 16], ['Sophos & Ruijie', 8]] },
  { year: '2025', hours: 52, items: [['New Employees Orientation', 16], ['Paralegal Training', 16], ['Power BI Workshop', 12], ['PNPKI Trainer Training', 4], ['DAP Productivity', 4]] },
  { year: '2026', hours: 108, note: 'PM certifications', items: [['CPMS', 60], ['CASM', 24], ['CPSCA', 24]] },
];
const DISCIPLINES = [
  { key: 'gov', label: 'Government systems', color: 'var(--c-gov)' },
  { key: 'web', label: 'Web development', color: 'var(--c-web)' },
  { key: 'eng', label: 'Engineering & IoT', color: 'var(--c-eng)' },
];
const SYSTEM_ERAS = [
  { era: '2024 – 2025', role: 'as Project Development Officer II', systems: ['DOTS v2', 'QRAS', 'EAIS v3', 'ABIS'] },
  { era: '2026', role: 'as Information System Analyst II', systems: ['NCIP-PULSE', 'DRIP', 'PDMIS', 'IPSGSIS SSO', 'COC System', 'IPS & IPO System'] },
];

/* IMPACT: real numbers from your work */
const IMPACT = [
  { value: 16, label: 'agency systems watched around the clock', note: 'by NCIP-PULSE' },
  { value: 60, suffix: 's', label: 'between health checks', note: 'HTTP, ICMP and SSL expiry' },
  { value: 90, suffix: 'd', label: 'of uptime history for every system', note: 'daily availability, one square per day' },
  { value: 10, label: 'government platforms built, enhanced or deployed', note: 'PULSE, PDMIS, DRIP, SSO, COC, IPS/IPO, DOTS v2, QRAS, EAIS v3, ABIS' },
];

const MARQUEE = [
  ['Laravel', 'PHP', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'MySQL', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Inertia.js', 'C# / ASP.NET'],
  ['Full-stack', 'Front-end', 'Back-end', 'Back-end API', 'Responsive Web App', 'Web Design', 'Git', 'GitHub', 'GitLab', 'Postman', 'Vercel', 'Heroku', 'Agile Scrum', 'Project Management'],
];

/* TESTIMONIALS: add real quotes (with permission) and the section appears.
   { quote: '…', name: 'Full Name', role: 'Position, Organization' } */
const TESTIMONIALS = [];

/* NOTES: short technical write-ups in /notes */
const NOTES = [
  {
    title: 'Building NCIP-PULSE: 60-second checks, SSL countdowns and edge analytics',
    summary: 'How we replaced manual browser refreshes with 60-second probes, 48-block uptime bars, automatic SSL expiry warnings and Cloudflare edge analytics for 16 government systems.',
    href: './notes/ncip-pulse-observability-cloudflare.html', date: 'Nov 2026', read: '7 min', tags: ['Laravel 12', 'React.js', 'Cloudflare API', 'Telemetry'],
  },
  {
    title: 'Building a multi-step form wizard with Laravel, Inertia and React',
    summary: 'One record, validation per step, no skipping ahead, and drafts that survive a closed tab, with Pest tests for the rules that matter.',
    href: './notes/multi-step-wizard-laravel-inertia.html', date: 'Oct 2026', read: '6 min', tags: ['Laravel', 'Inertia.js', 'React.js', 'Pest'],
  },
  {
    title: 'Public document links without exposing database IDs',
    summary: 'Hashids, random tokens and signed URLs compared, for verification links and QR codes on printed documents.',
    href: './notes/public-document-links-hashids.html', date: 'Oct 2026', read: '5 min', tags: ['Laravel', 'Security', 'QR Code'],
  },
];

/* FILIPINO TEXT: English is read from the page. Keys match the data-i18n attributes. */
const I18N_FIL = {
  badge: 'online · laravel × react · lungsod quezon',
  h1: 'Bumubuo ng mga sistemang <span class="text-neon">maaasahan</span>, gamit ang Laravel at React.',
  bio: 'Ako si <strong class="font-semibold text-slate-900 dark:text-ink">Raychard Atienza</strong>, Information System Analyst II at Computer Engineer. Gumagawa ako ng mga data platform, approval workflow, single sign-on at mga API sa likod ng mga ito, at tinuturuan ko ang mga taong gumagamit nito araw-araw.',
  'cta-resume': 'I-download ang Resume',
  'cta-work': 'Tingnan ang mga Gawa',
  about: 'Gumagawa ako ng software na <span class="text-neon">inaasahan ng mga tao araw-araw</span>, at hindi ako umaalis hangga\'t hindi nila ito natututunang gamitin.',
  why: 'Tahimik ang mahusay na software sa gobyerno. Napapatunayan ang isang sertipiko sa loob ng ilang segundo sa halip na ilang araw, naaaprubahan ang isang plano nang walang patong-patong na papel, at naipoproseso sa tamang oras ang tulong para sa isang estudyante. Iyan ang epektong gusto kong maibigay ng aking code.',
  'contact-title': 'Bumuo tayo ng <span class="text-neon">isang bagay na makabuluhan</span>.',
  'contact-lead': 'May proyekto, trabaho, o information system na kailangang ayusin? Magpadala ng mensahe at babalikan kita.',
  send: 'Ipadala ang mensahe',
};

/* TERMINAL "ask": prepared answers, matched by keywords */
const ANSWERS = [
  { k: ['role', 'position', 'title', 'job'], a: 'Information System Analyst II, in the ICT Division of a national government agency. I analyse what offices need, build the system, test it and train the people who use it.' },
  { k: ['stack', 'tech', 'strongest', 'framework', 'laravel', 'language', 'skills', 'tools'], a: 'Laravel is my daily driver: Laravel 12 + Inertia.js + React + Tailwind CSS on MySQL. I also build Node.js / Express APIs with MongoDB, and I test with Pest.' },
  { k: ['where', 'based', 'location', 'remote', 'hybrid', 'onsite', 'relocate'], a: 'I\'m based in Quezon City, Philippines. Happy to talk about remote, hybrid or on-site setups.' },
  { k: ['experience', 'years', 'background', 'career', 'history'], a: 'In tech since 2015: systems engineering (CCTV, access control, networks), on-call hardware and system maintenance, then full-stack development. I\'ve built public-sector platforms since 2024.' },
  { k: ['project', 'proud', 'pdmis', 'built', 'highlight', 'pulse', 'health', 'monitoring'], a: 'NCIP-PULSE: it checks 16 agency systems every 60 seconds, tracks uptime and SSL expiry, and speaks its alerts. I also led PDMIS, the COC System and the IPS & IPO system, and co-created DRIP.' },
  { k: ['why', 'public', 'government', 'motivat', 'mission'], a: 'Good public-sector software is quiet: certificates verified in seconds, plans approved without paper stacks, assistance processed on time. That\'s the impact I want my code to have.' },
  { k: ['cert', 'pm', 'project management', 'scrum', 'agile', 'qualif'], a: 'CPMS (Certified Project Management Specialist), CASM (Certified Agile Scrum Master) and CPSCA (Certified Project Scheduling and Controls Analyst), all 2026, plus Career Service Professional eligibility.' },
  { k: ['school', 'education', 'degree', 'college', 'study', 'studied'], a: 'BS Computer Engineering, De La Salle Lipa (2016), plus 540+ hours of full-stack training at Zuitt Coding Bootcamp and Udemy in 2023.' },
  { k: ['team', 'lead', 'manage', 'train', 'mentor', 'collaborat'], a: 'I work across the whole delivery: requirements with end users, development, QA and UAT, and training. I mentored technicians as a systems engineer and train employees on every system we launch.' },
  { k: ['salary', 'rate', 'pay', 'compensation', 'price'], a: 'Happy to discuss once we\'ve talked about the role. Email me at ' + 'raychardatienza@gmail.com' + '.' },
  { k: ['hire', 'available', 'availability', 'open to', 'freelance', 'contact', 'reach'], a: 'The fastest way is email (raychardatienza@gmail.com) or the contact form. Try <span class="text-cyan-300">sudo hire raychard</span>.' },
];
