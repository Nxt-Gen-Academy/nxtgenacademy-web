"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Code2,
  Layers,
  LogIn,
  Target,
  TrendingUp,
} from "lucide-react";
import { useAuthSession } from "@/lib/use-auth-session";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ScrollReveal from "./ScrollReveal";

const NEXAI_FEATURES = [
  {
    icon: Target,
    title: "Get Role-Specific Guidance",
  },
  {
    icon: Layers,
    title: "Practice with Real Use Cases",
  },
  {
    icon: Code2,
    title: "Build Portfolio-Ready Projects",
  },
  {
    icon: TrendingUp,
    title: "Track Your Skills & Career Progress",
  },
];

export default function NexAiShowcase() {
  const { data: session } = useAuthSession();
  const isSignedIn = Boolean(session?.user);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="nexai"
      className="py-16 sm:py-24 relative overflow-hidden bg-background"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 w-[620px] h-[420px] bg-primary/[0.06] rounded-full blur-[120px]"
      />
      <div className="section-divider" />

      <div className="max-w-7xl mx-auto relative z-10 px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Branding, 2x2 Feature Grid & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <ScrollReveal direction="up" delay={0}>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-primary font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>Our AI Innovation</span>
                </div>

                <div className="space-y-1">
                  <h2 className="font-heading text-4xl sm:text-5xl font-medium tracking-tight text-foreground leading-[1.08]">
                    Introducing{" "}
                    <span className="text-primary font-semibold">NexAi</span>
                  </h2>
                  <p className="text-base sm:text-lg font-medium text-muted-foreground">
                    by NxtGen Academy
                  </p>
                </div>

                <div className="inline-flex items-center rounded-full bg-foreground text-background px-4 py-2 text-xs sm:text-sm font-medium shadow-xs">
                  Your AI Tutor for{" "}
                  <span className="text-[#38bdf8] ml-1.5 font-semibold">
                    Career Transformation
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* 2x2 Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {NEXAI_FEATURES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal
                    key={item.title}
                    direction="up"
                    delay={80 + idx * 60}
                  >
                    <div className="group rounded-2xl border border-border/80 bg-card p-4 flex items-center gap-3.5 shadow-2xs card-hover-primary transition-all h-full">
                      <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary group-hover:bg-white/15 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-heading text-sm font-medium text-foreground leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* Primary CTA */}
            <ScrollReveal direction="up" delay={240}>
              <div className="space-y-2.5 pt-2 max-w-sm">
                <Link
                  href={isSignedIn ? "/dashboard" : "/login"}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "w-full rounded-full h-12 text-sm font-semibold gap-2 shadow-md shadow-primary/20"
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
                <p className="text-xs text-muted-foreground text-center sm:text-left pl-1">
                  {isSignedIn
                    ? "Signed in — jump back into your AI Career Coach."
                    : "Sign in with Google or Email to unlock your AI roadmap."}
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: NexAi Robot + Laptop Showcase Image */}
          <div className="lg:col-span-6">
            <ScrollReveal direction="up" delay={140}>
              <div className="relative mx-auto w-full max-w-[560px]">
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { y: [0, -22, 0], rotate: [-0.8, 0.8, -0.8] }
                  }
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative w-full aspect-[640/680]"
                >
                  <Image
                    src="/nexai-laptop.png"
                    alt="NexAi — Your AI Career Coach at NxtGen Academy"
                    fill
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-contain"
                  />
                </motion.div>
                <motion.div
                  aria-hidden="true"
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { scale: [1, 0.86, 1], opacity: [0.32, 0.14, 0.32] }
                  }
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mx-auto mt-1 h-4 w-3/5 rounded-full bg-primary/25 blur-md"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
