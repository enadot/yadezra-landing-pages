"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SECTION_LABELS, type Section, type SectionType } from "@/lib/sections";
import ContentFields from "./ContentFields";

type Props = {
  id: string;
  section: Section;
  pageId: string;
  onChange: (section: Section) => void;
};

export default function SectionCard({ id, section, pageId, onChange }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  const [expanded, setExpanded] = useState(false);
  const [rewriteOpen, setRewriteOpen] = useState(false);
  const [instruction, setInstruction] = useState("");
  const [rewriting, setRewriting] = useState(false);
  const [error, setError] = useState("");

  async function rewrite() {
    if (!instruction.trim()) return;
    setRewriting(true);
    setError("");
    const res = await fetch("/api/rewrite-section", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, section, instruction }),
    });
    setRewriting(false);
    if (res.ok) {
      const { section: next } = await res.json();
      onChange(next);
      setRewriteOpen(false);
      setInstruction("");
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "השכתוב נכשל");
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-2xl border bg-white ${
        isDragging ? "z-10 border-brand-blue shadow-lg" : "border-slate-200"
      } ${section.visible ? "" : "opacity-60"}`}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          type="button"
          aria-label="גרירה לשינוי סדר"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-slate-400 hover:text-slate-600"
        >
          ⠿
        </button>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex-1 text-start font-semibold text-slate-700"
        >
          {SECTION_LABELS[section.type as SectionType] || section.type}
          <span className="ms-2 text-xs font-normal text-slate-400">
            {expanded ? "▲" : "▼"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setRewriteOpen((v) => !v)}
          className="rounded-lg border border-brand-blue/30 px-2.5 py-1 text-xs font-medium text-brand-blue hover:bg-brand-blue-light"
        >
          ✨ שכתב עם AI
        </button>
        <label className="flex items-center gap-1.5 text-xs text-slate-500">
          <input
            type="checkbox"
            checked={section.visible}
            onChange={(e) => onChange({ ...section, visible: e.target.checked })}
          />
          מוצג
        </label>
      </div>

      {rewriteOpen && (
        <div className="border-t border-slate-100 bg-brand-blue-light/50 px-4 py-3">
          <label className="mb-1 block text-xs font-medium text-slate-600">
            הנחיה לשכתוב הסקשן
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && rewrite()}
              placeholder="למשל: קצר יותר, עם דגש על ילדים"
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={rewrite}
              disabled={rewriting || !instruction.trim()}
              className="rounded-lg bg-brand-blue px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {rewriting ? "משכתב…" : "שכתב"}
            </button>
          </div>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
      )}

      {expanded && (
        <div className="border-t border-slate-100 px-4 py-4">
          <ContentFields
            content={section.content as never}
            onChange={(content) => onChange({ ...section, content: content as never })}
          />
        </div>
      )}
    </div>
  );
}
