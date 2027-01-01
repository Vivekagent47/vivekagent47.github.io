export type Link = { label: string; href: string };
export type Bullet = string | { lead: string; text: string };
export type Highlight = { value: string; label: string };
export type Job = {
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: Bullet[];
  stack?: string[];
  intern?: boolean;
};
export type Project = {
  title: string;
  period?: string;
  blurb: string;
  stack: string[];
  links: Link[];
  featured?: boolean;
};

export const profile = {
  name: "Vivek Chauhan",
  title: "Full-stack, data & AI engineer",
  location: "India",
  status: "Open to full-stack, data & AI roles · India, remote, or worldwide (visa sponsorship)",
  about: [
    "I’m a software engineer with nearly five years of experience. I build full products: React and TypeScript UIs, backend APIs, data pipelines, and AI agents that run in production.",
    "At Streamingo.ai, I sit with client teams and build the AI tools they need: MCP integrations for Claude and ChatGPT, LangGraph agent workflows, and the BigQuery pipelines behind them. Before that, I built a marketing CRM and visual journey builder used by about 10,000 businesses at Chatdaddy, and analytics dashboards at Console.",
    "Debugging is my strongest skill. I trace problems to the root cause instead of patching symptoms. On the side, I build open-source tools, including dstream, a webhook gateway in Go.",
  ],
  highlights: [
    { value: "~5 yrs", label: "Full-stack, data & AI" },
    { value: "80%", label: "Data infra cost cut" },
    { value: "<1s", label: "API latency on ~1B rows" },
    { value: "10K+", label: "Businesses on CRM & UI" },
  ] satisfies Highlight[],
  resume: "/resume.pdf",
  email: "vivekc0679@gmail.com",
  emailHref: "mailto:vivekc0679@gmail.com",
  github: "https://github.com/vivekagent47",
  linkedin: "https://www.linkedin.com/in/itsvivekchauhan/",
};

