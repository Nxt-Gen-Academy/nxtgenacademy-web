"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChromeArcs } from "@/components/ui/chrome-arcs";
import testimonials from "@/app/components/nxtgen_testimonials.json";

const FEATURED_TESTIMONIALS = testimonials.slice(0, 5);

export default function AuthShowcase() {
  const [activeSlide, setActiveSlide] = useState(0);
  const currentTestimonial = FEATURED_TESTIMONIALS[activeSlide];

  const handlePrevSlide = () => {
    setActiveSlide((prev) =>
      prev === 0 ? FEATURED_TESTIMONIALS.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) =>
      prev === FEATURED_TESTIMONIALS.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="lg:col-span-6 hidden lg:flex">
      <div className="w-full h-full rounded-3xl bg-primary text-primary-foreground p-10 xl:p-12 flex flex-col justify-between relative overflow-hidden isolate [transform:translateZ(0)]">
        {/* ChromeArcs WebGL Shader Background */}
        <div className="absolute inset-0 z-0 rounded-3xl overflow-hidden [clip-path:inset(0_round_1.5rem)] pointer-events-none">
          <ChromeArcs
            tint={["#38bdf8", "#005bd2"]}
            className="w-full h-full rounded-3xl"
          />
        </div>

        {/* Blackish Overlay for high text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] rounded-3xl bg-black/50 pointer-events-none"
        />

        {/* Top Testimonial Section */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-mono uppercase tracking-widest text-primary-foreground/80">
              Alumni Outcomes
            </span>
            <h2 className="font-heading text-3xl font-medium tracking-tight leading-[1.15]">
              What Our <br />
              Learners Said.
            </h2>
          </div>

          <div className="space-y-4">
            <Quote className="h-7 w-7 text-primary-foreground/80" />
            <p className="text-base leading-relaxed text-primary-foreground/95 min-h-[5.5rem]">
              &ldquo;{currentTestimonial.quote}&rdquo;
            </p>
            <div>
              <div className="font-heading text-base font-semibold text-primary-foreground">
                {currentTestimonial.name}
              </div>
              <div className="text-xs text-primary-foreground/80">
                {currentTestimonial.role} at {currentTestimonial.company}
              </div>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center gap-2.5 pt-1">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={handlePrevSlide}
              aria-label="Previous testimonial"
              className="h-9 w-9 rounded-lg bg-background text-foreground hover:bg-background/90 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              onClick={handleNextSlide}
              aria-label="Next testimonial"
              className="h-9 w-9 rounded-lg bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Bottom Floating Glassmorphic CTA Card */}
        <Card className="relative z-10 mt-8 rounded-2xl border border-white/20 ring-0 bg-white/10 backdrop-blur-xl text-white shadow-2xl py-0">
          <CardContent className="p-6">
            <h3 className="font-heading text-lg font-medium text-white leading-snug">
              Launch your AI &amp; Data career with confidence
            </h3>
            <p className="mt-2 text-xs text-white/80 leading-relaxed">
              Join outcome-driven cohorts with real projects, 1:1 mentorship,
              and placement support.
            </p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-2">
                <Image
                  src="/avatar_ananya.png"
                  alt="Learner"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-white/25"
                />
                <Image
                  src="/avatar_mike.png"
                  alt="Learner"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-white/25"
                />
                <Image
                  src="/avatar_sarah.png"
                  alt="Learner"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-white/25"
                />
                <span className="h-7 px-2 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center ring-2 ring-white/25">
                  1.2k+
                </span>
              </div>
              <Link
                href="/#programs"
                className="text-xs font-semibold text-[#38bdf8] hover:text-[#7dd3fc] hover:underline transition-colors"
              >
                Explore Programs →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
