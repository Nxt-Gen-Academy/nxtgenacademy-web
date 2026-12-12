import { Sparkles } from "lucide-react";
import ScrollReveal from "@/app/components/ScrollReveal";
import { ShaderAnimation } from "@/components/ui/ShaderAnimation";
import MentorApplicationForm from "./MentorApplicationForm";
import MentorHeroActions from "./MentorHeroActions";

export default function MentorHero() {
  return (
    <section className="relative min-h-[90vh] lg:min-h-screen flex items-center pt-28 sm:pt-32 pb-16 lg:pb-12 overflow-hidden bg-background">
      <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-[45%] xl:w-[48%] h-full z-0 overflow-hidden pointer-events-none">
        <ShaderAnimation />
        <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-background via-background/40 to-transparent pointer-events-none z-10" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-start text-left z-10 pr-0 lg:pr-4 py-4 lg:py-10">
          <ScrollReveal direction="up" delay={50}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 bg-primary/10 text-xs font-semibold text-primary mb-6 tracking-wide">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Join Our Mission • NxtGen Mentor Network</span>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={100}>
            <h1 className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-heading font-medium tracking-tight text-foreground leading-[1.1] mb-6">
              Shape the <br />
              <span className="text-primary font-medium">next generation</span>{" "}
              <br />
              of tech leaders
            </h1>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={150}>
            <p className="text-base sm:text-lg text-muted-foreground max-w-lg leading-relaxed mb-8 font-normal">
              Join NxtGen Academy as a mentor and share your industry expertise
              with eager learners. Guide aspiring product managers, business
              analysts, and data specialists while earning competitive
              honorariums.
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={200}>
            <MentorHeroActions />
          </ScrollReveal>

          <ScrollReveal direction="up" delay={250} className="w-full">
            <div className="w-full pt-6 border-t border-border/70 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                <div className="w-8 h-8 rounded-full border-2 border-background bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                  KA
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-background bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                  RD
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-background bg-cyan-600 text-white flex items-center justify-center text-[10px] font-bold">
                  AR
                </div>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                Joined by{" "}
                <strong className="text-foreground font-semibold">
                  50+ Senior Leaders &amp; Specialists
                </strong>
              </span>
            </div>
          </ScrollReveal>
        </div>

        <div
          id="apply-form"
          className="lg:col-span-6 xl:col-span-6 relative w-full z-10 my-4 lg:my-0"
        >
          <MentorApplicationForm />
        </div>
      </div>
    </section>
  );
}
