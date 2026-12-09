export type DashboardSectionId =
  | "dashboard"
  | "assessment"
  | "reports"
  | "chat"
  | "roadmaps"
  | "mentors"
  | "courses"
  | "settings";

export interface AssessmentState {
  education: string;
  currentRole: string;
  industry: string;
  customIndustry?: string;
  skills: string[];
  interests: string[];
  targetCareer: string;
  learningHours: string;
  timeline: string;
  learningStyle: string;
  careerGoalNote: string;
}

export const DEFAULT_ASSESSMENT: AssessmentState = {
  education: "B.Tech / B.E.",
  currentRole: "Business Operations / Analyst",
  industry: "Technology / SaaS",
  customIndustry: "",
  skills: ["SQL", "Excel / Spreadsheets", "Communication"],
  interests: ["AI Product Management", "Data & Insights", "Product Strategy"],
  targetCareer: "AI Product Manager",
  learningHours: "5 – 10 hours per week",
  timeline: "Within 6 – 12 months",
  learningStyle: "Live Cohort + Real Portfolio Projects",
  careerGoalNote: "",
};

export const WEEKLY_STUDY_DATA = [
  { day: "Mon", hours: 1.8, label: "1.8 hrs" },
  { day: "Tue", hours: 1.4, label: "1.4 hrs" },
  { day: "Wed", hours: 2.3, label: "2.3 hrs" },
  { day: "Thu", hours: 3.4, label: "3.4 hrs", peak: true },
  { day: "Fri", hours: 2.5, label: "2.5 hrs" },
  { day: "Sat", hours: 2.1, label: "2.1 hrs" },
  { day: "Sun", hours: 1.2, label: "1.2 hrs" },
];

export const MENTORS_LIST = [
  {
    name: "Ananya Sharma",
    role: "Lead AI PM • Razorpay",
    email: "ananya@nxtgenacademy.co.in",
    avatar: "/avatar_ananya.png",
  },
  {
    name: "Vikram Mehta",
    role: "Principal Data Architect • Uber",
    email: "vikram@nxtgenacademy.co.in",
    avatar: "/avatar_mike.png",
  },
  {
    name: "Sarah Kapoor",
    role: "Senior BA Manager • Deloitte",
    email: "sarah@nxtgenacademy.co.in",
    avatar: "/avatar_sarah.png",
  },
  {
    name: "Rohan Deshmukh",
    role: "Staff Forward Deployed Eng.",
    email: "rohan@nxtgenacademy.co.in",
    avatar: "/avatar_mike.png",
  },
];

export const MODULE_TRACKER_ITEMS = [
  {
    name: "AI Product Strategy & PRDs",
    track: "AI Product Management",
    progress: 82,
    startDate: "Nov 12, 2026",
    mentor: "Ananya Sharma",
    status: "In Progress" as const,
    duration: "6 weeks",
  },
  {
    name: "SQL & Analytical Problem Solving",
    track: "Data Analytics",
    progress: 100,
    startDate: "Oct 20, 2026",
    mentor: "Vikram Mehta",
    status: "Completed" as const,
    duration: "4 weeks",
  },
  {
    name: "Business Case & Stakeholder Modeling",
    track: "Business Analysis",
    progress: 58,
    startDate: "Nov 28, 2026",
    mentor: "Sarah Kapoor",
    status: "In Progress" as const,
    duration: "5 weeks",
  },
];

export const EDUCATION_OPTIONS = [
  "B.Tech / B.E.",
  "B.Sc. / B.Com / BBA",
  "B.Sc. Nursing / Healthcare",
  "MBA / PGDM",
  "M.Tech / M.Sc. / MCA",
  "Other Graduate / Postgraduate",
];

export const ROLE_OPTIONS = [
  "Student / Final Year",
  "Business Operations / Analyst",
  "Software Engineer / Developer",
  "Sales / Marketing / Support",
  "Staff Nurse / Healthcare Professional",
  "Non-Tech / Career Switcher",
];

export const INDUSTRY_OPTIONS = [
  "Technology / SaaS",
  "Healthcare / Hospitals",
  "FinTech / Banking",
  "E-commerce / Retail",
  "Consulting / Services",
  "Education",
  "Others",
];

export const SKILL_OPTIONS = [
  "SQL",
  "Python",
  "Excel / Spreadsheets",
  "Power BI / Tableau",
  "Product Thinking",
  "Communication",
  "Teamwork",
  "Data Storytelling",
  "Prompt Engineering",
];

export const INTEREST_OPTIONS = [
  "AI Product Management",
  "Data & Insights",
  "Business Analytics",
  "Forward Deployed Engineering",
  "Product Strategy",
  "Healthcare Analytics",
  "LLM Applications",
];

export const TARGET_CAREER_OPTIONS = [
  "AI Product Manager",
  "Business Analyst",
  "Data Analyst",
  "Forward Deployed Engineer",
  "Healthcare Business Analyst",
];

export const LEARNING_HOURS_OPTIONS = [
  "Less than 5 hours per week",
  "5 – 10 hours per week",
  "10 – 15 hours per week",
  "15+ hours per week (Intensive)",
];

export const TIMELINE_OPTIONS = [
  "Within 3 months",
  "Within 3 – 6 months",
  "Within 6 – 12 months",
  "12+ months (Long-term)",
];

export const LEARNING_STYLE_OPTIONS = [
  "Live Cohort + Real Portfolio Projects",
  "1:1 Mentorship + Case Studies",
  "Hands-on Capstone Driven",
];
