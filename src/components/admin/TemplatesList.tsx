"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type Template = {
  id: string;
  name: string;
  program: string;
  audience: "GENERAL" | "HAREDI";
  createdAt: string;
};

export default function TemplatesList({ templates }: { templates: Template[] }) {
  const router = useRouter();

  async function remove(id: string) {
    if (!window.confirm("למחוק את התבנית?")) return;
    await fetch(`/api/templates/${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (templates.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-400">
        אין תבניות שמורות עדיין
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {templates.map((t) => (
        <li
          key={t.id}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3"
        >
          <div>
            <p className="font-semibold text-slate-700">{t.name}</p>
            <p className="text-xs text-slate-500">
              {t.program} · {t.audience === "HAREDI" ? "חרדי" : "כללי"} ·{" "}
              {new Date(t.createdAt).toLocaleDateString("he-IL")}
            </p>
          </div>
          <div className="flex gap-2 text-xs">
            <Link
              href="/admin/new"
              className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100"
            >
              דף חדש מתבנית
            </Link>
            <button
              onClick={() => remove(t.id)}
              className="rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50"
            >
              מחיקה
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
