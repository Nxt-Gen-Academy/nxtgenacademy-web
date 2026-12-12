export interface SkillGapMilestone {
  year: number;
  x: number;
  y: number;
  label: string;
  salary: string;
  multiplier: string;
}

export const SKILL_GAP_MILESTONES: SkillGapMilestone[] = [
  {
    year: 2026,
    x: 50,
    y: 155,
    label: "Foundation & AI Workflows",
    salary: "₹12L - ₹15L",
    multiplier: "1.5X",
  },
  {
    year: 2028,
    x: 220,
    y: 125,
    label: "AI Automation & Analytics",
    salary: "₹24L - ₹28L",
    multiplier: "2.3X",
  },
  {
    year: 2030,
    x: 395,
    y: 95,
    label: "Strategic AI Implementation",
    salary: "₹38L - ₹45L",
    multiplier: "3.0X",
  },
  {
    year: 2032,
    x: 570,
    y: 65,
    label: "Enterprise AI Architecture",
    salary: "₹52L - ₹60L",
    multiplier: "3.5X",
  },
  {
    year: 2035,
    x: 745,
    y: 25,
    label: "Executive AI Leadership",
    salary: "₹75L+ CTC",
    multiplier: "4.0X",
  },
];

export const CURVE_PATH =
  "M 50,155 C 130,145 165,132 220,125 C 285,116 335,102 395,95 C 465,86 515,72 570,65 C 630,56 685,35 745,25";
export const AREA_PATH = `${CURVE_PATH} L 745,195 L 50,195 Z`;

export const CURVE_STATES = [
  CURVE_PATH,
  "M 50,156 C 130,142 165,134 220,122 C 285,118 335,98 395,97 C 465,84 515,74 570,63 C 630,58 685,33 745,25",
  "M 50,154 C 130,148 165,130 220,128 C 285,114 335,105 395,93 C 465,88 515,70 570,67 C 630,54 685,37 745,25",
  CURVE_PATH,
] as const;

export const AREA_STATES = CURVE_STATES.map(
  (path) => `${path} L 745,195 L 50,195 Z`
);
