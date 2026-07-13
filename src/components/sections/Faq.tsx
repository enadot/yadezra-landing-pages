import type { z } from "zod";
import type { faqContent } from "@/lib/sections";

type Props = { content: z.infer<typeof faqContent> };

export default function Faq({ content }: Props) {
  return (
    <section className="bg-slate-50 py-12 sm:py-16" aria-labelledby="faq-title">
      <div className="mx-auto max-w-2xl px-4">
        <h2 id="faq-title" className="mb-8 text-center text-2xl font-bold text-brand-blue sm:text-3xl">
          {content.title}
        </h2>
        <div className="space-y-3">
          {content.items.map((item, i) => (
            <details
              key={i}
              className="group rounded-xl border border-slate-200 bg-white p-4 open:shadow-sm"
            >
              <summary className="cursor-pointer list-none font-bold text-slate-800 marker:content-none flex items-center justify-between gap-2">
                <span>{item.question}</span>
                <span aria-hidden className="text-brand-orange transition group-open:rotate-45 text-xl leading-none">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
