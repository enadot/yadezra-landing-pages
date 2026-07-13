import Image from "next/image";
import type { z } from "zod";
import type { testimonialContent } from "@/lib/sections";

type Props = { content: z.infer<typeof testimonialContent> };

export default function Testimonial({ content }: Props) {
  return (
    <section className="bg-brand-blue py-12 text-white sm:py-16" aria-label="עדות">
      <figure className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-4 text-center">
        {content.image && (
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white/40">
            <Image src={content.image} alt={content.name} fill className="object-cover" sizes="80px" />
          </div>
        )}
        <blockquote className="text-xl font-medium leading-relaxed sm:text-2xl">
          ”{content.quote}“
        </blockquote>
        <figcaption className="text-blue-200">
          <span className="font-bold text-white">{content.name}</span>
          {content.role && <span> · {content.role}</span>}
        </figcaption>
      </figure>
    </section>
  );
}
