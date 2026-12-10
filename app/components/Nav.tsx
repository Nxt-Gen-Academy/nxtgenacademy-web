"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useAuthSession } from "@/lib/use-auth-session";

export default function Nav() {
  const { data: session } = useAuthSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Simple active section tracking
      const sections = ["programs", "why", "projects", "alumni", "faq"];
      let current = "";
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            current = section;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/#programs", label: "Programs" },
    { href: "/#why", label: "Why Us" },
    { href: "/#projects", label: "Projects" },
    { href: "/#alumni", label: "Alumni" },
    { href: "/#faq", label: "FAQ" },
  ];

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${isScrolled ? "pt-1.5" : "pt-2.5"}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className={`transition-all duration-300 rounded-2xl px-4 sm:px-5 py-2 flex items-center justify-between border ${
            isScrolled 
              ? "bg-background/85 backdrop-blur-xl border-border shadow-sm text-foreground" 
              : "bg-[#000a20]/75 backdrop-blur-md border-white/10 shadow-xs text-white"
          }`}>
            <Link href="/" className="flex items-center gap-2 group">
              <div className="rounded-lg grid place-items-center transition-all duration-300 group-hover:scale-105">
                <Image
                  src="/logo.png"
                  alt="logo"
                  width={44}
                  height={44}
                  priority
                  className={`transition-all duration-300 object-contain rounded-lg ${isScrolled ? "h-8 w-auto sm:h-8.5" : "h-9 w-auto sm:h-10"}`}
                />
              </div>
            </Link>
            
            <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.split('#')[1];
                return (
                  <Link 
                    key={link.href}
                    href={link.href} 
                    className={`nav-link-underline transition-colors ${
                      isScrolled
                        ? isActive ? "text-foreground active font-semibold" : "text-muted-foreground hover:text-foreground"
                        : isActive ? "text-white active font-semibold" : "text-blue-100/80 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  href="/apply-mentor"
                  className={`${buttonVariants({ variant: "ghost" })} rounded-xl px-4 py-2 h-auto text-sm font-medium transition-all ${
                    isScrolled
                      ? "text-muted-foreground hover:text-foreground hover:bg-muted"
                      : "text-blue-100/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Apply as Mentor
                </Link>
                {session?.user ? (
                  <Link
                    href="/dashboard"
                    className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium border transition-all ${
                      isScrolled
                        ? "border-border/80 bg-background text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary"
                        : "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                      isScrolled
                        ? "text-foreground hover:text-foreground hover:bg-muted"
                        : "text-white/90 hover:text-white hover:bg-white/15"
                    }`}
                  >
                    Login
                  </Link>
                )}
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("open-signup-dialog"))}
                  className={`${buttonVariants()} rounded-xl bg-primary text-primary-foreground px-4.5 py-2 h-auto text-sm font-semibold hover:bg-primary/90 shadow-md shadow-primary/30 transition-all group/button border-0 cursor-pointer`}
                >
                  Apply{" "}
                  <ArrowUpRight className="h-4 w-4 ml-1 group-hover/button:rotate-45 transition-transform" />
                </button>
              </div>
              
              <button 
                className={`lg:hidden p-2 transition-colors ${isScrolled ? "text-foreground" : "text-white"}`}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-background/95 backdrop-blur-md pt-24 px-6 lg:hidden">
          <nav className="flex flex-col gap-6 text-lg font-medium">
            {session?.user && (
              <Link 
                href="/dashboard" 
                className="border-b border-border/50 pb-4 text-primary font-semibold hover:text-primary-foreground transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Go to Dashboard
              </Link>
            )}
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                className="border-b border-border/50 pb-4 text-foreground/80 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link 
              href="/apply-mentor" 
              className="border-b border-border/50 pb-4 text-foreground/80 hover:text-primary transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Apply as Mentor
            </Link>
            {!session?.user && (
              <Link
                href="/login"
                className="border-b border-border/50 pb-4 text-foreground/80 hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
            )}
            <button
              className={`${buttonVariants({ size: "lg" })} mt-4 w-full rounded-xl cursor-pointer`}
              onClick={() => {
                setIsMobileMenuOpen(false);
                window.dispatchEvent(new CustomEvent("open-signup-dialog"));
              }}
            >
              Apply Now
            </button>
          </nav>
        </div>
      )}
    </>
  );
}
