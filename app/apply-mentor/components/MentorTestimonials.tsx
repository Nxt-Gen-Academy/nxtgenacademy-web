import ScrollReveal from "@/app/components/ScrollReveal";
import { Card, CardContent } from "@/components/ui/card";
import { WordStaggerHeading } from "@/components/ui/WordStaggerHeading";
import { MENTOR_TESTIMONIALS } from "../data";

export default function MentorTestimonials() {
  return (
    <section className="py-24 px-6 relative z-10 border-t border-border bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary mb-5 tracking-widest uppercase">
            Wall of Love
          </div>
          <WordStaggerHeading
            as="h2"
            className="block w-full text-3xl sm:text-4xl lg:text-5xl font-heading font-medium tracking-tight text-foreground mb-4 leading-tight"
          >
            Hear From Our Mentors
          </WordStaggerHeading>
          <p className="text-muted-foreground text-base sm:text-lg">
            Discover what our community has to say about their mentoring
            experience.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {MENTOR_TESTIMONIALS.map((t, idx) => (
            <ScrollReveal key={t.name} direction="up" delay={idx * 80}>
              <Card className="group rounded-2xl border-border bg-card hover:border-primary/40 transition-colors duration-300 h-full shadow-xs">
                <CardContent className="p-8 flex flex-col h-full">
                  <div className="flex-1">
                    <p className="text-foreground/90 leading-relaxed mb-8 text-base font-medium">
                      &quot;{t.text}&quot;
                    </p>
                  </div>

                  <div className="flex items-center gap-4 mt-auto pt-6 border-t border-border">
                    <div className="h-12 w-12 rounded-full overflow-hidden border border-border flex-shrink-0">
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">
                        {t.name}
                      </h4>
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">
                        {t.role}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
