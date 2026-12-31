// Everything the card says about you lives here.
// A project's `object` is the 3D shape shown next to it (see shapes.js).

export const profile = {
  name: "Aziz Tarchoun",
  role: "Software Tester at DNEXT Intelligence SA",
  school: "Horizon School of Digital Technologies",
  location: "Khzema, Sousse, Tunisia",
  email: "aziz.tarchoun04@gmail.com",
  website: "https://aziztarchoun.github.io/portfolio/",
  linkedin: "https://www.linkedin.com/in/aziz-tarchoun-1676b0216/",
  github: "https://github.com/aziztarchoun",
  githubUser: "aziztarchoun",
  tagline: "An enthusiastic explorer of… well, pretty much anything interesting.",
  summary:
    "Software tester at DNEXT Intelligence and software engineering student, with a degree in business intelligence. I also build web apps, AI agents and data pipelines.",
};

export const projects = [
  {
    name: "T3adi?",
    object: "pin",
    kind: "Community map, 2026",
    description:
      "An open-source map for reporting dangerous roads in Tunisia: flooding, potholes, blocked roads. Reports fade out as they get stale.",
    stack: ["TypeScript", "React", "MapLibre", "Express", "PostGIS", "Docker"],
    link: "https://github.com/aziztarchoun/T3adi",
  },
  {
    name: "AgriNova",
    object: "sprout",
    kind: "Learning + shop, 2026",
    description:
      "A hydroponics platform that brings together expert-led courses, an equipment shop and consultations.",
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "NextAuth", "Stripe"],
    link: null,
  },
  {
    name: "Portfolio",
    object: "prompt",
    kind: "Website, 2026",
    description: "The website version of this card, with a 3D ASCII viewer and its own terminal.",
    stack: ["React", "Vite", "Canvas"],
    link: "https://aziztarchoun.github.io/portfolio/",
  },
];

export const experience = [
  {
    period: "Oct 2026 – Present",
    title: "Software Tester",
    company: "DNEXT Intelligence SA, Sousse",
    tasks: [],
  },
  {
    period: "Feb 2026 – Jun 2026",
    title: "Graduation Project Intern",
    company: "Proxym Group, Sousse, hybrid",
    tasks: [
      "Built an AI-powered platform that helps keep inventory at the right level.",
      "Developed AI agents with Python and LangGraph to forecast demand.",
      "Built the data pipeline, the React dashboards and the backend behind them.",
    ],
  },
  {
    period: "Aug 2025",
    title: "Software Development Intern",
    company: "TeamDev, Sousse, hybrid",
    tasks: ["Developed full-stack features with Angular and NestJS in an Agile team."],
  },
  {
    period: "Jun 2025 – Sep 2025",
    title: "IT Network Technician",
    company: "WIN WIN IT, Sousse",
    tasks: ["Maintained the network and equipment, and supported users."],
  },
  {
    period: "Dec 2023 – Mar 2024",
    title: "Freelance Web Developer",
    company: "Self-employed, remote",
    tasks: ["Delivered small web projects in React."],
  },
];

export const education = [
  {
    period: "Sep 2026 – Jun 2029",
    title: "Engineering degree in Software Engineering",
    school: "Horizon School of Digital Technologies",
  },
  {
    period: "Oct 2023 – Jun 2026",
    title: "Bachelor's degree in Business Intelligence",
    school: "Higher Institute of Management of Sousse",
  },
];

export const certifications = [
  { title: "Claude Code 101", issuer: "Anthropic, Dec 2026" },
  { title: "Building LLM Applications With Prompt Engineering", issuer: "NVIDIA, Mar 2026" },
];

export const skills = {
  Languages: ["JavaScript", "TypeScript", "Python", "SQL", "HTML5", "CSS3"],
  Frameworks: ["React", "Next.js", "Angular", "NestJS", "LangGraph", "Bootstrap"],
  Tools: ["Git", "Docker", "PostgreSQL", "Prisma", "GraphQL", "Power BI"],
  "IT support": ["Network installation", "Infrastructure", "Troubleshooting"],
};
