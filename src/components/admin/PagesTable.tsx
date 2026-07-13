"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type PageRow = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  program: string;
  audience: "GENERAL" | "HAREDI";
  updatedAt: string;
};

const STATUS_LABEL: Record<PageRow["status"], { text: string; cls: string }> = {
  DRAFT: { text: "טיוטה", cls: "bg-amber-100 text-amber-800" },
  PUBLISHED: { text: "מפורסם", cls: "bg-green-100 text-green-800" },
  ARCHIVED: { text: "בארכיון", cls: "bg-slate-200 text-slate-600" },
};

export default function PagesTable({ pages }: { pages: PageRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const visible = pages.filter((p) => showArchived || p.status !== "ARCHIVED");

  async function act(id: string, fn: () => Promise<Response>) {
    setBusy(id);
    const res = await fn();
    setBusy(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "הפעולה נכשלה");
    }
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
        <span className="text-sm text-slate-500">{visible.length} דפים</span>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          הצג ארכיון
        </label>
      </div>
      <table className="w-full text-start text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 text-start font-medium">שם</th>
            <th className="px-4 py-3 text-start font-medium">Slug</th>
            <th className="px-4 py-3 text-start font-medium">סטטוס</th>
            <th className="px-4 py-3 text-start font-medium">תוכנית</th>
            <th className="px-4 py-3 text-start font-medium">קהל</th>
            <th className="px-4 py-3 text-start font-medium">עודכן</th>
            <th className="px-4 py-3 text-start font-medium">פעולות</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((page) => (
            <tr key={page.id} className="border-t border-slate-100 hover:bg-slate-50">
              <td className="px-4 py-3 font-medium">
                <Link href={`/admin/pages/${page.id}`} className="text-brand-blue hover:underline">
                  {page.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-500" dir="ltr">
                /lp/{page.slug}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_LABEL[page.status].cls}`}>
                  {STATUS_LABEL[page.status].text}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600">{page.program}</td>
              <td className="px-4 py-3 text-slate-600">
                {page.audience === "HAREDI" ? "חרדי" : "כללי"}
              </td>
              <td className="px-4 py-3 text-slate-500">
                {new Date(page.updatedAt).toLocaleDateString("he-IL")}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  <Link
                    href={`/admin/pages/${page.id}`}
                    className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100"
                  >
                    עריכה
                  </Link>
                  {page.status === "PUBLISHED" && (
                    <a
                      href={`/lp/${page.slug}`}
                      target="_blank"
                      className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100"
                    >
                      צפייה
                    </a>
                  )}
                  <button
                    disabled={busy === page.id}
                    onClick={() =>
                      act(page.id, () =>
                        fetch(`/api/pages/${page.id}/duplicate`, { method: "POST" })
                      )
                    }
                    className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100 disabled:opacity-50"
                  >
                    שכפול
                  </button>
                  {page.status !== "ARCHIVED" ? (
                    <button
                      disabled={busy === page.id}
                      onClick={() =>
                        act(page.id, () =>
                          fetch(`/api/pages/${page.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ status: "ARCHIVED" }),
                          })
                        )
                      }
                      className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100 disabled:opacity-50"
                    >
                      ארכוב
                    </button>
                  ) : (
                    <button
                      disabled={busy === page.id}
                      onClick={() =>
                        act(page.id, () =>
                          fetch(`/api/pages/${page.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ status: "DRAFT" }),
                          })
                        )
                      }
                      className="rounded border border-slate-200 px-2 py-1 hover:bg-slate-100 disabled:opacity-50"
                    >
                      שחזור מארכיון
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {visible.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                אין דפים עדיין — צרו דף חדש
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
