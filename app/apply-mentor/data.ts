import { BookOpen, Network, Sparkles, Trophy, type LucideIcon } from "lucide-react";

export interface MentorBenefit {
  icon: LucideIcon;
  tag: string;
  title: string;
  description: string;
}

export interface MentorStep {
  title: string;
  description: string;
  step: string;
  image: string;
}

export interface MentorTestimonial {
  name: string;
  role: string;
  text: string;
  avatar: string;
}

export const EXPERTISE_OPTIONS = [
  "AI Product Management",
  "AI Business Analysis",
  "Data Science & Machine Learning",
  "Data Analytics & BI",
  "GenAI & Prompt Engineering",
  "Full Stack Development",
  "Cloud & DevOps",
] as const;

export const MENTOR_BENEFITS: MentorBenefit[] = [
  {
    icon: BookOpen,
    tag: "Share Knowledge",
    title: "Shape Future Talent",
    description:
      "Give back to the tech community by guiding the next generation of engineers, analysts, and product leaders.",
  },
  {
    icon: Network,
    tag: "Elite Network",
    title: "Exclusive Community",
    description:
      "Connect with fellow senior leaders, domain directors, and industry pioneers across global tech companies.",
  },
  {
    icon: Trophy,
    tag: "Earn Rewards",
    title: "Competitive Honorarium",
    description:
      "Get handsomely compensated for your time and expertise with transparent, high-tier hourly honorariums.",
  },
  {
    icon: Sparkles,
    tag: "Build Brand",
    title: "Thought Leadership",
    description:
      "Establish yourself as a recognized subject matter authority, keynote mentor, and hiring partner.",
  },
];

export const MENTOR_STEPS: MentorStep[] = [
  {
    title: "Apply Online",
    description:
      "Fill out the application form with your details and area of expertise.",
    step: "01",
    image: "/step_apply.png",
  },
  {
    title: "Profile Review",
    description:
      "Our team reviews your profile to match it with our curriculum requirements.",
    step: "02",
    image: "/step_review.png",
  },
  {
    title: "Discussion",
    description:
      "A brief interaction to understand your teaching style, availability, and goals.",
    step: "03",
    image: "/step_discussion.png",
  },
  {
    title: "Onboarding",
    description:
      "Welcome aboard! Get access to our resources and start mentoring.",
    step: "04",
    image: "/step_onboarding.png",
  },
];

export const MENTOR_TESTIMONIALS: MentorTestimonial[] = [
  {
    name: "Kavita Mehta",
    role: "Senior Data Scientist",
    text: "NxtGen Academy gave me a fantastic platform to share my knowledge. The students are incredibly eager to learn, and the support team handles all the logistics flawlessly.",
    avatar: "/avatar_sarah.png",
  },
  {
    name: "Rohan Deshmukh",
    role: "Cloud Architect",
    text: "I love the flexibility. I can schedule sessions around my full-time job. It's rewarding to see mentees land their dream jobs after our sessions.",
    avatar: "/avatar_mike.png",
  },
  {
    name: "Ananya Rao",
    role: "Product Manager",
    text: "The curriculum structure provided by NxtGen Academy allows me to focus purely on teaching and mentoring. A great community to be a part of.",
    avatar: "/avatar_ananya.png",
  },
];
