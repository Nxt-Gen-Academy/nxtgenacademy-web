export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export const PROGRAM_LINKS: FooterLink[] = [
  { label: "Business Analytics", href: "/#programs" },
  { label: "Data Analytics", href: "/#programs" },
  { label: "Product Management", href: "/#programs" },
];

export const COMPANY_LINKS: FooterLink[] = [
  { label: "Why Us", href: "/#why" },
  { label: "Faculty", href: "/#faculty" },
  { label: "Projects", href: "/#projects" },
  { label: "Alumni", href: "/#alumni" },
];

export const FOLLOW_LINKS: FooterLink[] = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/nxtgenacademy-ai/",
    external: true,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/nxtgen.academy.ai?igsh=MThjb3NmdXB6YzNsaA==",
    external: true,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@nxtgenacademy",
    external: true,
  },
];

export const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Intellectual Property", href: "/intellectual-property" },
  { label: "Refund Policy", href: "/refund" },
];
