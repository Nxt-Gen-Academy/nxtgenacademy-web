export interface GoalData {
  prog: string;
  mo: number;
  skills: string;
  proj: string;
  out: string;
}

export const CURRENT_ROLES = [
  "Business Analyst",
  "Software Developer",
  "QA / Test Engineer",
  "Data Analyst",
  "Project Manager",
  "Operations Executive",
  "Fresher / Student",
] as const;

export const GOALS: Record<string, GoalData> = {
  "AI Business Analyst": {
    prog: "AI Business Analyst",
    mo: 4,
    skills: "AI Tools, Requirement Analysis, Process Automation, Data Insights",
    proj: "BankMate AI, Support Assistant AI, Process Automation",
    out: "AI Business Analyst, Product Analyst, Business Systems Analyst",
  },
  "AI Product Manager": {
    prog: "AI Product Management",
    mo: 5,
    skills: "Product Strategy, LLM Capabilities, Prompt Design, Roadmapping, Metrics",
    proj: "AI Copilot PRD, Feature Prioritization Board, Launch Plan",
    out: "AI Product Manager, Associate PM, Product Owner",
  },
  "AI Engineer": {
    prog: "Applied AI Engineering",
    mo: 6,
    skills: "Python, LLM APIs, RAG, Agents, Deployment",
    proj: "RAG Chatbot, Agent Workflow, Model Evaluation Suite",
    out: "AI Engineer, ML Engineer, LLM Developer",
  },
  "Data / AI Analyst": {
    prog: "AI-Powered Data Analytics",
    mo: 4,
    skills: "SQL, Python, Dashboards, Generative AI for Analysis, Storytelling",
    proj: "Sales Insights Dashboard, Churn Predictor, Auto-Reporting Bot",
    out: "AI Data Analyst, Analytics Engineer, BI Specialist",
  },
  "AI QA Engineer": {
    prog: "AI Test Automation",
    mo: 3,
    skills: "Test Automation, AI Test Generation, LLM Evaluation, CI Pipelines",
    proj: "Self-healing Test Suite, LLM Eval Harness",
    out: "AI QA Engineer, SDET, Quality Automation Lead",
  },
};

export const PAY: Record<string, [number, number][]> = {
  "AI Business Analyst": [
    [6, 10],
    [11, 17],
    [18, 27],
  ],
  "AI Product Manager": [
    [8, 13],
    [14, 22],
    [24, 38],
  ],
  "AI Engineer": [
    [9, 14],
    [16, 26],
    [26, 45],
  ],
  "Data / AI Analyst": [
    [7, 11],
    [12, 19],
    [19, 30],
  ],
  "AI QA Engineer": [
    [6, 10],
    [11, 17],
    [17, 26],
  ],
};

export const TODAY = [3.5, 7, 12] as const;

export const EXPERIENCE_LABELS = ["0 – 2 Years", "3 – 5 Years", "5+ Years"] as const;

export const EXPERIENCE_NOTES = [
  "Start with fundamentals and build your first portfolio fast.",
  "Leverage your experience: focus on applied projects and tools.",
  "Fast-track track: leadership-ready projects and strategy focus.",
] as const;

export const MONTH_OFFSETS = [0, -1, -1] as const;
