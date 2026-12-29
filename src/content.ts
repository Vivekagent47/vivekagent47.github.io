export type Link = { label: string; href: string };
export type Job = { role: string; company: string; period: string; location: string; bullets: string[]; intern?: boolean };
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
  emailHref: "mailto:vivekc0679@gmail.com",
  availableFrom: "mid-January 2027",
  lastDay: "15 January 2027",
  github: "https://github.com/vivekagent47",
  linkedin: "https://www.linkedin.com/in/itsvivekchauhan/",
};

export const experience: Job[] = [
  {
    role: "Software Engineer, AI & forward-deployed",
    company: "Streamingo.ai",
    period: "2025 – now",
    location: "Bangalore, India",
    bullets: [
      "Work as a forward-deployed engineer: scope AI and data problems with client teams, then design and ship end-to-end solutions for them.",
      "Built an AI agent system with LangChain and LangGraph that automates proof-of-concept model creation: data gathering, human-in-the-loop labelling, and model fine-tuning for inference.",
      "Built and shipped an MCP (Model Context Protocol) server that brings Streamingo’s video and image anonymization into Claude and ChatGPT as a Claude plugin and an OpenAI app, live with active users.",
      "Cut data infrastructure cost by 80% with a real-time data pipeline from MongoDB to BigQuery using Airbyte, Airflow and dbt, turning raw and LLM output into structured data models.",
      "Built analytics dashboards with configurable metrics for customer reporting on the pipeline’s data models.",
      "Built end-to-end software for an AI video analytics platform that analyses human behaviour in video, reducing manual processing time by 40%.",
      "Develop daily with Claude Code (agentic coding), with every change reviewed before merging.",
    ],
  },
  {
    role: "Full-Stack Developer",
    company: "Chatdaddy",
    period: "2023 – 2024",
    location: "Hong Kong (Remote)",
    bullets: [
      "Built a marketing CRM and visual journey builder (triggers, conditions, actions) in TypeScript, Node.js and React, used by about 10,000 businesses.",
      "Delivered omnichannel marketing automation across WhatsApp, email, SMS, Instagram and Messenger, about 100K messages a day.",
      "Built customer segmentation for targeted WhatsApp marketing campaigns.",
      "Added WhatsApp-style full-text message search to the customer support chat app with Elasticsearch.",
      "Owned root-cause debugging of production issues across front end and back end.",
    ],
  },
  {
    role: "Full-Stack Developer",
    company: "Console",
    period: "2022 – 2023",
    location: "Gurugram, India",
    bullets: [
      "Built a Mixpanel-style product analytics system in ClickHouse, ingesting about 50K events a day from Shopify and WooCommerce stores, with dashboards that filter users by behaviour.",
      "Integrated the WhatsApp Business and Facebook APIs, raising customer engagement by 20%.",
      "Built e-commerce analytics on Shopify and third-party API traffic.",
    ],
  },
  {
    role: "Front-end Developer Intern",
    company: "SenseHawk",
    intern: true,
    period: "2022",
    location: "",
    bullets: ["REST API data transfer and FusionCharts data visualizations."],
  },
  {
    role: "Intern",
    company: "Indywise",
    intern: true,
    period: "2021",
    location: "",
    bullets: ["Built a React and TypeScript web app with unit testing."],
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
    title: "Lusor Pinterest skill",
    featured: true,
    blurb:
      "Agent skill for Lusor’s open-source phone-automation agent: navigation, search, save, share and comment flows for Pinterest on a real Android phone, with 4/4 passing agent runs and documented failure modes. Merged upstream.",
    stack: ["Lusor", "Android", "AI agents"],
    links: [{ label: "PR", href: "https://github.com/lusor-ai/lusor/pull/104" }],
  },
  {
    title: "Discount Cup",
    blurb:
      "Dynamic pricing that adjusts discounts to the purchasing power of each customer’s country, with customizable promo banners for storefronts.",
    stack: ["Next.js", "Tailwind CSS", "REST API", "PostgreSQL"],
    links: [{ label: "Source", href: "https://github.com/Vivekagent47/discount-cup" }],
  },
  {
    title: "Coviz",
    blurb: "COVID-19 tracker with real-time case updates and interactive visualizations of global and local trends.",
    stack: ["React", "Redux", "D3.js"],
    links: [{ label: "Source", href: "https://github.com/Vivekagent47/coviz" }],
  },
];

export const skills: { group: string; items: string }[] = [
  { group: "Languages", items: "Python, Go, TypeScript, JavaScript, SQL" },
  { group: "Backend", items: "FastAPI, Django, Node.js, NestJS, Express.js, Celery, RabbitMQ, REST APIs, Microservices" },
  { group: "Data", items: "PostgreSQL, MongoDB, Redis, Kafka, BigQuery, ClickHouse, Elasticsearch, Airflow, dbt, Airbyte" },
  { group: "Cloud & DevOps", items: "AWS (EC2, RDS, S3, Lambda, ECS), GCP, Docker, Kubernetes, Helm, GitHub Actions" },
  { group: "AI", items: "LangChain, LangGraph, MCP, RAG, AI Agents, Claude Code" },
  { group: "AI evals", items: "Langfuse, LangSmith — evals, tracing and monitoring for LLM apps" },
  { group: "Frontend", items: "React, Next.js, TypeScript, GraphQL, TanStack Query, Angular, Vue.js" },
];

export const education = {
  degree: "B.Tech in Computer Science",
  school: "Dr. A.P.J. Abdul Kalam Technical University",
  period: "2018 – 2022",
  note: "CGPA 8.20",
};
