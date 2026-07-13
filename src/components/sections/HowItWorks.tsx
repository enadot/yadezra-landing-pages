import type { z } from "zod";
import type { howItWorksContent } from "@/lib/sections";

type Props = { content: z.infer<typeof howItWorksContent> };

export default function HowItWorks({ content }: Props) {
  return (
    <section className="bg-white py-12 sm:py-16" aria-labelledby="how-title">
      <div className="mx-auto max-w-4xl px-4">
        <h2 id="how-title" className="mb-8 text-center text-2xl font-bold text-brand-blue sm:text-3xl">
          {content.title}
        </h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {content.steps.map((step, i) => (
            <li key={i} className="flex flex-col items-center gap-3 text-center">
              <span
                aria-hidden
                className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue text-xl font-bold text-white"
              >
                {i + 1}
              </span>
              <h3 className="text-lg font-bold text-slate-800">{step.title}</h3>
              <p className="text-slate-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
