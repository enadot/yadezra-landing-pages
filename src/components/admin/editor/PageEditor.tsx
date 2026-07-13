"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Section, PageMeta } from "@/lib/sections";
import SectionCard from "./SectionCard";

export type EditorPage = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  donationUrl: string;
  program: string;
  audience: "GENERAL" | "HAREDI";
  meta: PageMeta;
  sections: Section[];
  variantB: { sections: Section[] } | null;
};

type HeroOverride = { headline: string; subheadline: string; ctaLabel: string };

function heroOf(sections: Section[]): HeroOverride | null {
  const hero = sections.find((s) => s.type === "hero");
  if (!hero || hero.type !== "hero") return null;
  return {
    headline: hero.content.headline,
    subheadline: hero.content.subheadline,
    ctaLabel: hero.content.ctaLabel,
  };
}

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue";

export default function PageEditor({ initial }: { initial: EditorPage }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [donationUrl, setDonationUrl] = useState(initial.donationUrl);
  const [meta, setMeta] = useState<PageMeta>(initial.meta);
  const [sections, setSections] = useState<Section[]>(
    [...initial.sections].sort((a, b) => a.order - b.order)
  );
  const [status, setStatus] = useState(initial.status);
  const [variantHero, setVariantHero] = useState<HeroOverride | null>(
    initial.variantB ? heroOf(initial.variantB.sections) : null
  );
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const ids = useMemo(() => sections.map((_, i) => `section-${i}`), [sections]);

  function markDirty() {
    setDirty(true);
    setMessage(null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    setSections((prev) =>
      arrayMove(prev, from, to).map((s, i) => ({ ...s, order: i }))
    );
    markDirty();
  }

  async function save(): Promise<boolean> {
    setSaving(true);
    setMessage(null);
    // Variant B = current sections with hero copy overridden
    const orderedSections = sections.map((s, i) => ({ ...s, order: i }));
    const variantB = variantHero
      ? {
          sections: orderedSections.map((s) =>
            s.type === "hero" ? { ...s, content: { ...s.content, ...variantHero } } : s
          ),
        }
      : null;
    const res = await fetch(`/api/pages/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug,
        donationUrl,
        meta,
        content: { sections: orderedSections },
        variantB,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setDirty(false);
      setMessage({ kind: "ok", text: "נשמר ✓" });
      router.refresh();
      return true;
    }
    const data = await res.json().catch(() => ({}));
    setMessage({ kind: "err", text: data.error || "השמירה נכשלה" });
    return false;
  }

  async function publish() {
    if (dirty && !(await save())) return;
    setPublishing(true);
    setMessage(null);
    let res = await fetch(`/api/pages/${initial.id}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    if (res.status === 422) {
      const data = await res.json();
      const details = (data.violations || [])
        .map((v: { context: string }) => v.context)
        .join("\n");
      const ok = window.confirm(`${data.message}\n\n${details}\n\nלפרסם בכל זאת?`);
      if (!ok) {
        setPublishing(false);
        setMessage({ kind: "err", text: "הפרסום בוטל — תקנו את הניסוח ונסו שוב" });
        return;
      }
      res = await fetch(`/api/pages/${initial.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
    }

    setPublishing(false);
    if (res.ok) {
      setStatus("PUBLISHED");
      setMessage({ kind: "ok", text: "הדף פורסם ✓" });
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage({ kind: "err", text: data.error || "הפרסום נכשל" });
    }
  }

  async function unpublish() {
    const res = await fetch(`/api/pages/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "DRAFT" }),
    });
    if (res.ok) {
      setStatus("DRAFT");
      setMessage({ kind: "ok", text: "הדף הוחזר לטיוטה" });
      router.refresh();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Sections column */}
      <div className="space-y-3 lg:col-span-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            {sections.map((section, i) => (
              <SectionCard
                key={ids[i]}
                id={ids[i]}
                section={section}
                pageId={initial.id}
                onChange={(next) => {
                  setSections((prev) => prev.map((s, j) => (j === i ? next : s)));
                  markDirty();
                }}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Settings column */}
      <div className="space-y-4">
        <div className="sticky top-4 space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  status === "PUBLISHED"
                    ? "bg-green-100 text-green-800"
                    : status === "DRAFT"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {status === "PUBLISHED" ? "מפורסם" : status === "DRAFT" ? "טיוטה" : "בארכיון"}
              </span>
              {message && (
                <span
                  role="status"
                  className={`text-xs ${message.kind === "ok" ? "text-green-700" : "text-red-600"}`}
                >
                  {message.text}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={save}
                disabled={saving || !dirty}
                className="flex-1 rounded-lg bg-brand-blue px-3 py-2 text-sm font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-40"
              >
                {saving ? "שומר…" : "שמירה"}
              </button>
              <button
                onClick={publish}
                disabled={publishing}
                className="flex-1 rounded-lg bg-brand-orange px-3 py-2 text-sm font-semibold text-white hover:bg-brand-orange-dark disabled:opacity-40"
              >
                {publishing ? "מפרסם…" : status === "PUBLISHED" ? "פרסום מחדש" : "פרסום"}
              </button>
            </div>
            {status === "PUBLISHED" && (
              <button onClick={unpublish} className="w-full text-xs text-slate-500 hover:text-red-600">
                החזרה לטיוטה (הסרה מהאוויר)
              </button>
            )}

            <div className="flex gap-2 text-sm">
              <a
                href={`/admin/preview/${initial.id}`}
                target="_blank"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-slate-600 hover:bg-slate-50"
              >
                תצוגה מקדימה
              </a>
              <a
                href={`/admin/preview/${initial.id}?device=mobile`}
                target="_blank"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-slate-600 hover:bg-slate-50"
              >
                📱 מובייל
              </a>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-bold text-slate-700">הגדרות הדף</h2>
            <label className="block">
              <span className="mb-0.5 block text-xs font-medium text-slate-500">שם פנימי</span>
              <input value={title} onChange={(e) => { setTitle(e.target.value); markDirty(); }} className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-0.5 block text-xs font-medium text-slate-500">Slug</span>
              <input dir="ltr" value={slug} onChange={(e) => { setSlug(e.target.value); markDirty(); }} className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-0.5 block text-xs font-medium text-slate-500">קישור תרומה (CTA)</span>
              <input dir="ltr" value={donationUrl} onChange={(e) => { setDonationUrl(e.target.value); markDirty(); }} className={inputCls} />
            </label>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-700">A/B — וריאנט B</h2>
              <label className="flex items-center gap-1.5 text-xs text-slate-500">
                <input
                  type="checkbox"
                  checked={variantHero !== null}
                  onChange={(e) => {
                    setVariantHero(e.target.checked ? heroOf(sections) : null);
                    markDirty();
                  }}
                />
                פעיל
              </label>
            </div>
            {variantHero ? (
              <>
                <p className="text-xs text-slate-400">
                  50% מהגולשים יראו הירו חלופי. אירוע ab_variant נדחף ל-dataLayer.
                </p>
                {(
                  [
                    ["headline", "כותרת ראשית (B)"],
                    ["subheadline", "תת-כותרת (B)"],
                    ["ctaLabel", "טקסט כפתור (B)"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="mb-0.5 block text-xs font-medium text-slate-500">{label}</span>
                    <input
                      value={variantHero[key]}
                      onChange={(e) => {
                        setVariantHero({ ...variantHero, [key]: e.target.value });
                        markDirty();
                      }}
                      className={inputCls}
                    />
                  </label>
                ))}
              </>
            ) : (
              <p className="text-xs text-slate-400">
                הפעלה תיצור וריאנט עם הירו חלופי לבדיקת A/B בחלוקת 50/50.
              </p>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-bold text-slate-700">SEO</h2>
            <label className="block">
              <span className="mb-0.5 block text-xs font-medium text-slate-500">
                Title ({meta.title.length}/60)
              </span>
              <input value={meta.title} onChange={(e) => { setMeta({ ...meta, title: e.target.value }); markDirty(); }} className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-0.5 block text-xs font-medium text-slate-500">
                Description ({meta.description.length}/155)
              </span>
              <textarea rows={3} value={meta.description} onChange={(e) => { setMeta({ ...meta, description: e.target.value }); markDirty(); }} className={inputCls} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
