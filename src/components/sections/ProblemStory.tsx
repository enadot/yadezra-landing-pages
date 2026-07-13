import Image from "next/image";
import type { z } from "zod";
import type { problemStoryContent } from "@/lib/sections";

type Props = { content: z.infer<typeof problemStoryContent> };

export default function ProblemStory({ content }: Props) {
  return (
    <section className="bg-white py-12 sm:py-16" aria-labelledby="story-title">
      <div className="mx-auto grid max-w-4xl items-center gap-8 px-4 sm:grid-cols-5">
        <div className={content.image ? "sm:col-span-3" : "sm:col-span-5 max-w-2xl mx-auto"}>
          <h2 id="story-title" className="mb-4 text-2xl font-bold text-brand-blue sm:text-3xl">
            {content.title}
          </h2>
          <div className="space-y-4 text-lg leading-relaxed text-slate-700">
            {content.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        {content.image && (
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl sm:col-span-2">
            <Image
              src={content.image}
              alt={content.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 40vw"
            />
          </div>
        )}
      </div>
    </section>
  );
}
