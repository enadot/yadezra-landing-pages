import type { z } from "zod";
import type { impactNumbersContent } from "@/lib/sections";

type Props = { content: z.infer<typeof impactNumbersContent> };

export default function ImpactNumbers({ content }: Props) {
  return (
    <section className="bg-brand-blue-light py-12 sm:py-16" aria-labelledby="impact-title">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h2 id="impact-title" className="mb-8 text-2xl font-bold text-brand-blue sm:text-3xl">
          {content.title}
        </h2>
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {content.items.map((item, i) => (
            <div key={i} className="flex flex-col-reverse rounded-2xl bg-white p-5 shadow-sm">
              <dt className="mt-1 text-sm font-medium text-slate-600">{item.label}</dt>
              <dd className="text-3xl font-extrabold text-brand-orange">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
