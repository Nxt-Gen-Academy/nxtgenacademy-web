"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  FileText,
  Layers,
  LogIn,
  MessageSquare,
  Target,
  TrendingUp,
} from "lucide-react";
import { useAuthSession } from "@/lib/use-auth-session";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ScrollReveal from "./ScrollReveal";
import SectionHeading from "./SectionHeading";

const LEFT_FEATURES = [
  {
    icon: MessageSquare,
    title: "Learn Anytime, Anywhere",
    description: "24×7 instant answers tailored to your cohort modules.",
  },
  {
    icon: Layers,
    title: "Practice with Real Use Cases",
    description: "Work through industry scenarios and case challenges.",
  },
  {
    icon: Code2,
    title: "Build Portfolio-Ready Projects",
    description: "Turn guided builds into proof of work for recruiters.",
  },
];

const RIGHT_FEATURES = [
  {
    icon: Target,
    title: "Get Role-Specific Guidance",
    description: "Personalized career fit scores and skill gap insights.",
  },
  {
    icon: FileText,
    title: "Prepare for Interviews",
    description: "Targeted prep for Product, Data, and Engineering roles.",
  },
  {
    icon: TrendingUp,
    title: "Track Your Career Progress",
    description: "Follow phased roadmaps built around your weekly pace.",
  },
];

export default function NexAiShowcase() {
  const { data: session } = useAuthSession();
  const isSignedIn = Boolean(session?.user);

  return (
    <section
      id="nexai"
      className="py-16 sm:py-20 relative overflow-hidden bg-background"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[360px] bg-primary/[0.06] rounded-full blur-[120px]"
      />
      <div className="section-divider" />

      <div className="max-w-7xl mx-auto relative z-10 px-4">
        <SectionHeading
          eyebrow="Our AI Innovation"
          title={
            <>
              Introducing{" "}
              <span className="text-primary font-medium">NexAi</span>
            </>
          }
          subtitle="India's First A.I Tutor for Business & Tech Careers — your 24×7 AI learning companion to Learn, Practice, Build and Get Hired."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Feature Stack */}
          <div className="lg:col-span-4 space-y-4">
            {LEFT_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal
                  key={item.title}
                  direction="up"
                  delay={idx * 80}
                >
                  <div className="group rounded-2xl border border-border/80 bg-card p-4.5 flex items-center gap-4 shadow-2xs card-hover-primary transition-all">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary group-hover:bg-white/15 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-heading text-sm font-medium text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Center NexAi Hub & Login CTA */}
          <div className="lg:col-span-4">
            <ScrollReveal direction="up" delay={120}>
              <div className="text-center space-y-5">
                {/* NexAi Mascot & Banner Image */}
                <div className="relative mx-auto w-full max-w-[320px] aspect-square rounded-3xl overflow-hidden">
                  <Image
                    src="/nexai-robot.png"
                    alt="NexAi — Your AI Tutor at NxtGen Academy"
                    fill
                    sizes="(max-width: 1024px) 300px, 320px"
                    className="object-contain"
                  />
                </div>

                {/* Login / Dashboard CTA */}
                <div className="space-y-2.5 max-w-[280px] mx-auto">
                  <Link
                    href={isSignedIn ? "/dashboard" : "/login"}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "w-full rounded-xl h-11 font-medium gap-2 shadow-sm"
                    )}
                  >
                    {isSignedIn ? (
                      <>
                        Open NexAi Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" />
                        Login to Try NexAi
                      </>
                    )}
                  </Link>
                  <p className="text-[11px] text-muted-foreground">
                    {isSignedIn
                      ? "Signed in — jump back into your AI Career Coach."
                      : "Sign in with Google or Email to unlock your AI roadmap."}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Feature Stack */}
          <div className="lg:col-span-4 space-y-4">
            {RIGHT_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal
                  key={item.title}
                  direction="up"
                  delay={idx * 80}
                >
                  <div className="group rounded-2xl border border-border/80 bg-card p-4.5 flex items-center gap-4 shadow-2xs card-hover-primary transition-all">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary group-hover:bg-white/15 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-heading text-sm font-medium text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
