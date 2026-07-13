import type { z } from "zod";
import type { footerContent } from "@/lib/sections";

type Props = { content: z.infer<typeof footerContent> };

export default function Footer({ content }: Props) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-slate-900 py-10 text-slate-300">
      <div className="mx-auto max-w-2xl space-y-4 px-4 text-center text-sm leading-relaxed">
        <h2 className="text-base font-bold text-white">על יד עזרא ושולמית</h2>
        <p>{content.aboutText}</p>
        <p className="border-t border-slate-700 pt-4 text-slate-400">
          {content.legalText} · © {year}
        </p>
      </div>
    </footer>
  );
}
