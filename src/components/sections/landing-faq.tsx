import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Reveal } from "@/components/site/reveal";
import { SCRIPT_FORMATS, SCRIPT_LANGUAGES } from "@/lib/script-schema";
import { SUPPORT_EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

export interface LandingFaqItem { question: string; answer: string }
const DEFAULT_ITEMS: LandingFaqItem[] = [
  { question: "Is COSAi free to start?", answer: "Yes. Every account gets two complete script generations each calendar month. You only pay if you choose to buy credits." },
  { question: "What is a credit?", answer: "After your two free scripts, each script uses 1 credit, and each voiceover uses 1 credit. If a script fails to generate, its credit is returned automatically." },
  { question: "How do I buy credits?", answer: "From the Billing page in your workspace. Choose a one-time pack, or a monthly or annual plan. All prices are in USD." },
  { question: "Which languages and formats can I write in?", answer: `Script Studio writes in ${SCRIPT_LANGUAGES.length} languages and ${SCRIPT_FORMATS.length} video formats, from short clips to long-form videos.` },
  { question: "Who can see my scripts?", answer: "Only you. Scripts are private to your account, and you can delete your account from Settings at any time." },
  { question: "How do I sign in?", answer: `With a link sent to your email, or with Google or Apple. Need help? Write to ${SUPPORT_EMAIL}.` },
];

export interface LandingFaqProps extends ComponentPropsWithoutRef<"section"> {
  /** Questions and answers shown in order. */
  items?: LandingFaqItem[];
}
/** Short answers to the questions creators ask before signing up. */
export const LandingFaq = forwardRef<HTMLElement, LandingFaqProps>(function LandingFaq({ items = DEFAULT_ITEMS, className, children, ...props }, ref) {
  return <section id="faq" ref={ref} className={cn("border-t border-hairline py-20 md:py-28", className)} {...props}>
    <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
      <Reveal>
        <p className="eyebrow mb-4">Questions</p>
        <h2 className="text-display text-[clamp(2.2rem,5vw,3.75rem)]">Good to know <span className="text-muted-foreground">before you start.</span></h2>
      </Reveal>
      <Reveal delay={0.1} className="min-w-0">
        <Accordion type="single" collapsible className="border-t border-hairline-strong">
          {items.map((item, index) => <AccordionItem key={item.question} value={`item-${index}`} className="border-hairline-strong">
            <AccordionTrigger className="min-h-14 py-5 font-display text-lg font-bold hover:no-underline sm:text-xl">{item.question}</AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-6 text-base text-muted-foreground">{item.answer}</AccordionContent>
          </AccordionItem>)}
        </Accordion>
        {children}
      </Reveal>
    </div>
  </section>;
});
