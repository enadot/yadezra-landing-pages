"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Version = { id: string; createdAt: string };

type Props = {
  pageId: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  adCopy: string[] | null;
  versions: Version[];
};

type Panel = "none" | "versions" | "adcopy" | "utm" | "template";

export default function PageTools({ pageId, slug, status, adCopy, versions }: Props) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>("none");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [copies, setCopies] = useState<string[]>(adCopy || []);
  const [utm, setUtm] = useState({ source: "facebook", medium: "paid", campaign: "" });

  function toggle(p: Panel) {
    setPanel((cur) => (cur === p ? "none" : p));
    setNote("");
  }

  async function saveAsTemplate() {
    const name = window.prompt("שם התבנית:");
    if (!name) return;
    setBusy(true);
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, name }),
    });
    setBusy(false);
    setNote(res.ok ? "התבנית נשמרה ✓" : "שמירת התבנית נכשלה");
  }

  async function restore(versionId: string) {
    if (!window.confirm("לשחזר גרסה זו? התוכן הנוכחי יישמר כגרסה חדשה.")) return;
    setBusy(true);
    const res = await fetch(`/api/pages/${pageId}/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ versionId }),
    });
    setBusy(false);
    if (res.ok) {
      window.location.reload();
    } else {
      setNote("השחזור נכשל");
    }
  }

  async function generateAdCopy() {
    setBusy(true);
    setNote("ה-AI כותב הצעות קופי…");
    const res = await fetch(`/api/pages/${pageId}/ad-copy`, { method: "POST" });
    setBusy(false);
    if (res.ok) {
      const data = await res.json();
      setCopies(data.adCopy);
      setNote("");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setNote(data.error || "היצירה נכשלה");
    }
  }

  function utmUrl(): string {
    const base = `${window.location.origin}/lp/${slug}`;
    const params = new URLSearchParams();
    if (utm.source) params.set("utm_source", utm.source);
    if (utm.medium) params.set("utm_medium", utm.medium);
    if (utm.campaign) params.set("utm_campaign", utm.campaign);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  const btnCls =
    "rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100";

  return (
    <div className="w-full max-w-xl">
      <div className="flex flex-wrap justify-end gap-2">
        <button onClick={saveAsTemplate} disabled={busy} className={btnCls}>
          שמירה כתבנית
        </button>
        <button onClick={() => toggle("versions")} className={btnCls}>
          גרסאות ({versions.length})
        </button>
        <button onClick={() => toggle("adcopy")} className={btnCls}>
          קופי למודעות Meta
        </button>
        {status === "PUBLISHED" && (
          <button onClick={() => toggle("utm")} className={btnCls}>
            העתקת URL + UTM
          </button>
        )}
      </div>
      {note && <p className="mt-2 text-end text-xs text-slate-500">{note}</p>}

      {panel === "versions" && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-sm">
          <h3 className="mb-2 font-bold text-slate-700">היסטוריית גרסאות</h3>
          {versions.length === 0 && <p className="text-slate-400">אין גרסאות קודמות עדיין</p>}
          <ul className="max-h-48 space-y-1 overflow-y-auto">
            {versions.map((v, i) => (
              <li key={v.id} className="flex items-center justify-between rounded px-2 py-1 hover:bg-slate-50">
                <span className="text-slate-600">
                  {new Date(v.createdAt).toLocaleString("he-IL")}
                  {i === 0 && <span className="ms-2 text-xs text-slate-400">(האחרונה)</span>}
                </span>
                <button
                  onClick={() => restore(v.id)}
                  disabled={busy}
                  className="text-xs text-brand-blue hover:underline"
                >
                  שחזור
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {panel === "adcopy" && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold text-slate-700">הצעות קופי למודעת Meta</h3>
            <button
              onClick={generateAdCopy}
              disabled={busy}
              className="rounded-lg bg-brand-blue px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
            >
              {copies.length ? "יצירה מחדש" : "יצירה עם AI"}
            </button>
          </div>
          {copies.length === 0 && !busy && (
            <p className="text-slate-400">אין עדיין — לחצו על יצירה</p>
          )}
          <ul className="space-y-2">
            {copies.map((c, i) => (
              <li key={i} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 p-2">
                <p className="whitespace-pre-wrap text-slate-700">{c}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(c)}
                  className="shrink-0 text-xs text-brand-blue hover:underline"
                >
                  העתקה
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {panel === "utm" && (
        <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-sm">
          <h3 className="font-bold text-slate-700">בניית קישור עם UTM</h3>
          <div className="grid grid-cols-3 gap-2">
            {(["source", "medium", "campaign"] as const).map((k) => (
              <label key={k} className="block">
                <span className="mb-0.5 block text-xs text-slate-500">utm_{k}</span>
                <input
                  dir="ltr"
                  value={utm[k]}
                  onChange={(e) => setUtm({ ...utm, [k]: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs"
                />
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <code dir="ltr" className="flex-1 truncate rounded bg-slate-100 px-2 py-1 text-xs">
              {typeof window !== "undefined" ? utmUrl() : ""}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(utmUrl());
                setNote("הקישור הועתק ✓");
              }}
              className="rounded-lg bg-brand-blue px-3 py-1 text-xs font-medium text-white"
            >
              העתקה
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
