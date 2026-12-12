import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { WordStaggerHeading } from "@/components/ui/WordStaggerHeading";
import { MENTOR_BENEFITS } from "../data";

export default function MentorBenefits() {
  return (
    <section id="perks" className="py-24 px-6 relative z-10 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary mb-5 tracking-widest uppercase">
            Why Join
          </div>
          <WordStaggerHeading
            as="h2"
            className="block w-full text-3xl sm:text-4xl lg:text-5xl font-heading font-medium tracking-tight text-foreground mb-4 leading-tight"
          >
            Perks of Mentorship
          </WordStaggerHeading>
          <p className="text-muted-foreground text-base sm:text-lg">
            Join a community of elite professionals and unlock exclusive
            benefits while shaping the future.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MENTOR_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Card
                key={benefit.title}
                className="card-hover-primary group rounded-2xl border-border/80 bg-card text-foreground shadow-xs"
              >
                <CardContent className="p-6 sm:p-7 flex flex-col justify-between min-h-[280px] sm:min-h-[300px]">
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <div className="card-icon w-12 h-12 rounded-xl flex items-center justify-center bg-primary/10 text-primary border border-primary/20 transition-colors duration-200">
                        <Icon className="h-6 w-6 stroke-[1.8]" />
                      </div>

                      <div className="card-arrow w-9 h-9 rounded-full flex items-center justify-center bg-primary/10 text-primary transition-all duration-200 group-hover:scale-105">
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </div>
                    </div>

                    <h3 className="font-heading text-xl sm:text-2xl font-medium tracking-tight mb-2.5 text-foreground transition-colors duration-200">
                      {benefit.title}
                    </h3>

                    <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground transition-colors duration-200">
                      {benefit.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-auto">
                    <span className="card-badge inline-block text-[11px] font-mono font-medium px-3 py-1 rounded-full border border-border/70 bg-muted/70 text-muted-foreground transition-colors duration-200">
                      {benefit.tag}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
