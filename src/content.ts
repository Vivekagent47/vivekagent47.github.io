export type Link = { label: string; href: string };
export type Job = { role: string; company: string; period: string; location: string; bullets: string[] };
export type Project = { title: string; blurb: string; stack: string[]; links: Link[]; featured?: boolean };

export const profile = {
  name: "Vivek Chauhan",
  title: "AI, backend & data engineer",
  location: "Gurugram, India",
  about: [
    "I’m a software engineer in Gurugram. At Streamingo.ai I work as a forward-deployed engineer: I sit with clients, understand the problem they actually have, and build the solution with them — lately that’s mostly AI agents, along with the backend services and data pipelines behind them.",
    "Recent work includes a LangGraph agent system that builds proof-of-concept models end to end — gathering data, labeling it with human review and training it — a real-time pipeline into BigQuery that cut data infrastructure cost by 80%, and an MCP server that brings our video anonymization into Claude and ChatGPT.",
    "Before that I built a marketing CRM at Chatdaddy and a product-analytics system at Console. On the side I build open-source tools: a webhook gateway in Go and an expense-splitting app in TypeScript.",
  ],
  resume: "/resume.pdf",
  email: "vivekc0679@gmail.com",
  // Opens Gmail compose in the browser instead of the OS mail app.
  emailHref: "https://mail.google.com/mail/?view=cm&fs=1&to=vivekc0679@gmail.com",
  github: "https://github.com/vivekagent47",
  linkedin: "https://www.linkedin.com/in/itsvivekchauhan/",
  instagram: "https://www.instagram.com/itsag3nt47/",
};

export const experience: Job[] = [
  {
    role: "Software Engineer",
    company: "Streamingo.ai",
    period: "2025 – now",
    location: "Bangalore, India",
    bullets: [
      "Work with clients as a forward-deployed engineer: scope the problem with their team, then design and ship the solution end to end.",
      "Automated proof-of-concept model creation with a LangChain and LangGraph agent system that gathers training data, labels it with human-in-the-loop review, and trains models for inference.",
      "Cut data infrastructure cost by 80% with a real-time pipeline from MongoDB to BigQuery (Airbyte, Airflow, dbt) that turns raw and LLM output data into structured data models.",
      "Shipped an MCP server that brings Streamingo’s video and image anonymization into Claude and ChatGPT as a Claude plugin and an OpenAI app, now live with active users.",
    ],
  },
  {
    role: "Full-Stack Developer",
    company: "Chatdaddy",
    period: "2023 – 2024",
    location: "Hong Kong (Remote)",
    bullets: [
      "Supported about 10K businesses sending 100K messages a day across WhatsApp, email, SMS, Instagram, and Messenger by building a marketing CRM and journey builder in TypeScript, Node.js, and React.",
      "Added WhatsApp-style full-text message search to the customer-support chat app using Elasticsearch.",
    ],
  },
  {
    role: "Full-Stack Developer",
    company: "Console",
    period: "2022 – 2023",
    location: "Gurugram, India",
    bullets: [
      "Built a Mixpanel-style analytics system ingesting about 50K events a day from clients’ Shopify and WooCommerce stores into ClickHouse, with dashboards to filter users by behavior.",
      "Increased customer engagement by 20% by integrating WhatsApp and Facebook APIs into the platform.",
    ],
  },
];

export const projects: Project[] = [
  {
    title: "dstream",
    featured: true,
    blurb:
      "Open-source webhook gateway in Go that sustained 1,000 req/s on a single laptop, using a Lua-atomic Redis queue for fair, at-least-once delivery per tenant. Rate limits, retries with dead-lettering, CEL filters, RBAC, and OIDC SSO make it safe for multi-tenant use.",
    stack: ["Go", "PostgreSQL", "Redis", "React", "Kubernetes"],
    links: [{ label: "Source", href: "https://github.com/vivekagent47/dstream" }],
  },
  {
    title: "Batwara",
    featured: true,
    blurb:
      "Open-source expense-splitting app with group and friend ledgers, four split modes, and money stored in integer minor units to avoid rounding errors. Its settlement engine applies payments to the oldest balances first, with auditable allocations.",
    stack: ["TypeScript", "TanStack Start", "Drizzle ORM", "PostgreSQL"],
    links: [{ label: "Source", href: "https://github.com/vivekagent47/batwara" }],
  },
  {
    title: "Discount Cup",
    blurb:
      "Dynamic pricing that adjusts discounts to the purchasing power of each customer’s country, with customizable promo banners for storefronts.",
    stack: ["Next.js", "Tailwind CSS", "REST API", "PostgreSQL"],
    links: [{ label: "Live site", href: "https://discount-cup.vercel.app/" }],
  },
  {
    title: "Clear Mark",
    blurb:
      "Plagiarism report that shows the share of copied content and highlights the flagged sections of a document.",
    stack: ["Next.js", "Tailwind CSS", "REST API", "PostgreSQL"],
    links: [{ label: "Live site", href: "https://clear-mark.vercel.app/" }],
  },
  {
    title: "Coviz",
    blurb: "COVID-19 tracker with real-time case updates and interactive visualizations of global and local trends.",
    stack: ["React", "Redux", "D3.js"],
    links: [{ label: "Live site", href: "https://vivekagent47coviz.netlify.app/" }],
  },
  {
    title: "Typer",
    blurb: "Typing speed test with instant feedback on words per minute and accuracy.",
    stack: ["jQuery", "HTML", "CSS"],
    links: [{ label: "Live site", href: "https://vivekagent47.github.io/typingSpeed/" }],
  },
];

export const skills: { group: string; items: string }[] = [
  { group: "Languages", items: "Python, Go, TypeScript, JavaScript, SQL" },
  { group: "Backend", items: "FastAPI, Django, Node.js, NestJS, Express.js, Celery, RabbitMQ, REST APIs, Microservices" },
  { group: "Data", items: "PostgreSQL, MongoDB, Redis, Kafka, BigQuery, ClickHouse, Elasticsearch, Airflow, dbt, Airbyte" },
  { group: "Cloud & DevOps", items: "AWS (EC2, RDS, S3, Lambda, ECS), GCP, Docker, Kubernetes, Helm, GitHub Actions" },
  { group: "AI", items: "LangChain, LangGraph, MCP, RAG, AI Agents, Claude Code" },
  { group: "AI evals", items: "Langfuse, LangSmith — evals, tracing and monitoring for LLM apps" },
  { group: "Frontend", items: "React, Angular, Vue.js" },
];

export const education = {
  degree: "B.Tech in Computer Science",
  school: "Dr. A.P.J. Abdul Kalam Technical University",
  period: "2018 – 2022",
  note: "CGPA 8.20",
};