export const experience: Job[] = [
  {
    role: "Software Engineer, AI & forward-deployed",
    company: "Streamingo.ai",
    period: "Jan 2025 – now",
    location: "Bangalore, India",
    bullets: [
      {
        lead: "Cut data infrastructure cost by 80%",
        text: "with a real-time MongoDB-to-BigQuery pipeline (Airbyte, Airflow, dbt) that turns raw and LLM output into structured tables for analytics.",
      },
      {
        lead: "Kept API responses under 1 second",
        text: "for interactive dashboards with client, date-range, and demographic filters, KPIs, and configurable metrics, querying about 1B BigQuery rows per project.",
      },
      {
        lead: "Shipped Claude & ChatGPT integrations",
        text: "with an MCP server that brings Streamingo’s video and image anonymization into both apps as a plugin. Both are live with active users.",
      },
      {
        lead: "Automated PoC model creation",
        text: "with a LangChain and LangGraph agent system that gathers training data, runs human-in-the-loop labeling, and fine-tunes models.",
      },
      {
        lead: "Built production Python services",
        text: "using FastAPI on AWS (RDS PostgreSQL, EC2), with Celery workers and RabbitMQ handling background processing.",
      },
      {
        lead: "Built an AI video analytics platform",
        text: "that analyzes human behavior in video, reducing manual processing time by 40%.",
      },
      {
        lead: "Mentor junior developers",
        text: "through code reviews, onboarding, and guided debugging.",
      },
    ],
    stack: ["Python", "FastAPI", "LangChain", "LangGraph", "MCP", "BigQuery", "Airflow", "dbt", "Airbyte", "PostgreSQL", "Celery", "RabbitMQ", "AWS"],
  },
  {
    role: "Full-Stack Developer",
    company: "Chatdaddy",
    period: "Jul 2023 – Dec 2024",
    location: "Hong Kong (Remote)",
    bullets: [
      {
        lead: "Built a visual journey builder & marketing CRM",
        text: "(triggers, conditions, actions) in React, TypeScript, and Node.js, used by about 10,000 businesses.",
      },
      {
        lead: "Supported ~100K messages a day",
        text: "with customer segmentation across WhatsApp (90%), email, SMS, Instagram, and Messenger.",
      },
      {
        lead: "Added WhatsApp-style message search",
        text: "to the customer-support chat app using Elasticsearch.",
      },
      {
        lead: "Debugged production issues",
        text: "in the CRM and journey builder down to their root causes and shipped the fixes.",
      },
    ],
    stack: ["React", "TypeScript", "Node.js", "Elasticsearch"],
  },
  {
    role: "Full-Stack Developer",
    company: "Console",
    period: "Apr 2022 – Jun 2023",
    location: "Gurugram, India",
    bullets: [
      {
        lead: "Built a Mixpanel-style analytics dashboard",
        text: "ingesting ~50K events/day from Shopify and WooCommerce stores into ClickHouse to track user behavior, top searches, and clicks.",
      },
      {
        lead: "Mapped anonymous events to identified users",
        text: "at login or offer claim, so clients could run targeted marketing.",
      },
      {
        lead: "Raised customer engagement by 20%",
        text: "by integrating the WhatsApp Business and Facebook APIs.",
      },
    ],
    stack: ["ClickHouse", "Shopify", "WooCommerce", "WhatsApp API", "Facebook API"],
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
    period: "2026 – now",
    featured: true,
    blurb:
      "Open-source webhook gateway for multi-tenant SaaS apps, sustaining 1,000 req/s on a single M1 Pro laptop in Docker with a Lua-atomic Redis queue. Includes rate limits, retries with dead-lettering, CEL filters, JavaScript transforms, SSRF guards, RBAC, OIDC SSO, and usage quotas, plus 41K lines of tests, OpenTelemetry and Prometheus observability, and a Helm chart.",
    stack: ["Go", "PostgreSQL", "Redis", "React", "Kubernetes"],
    links: [{ label: "GitHub source", href: "https://github.com/vivekagent47/dstream" }],
  },
  {
    title: "Batwara",
    period: "2026 – now",
    featured: true,
    blurb:
      "Open-source expense-splitting app (like Splitwise) with group and friend ledgers and four split modes: equal, exact, percentage, and shares. Money is stored in integer minor units to avoid rounding errors, and settlements pay down the oldest balances first with auditable allocations.",
    stack: ["TypeScript", "TanStack Start", "Drizzle ORM", "PostgreSQL"],
    links: [{ label: "GitHub source", href: "https://github.com/vivekagent47/batwara" }],
  },
  {
    title: "Lusor Pinterest skill",
    period: "2026",
    featured: true,
    blurb:
      "Agent skill for Lusor’s open-source phone-automation agent, merged upstream. Covers navigation, search, save, share, and comment flows for Pinterest on a real Android phone, with 4/4 passing runs and documented failure modes.",
    stack: ["Lusor", "Android", "AI agents"],
    links: [{ label: "Merged PR", href: "https://github.com/lusor-ai/lusor/pull/104" }],
  },
  {
    title: "Discount Cup",
    blurb:
      "Dynamic storefront pricing that adjusts discounts to each customer’s country purchasing power, with customizable promo banners.",
    stack: ["Next.js", "Tailwind CSS", "REST API", "PostgreSQL"],
    links: [{ label: "GitHub source", href: "https://github.com/Vivekagent47/discount-cup" }],
  },
  {
    title: "Coviz",
    blurb: "COVID-19 tracker with real-time case updates and interactive visualizations of global and local trends.",
    stack: ["React", "Redux", "D3.js"],
    links: [{ label: "GitHub source", href: "https://github.com/Vivekagent47/coviz" }],
  },
];

export const skills: { group: string; items: string }[] = [
  { group: "Languages", items: "TypeScript, JavaScript, Python, Go, SQL" },
  { group: "Frontend", items: "React, Next.js, TanStack Start, TanStack Query, Tailwind CSS, HTML/CSS, Accessibility (WCAG), GraphQL, Angular, Vue.js" },
  { group: "Backend", items: "FastAPI, Node.js, NestJS, Express.js, Django, Celery, RabbitMQ, REST APIs, Microservices" },
  { group: "Data & pipelines", items: "PostgreSQL, BigQuery, ClickHouse, Redis, MongoDB, Elasticsearch, Kafka, Airflow, dbt, Airbyte" },
  { group: "AI", items: "LangChain, LangGraph, MCP, RAG, AI Agents, Claude Code" },
  { group: "Cloud & DevOps", items: "AWS (EC2, RDS, S3, Lambda, ECS), GCP, Docker, Kubernetes, Helm, GitHub Actions" },
  { group: "AI evals", items: "Langfuse, LangSmith (evals, tracing, and monitoring for LLM apps)" },
];

export const education = {
  degree: "B.Tech in Computer Science",
  school: "Dr. A.P.J. Abdul Kalam Technical University",
  period: "2018 – 2022",
  note: "CGPA 8.20",
};
