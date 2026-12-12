import Link from "next/link";
import type { FooterLink } from "./data";

interface FooterLinkColumnProps {
  title: string;
  links: FooterLink[];
  textSizeClass?: string;
}

export default function FooterLinkColumn({
  title,
  links,
  textSizeClass = "text-sm",
}: FooterLinkColumnProps) {
  return (
    <div>
      <h4 className="text-xs font-mono uppercase tracking-wider text-white/80 mb-4 font-semibold">
        {title}
      </h4>
      <ul className={`space-y-3 text-white ${textSizeClass}`}>
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white/80 hover:underline transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                href={link.href}
                className="hover:text-white/80 hover:underline transition-colors"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
