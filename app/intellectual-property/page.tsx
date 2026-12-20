import Nav from "../components/Nav";
import Footer from "../components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Copyright & Intellectual Property Notice | NxtGen Academy",
  description:
    "Copyright and intellectual property notice for NxtGen Academy, protected under the Copyright Act, 1957 and Trade Marks Act, 1999 of India.",
};

export default function IntellectualPropertyPage() {
  return (
    <div className="bg-background text-foreground noise min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 max-w-4xl mx-auto px-6 pt-32 pb-24 relative z-10 w-full">
        <h1 className="text-[clamp(2.2rem,5vw,4rem)] font-heading font-medium leading-[1.08] mb-4 text-foreground tracking-tight">
          Copyright &amp; Intellectual Property Notice
        </h1>
        <p className="text-foreground font-medium text-sm mb-12">
          &copy; 2026 NxtGen Academy. All Rights Reserved.
        </p>

        <div className="prose prose-invert max-w-none space-y-10 text-muted-foreground leading-relaxed text-sm md:text-base">
          <p className="text-foreground font-medium">
            All original content, materials, designs, software, documentation
            and other intellectual property owned by or lawfully licensed to
            NxtGen Academy are protected under applicable intellectual property laws,
            including the Copyright Act, 1957, the Trade Marks Act, 1999 and
            other applicable laws of India.
          </p>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              1. Intellectual Property Ownership
            </h2>
            <p>
              NxtGen Academy retains all applicable rights over its original
              proprietary materials, including:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Website content, text, articles and documentation.</li>
              <li>Logos, brand identity, graphics and visual designs.</li>
              <li>AI products, software, source code and interfaces.</li>
              <li>Original AI tools, workflows and technical documentation.</li>
              <li>Educational resources, proprietary frameworks and research.</li>
              <li>Original marketing creatives, videos and digital assets.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              2. Prohibition of Unauthorized Use
            </h2>
            <p>
              Without prior written permission from the relevant rights holder,
              no individual, organisation or third party is permitted to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Copy, reproduce or republish our protected content.</li>
              <li>
                Duplicate or commercially exploit our original designs or
                digital assets.
              </li>
              <li>
                Reproduce, distribute or resell proprietary software or
                documentation.
              </li>
              <li>Modify or create derivative works from protected materials.</li>
              <li>
                Use our branding, logo or original creative assets without
                authorisation.
              </li>
              <li>Claim ownership or authorship of our original work.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              3. Legal Enforcement
            </h2>
            <p>
              Any unauthorised use of intellectual property belonging to NxtGen
              Academy may constitute infringement under applicable laws.
            </p>
            <p>
              NxtGen Academy reserves the right to pursue appropriate legal remedies,
              including:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Issuing cease-and-desist notices.</li>
              <li>Seeking injunctions against infringing activities.</li>
              <li>
                Claiming damages and recovery of profits where legally
                permissible.
              </li>
              <li>
                Initiating civil proceedings under Section 55 of the Copyright
                Act, 1957.
              </li>
              <li>
                Pursuing criminal remedies under Section 63 wherever applicable
                legal requirements are satisfied.
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              4. Limited Website Usage Rights
            </h2>
            <p>
              Accessing or viewing this website does not transfer ownership or
              grant commercial rights over its protected materials.
            </p>
            <p>
              No licence or permission to reproduce, distribute, modify or
              commercially exploit our intellectual property is granted unless
              expressly authorised in writing by the relevant rights holder or
              permitted by law.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              5. Third-Party Rights
            </h2>
            <p>
              All third-party trademarks, logos, products and copyrighted
              materials remain the property of their respective owners.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              6. Reporting Infringement
            </h2>
            <p>
              To report suspected copyright infringement or unauthorised use of
              NxtGen Academy intellectual property, contact us through our official
              website or designated legal communication channel at{" "}
              <a
                href="mailto:info@nxtgenacademy.co.in"
                className="text-primary hover:underline font-medium"
              >
                info@nxtgenacademy.co.in
              </a>
              .
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl md:text-2xl font-heading font-medium text-foreground border-b border-border/50 pb-2 tracking-tight">
              7. Reservation of Rights
            </h2>
            <p>
              NxtGen Academy expressly reserves all rights and remedies available
              under applicable Indian and international intellectual property
              laws.
            </p>
            <p className="text-foreground font-medium uppercase tracking-wide text-xs md:text-sm">
              Unauthorised copying, reproduction, distribution or commercial
              exploitation of protected materials is strictly prohibited.
            </p>
          </section>

          <div className="rounded-2xl border border-border/80 bg-muted/40 p-6 space-y-2 text-sm text-foreground">
            <p>
              <strong>Copyright:</strong> &copy; 2026 NxtGen Academy
            </p>
            <p>
              <strong>Jurisdiction:</strong> India
            </p>
            <p>
              <strong>Governing Law:</strong> Applicable laws of India,
              including the Copyright Act, 1957 and Trade Marks Act, 1999.
            </p>
            <p className="text-muted-foreground pt-1">All Rights Reserved.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
