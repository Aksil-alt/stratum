import Link from "next/link";
import { SectionHeading } from "@/components/shared/section-heading";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/lib/faq";

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t bg-muted/40 py-20 sm:py-24">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions fréquentes"
          align="left"
          description={
            <>
              Vous ne trouvez pas votre réponse ?{" "}
              <Link href="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
                Écrivez-nous
              </Link>
              , nous répondons sous quelques heures.
            </>
          }
        />
        <Accordion type="single" collapsible className="rounded-2xl border bg-card px-6">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger className="py-5 text-base">{item.question}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
