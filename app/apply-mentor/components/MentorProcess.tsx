import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import ScrollReveal from "@/app/components/ScrollReveal";
import { Card, CardContent } from "@/components/ui/card";
import { WordStaggerHeading } from "@/components/ui/WordStaggerHeading";
import { MENTOR_STEPS } from "../data";

export default function MentorProcess() {
  return (
    <section className="py-24 px-6 relative z-10 border-t border-border bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary mb-5 tracking-widest uppercase">
            Process
          </div>
          <WordStaggerHeading
            as="h2"
            className="block w-full text-3xl sm:text-4xl lg:text-5xl font-heading font-medium tracking-tight text-foreground mb-4 leading-tight"
          >
            How to Get Started
          </WordStaggerHeading>
          <p className="text-muted-foreground text-base sm:text-lg">
            Four simple steps to begin your journey as a NxtGen Academy mentor.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch justify-between w-full gap-4 lg:gap-3">
          {MENTOR_STEPS.map((step, idx) => (
            <Fragment key={step.step}>
              <ScrollReveal
                direction="up"
                delay={idx * 80}
                className="flex-1 flex"
              >
                <Card className="w-full group rounded-2xl border-border bg-card hover:border-primary/40 transition-colors duration-300 overflow-hidden shadow-xs">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="w-full overflow-hidden rounded-xl border border-border bg-muted/40 mb-5 aspect-[16/10]">
                      <img
                        src={step.image}
                        alt={step.title}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-col items-start text-left mt-auto">
                      <span className="text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-widest mb-1.5">
                        Step {step.step}
                      </span>
                      <h3 className="text-lg font-heading font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground text-xs leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>

              {idx < MENTOR_STEPS.length - 1 && (
                <div className="flex items-center justify-center lg:rotate-0 rotate-90 my-1 lg:my-0 flex-shrink-0 self-center z-20">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full border border-border bg-card text-primary/70">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
