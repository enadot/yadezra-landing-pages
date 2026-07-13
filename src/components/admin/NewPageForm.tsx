"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const PROGRAMS = [
  "סלי מזון",
  "הבית החם",
  "אימוץ ילד",
  "ארוחות חמות לקשישים",
  "אלמנות וניצולי שואה",
];

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-blue";
const labelCls = "block text-sm font-medium mb-1 text-slate-700";

export default function NewPageForm({
  templates,
}: {
  templates: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"ai" | "template">("ai");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState<{ url: string }[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function uploadImage(file: File) {
    setUploadingImage(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setUploadingImage(false);
    if (res.ok) {
      const { url } = await res.json();
      setImages((prev) => [...prev, { url }]);
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "העלאת התמונה נכשלה");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    images.forEach((img) => form.append("imageUrls", img.url));

    const endpoint = mode === "ai" ? "/api/generate" : "/api/templates/create-page";
    const res = await fetch(endpoint, { method: "POST", body: form });
    setLoading(false);

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      router.push(`/admin/pages/${data.id}`);
    } else {
      setError(data.error || "היצירה נכשלה");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex gap-2 rounded-lg bg-slate-100 p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("ai")}
          className={`flex-1 rounded-md py-1.5 ${mode === "ai" ? "bg-white shadow-sm text-brand-blue" : "text-slate-500"}`}
        >
          יצירה עם AI
        </button>
        <button
          type="button"
          onClick={() => setMode("template")}
          className={`flex-1 rounded-md py-1.5 ${mode === "template" ? "bg-white shadow-sm text-brand-blue" : "text-slate-500"}`}
        >
          מתבנית
        </button>
      </div>

      {mode === "template" && (
        <div>
          <label htmlFor="templateId" className={labelCls}>תבנית</label>
          <select id="templateId" name="templateId" className={inputCls} required>
            {templates.length === 0 && <option value="">אין תבניות שמורות</option>}
            {templates.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="slug" className={labelCls}>
          Slug (כתובת הדף: ‎/lp/‏<span dir="ltr">your-slug</span>)
        </label>
        <input
          id="slug" name="slug" dir="ltr" required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          placeholder="food-baskets-winter"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="donationUrl" className={labelCls}>קישור תרומה (CTA)</label>
        <input
          id="donationUrl" name="donationUrl" dir="ltr" type="url" required
          placeholder="https://www.yadezra.org.il/donate"
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="program" className={labelCls}>תוכנית</label>
          <select id="program" name="program" className={inputCls}>
            {PROGRAMS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="audience" className={labelCls}>קהל יעד</label>
          <select id="audience" name="audience" className={inputCls}>
            <option value="GENERAL">כללי-מסורתי</option>
            <option value="HAREDI">חרדי</option>
          </select>
        </div>
      </div>

      {mode === "ai" && (
        <>
          <div>
            <label htmlFor="prompt" className={labelCls}>הנחיה חופשית</label>
            <input
              id="prompt" name="prompt"
              placeholder="למשל: דף לקמפיין חורף עם דגש על ערכות חורף לילדים"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="brief" className={labelCls}>בריף</label>
            <textarea
              id="brief" name="brief" rows={5}
              placeholder="רקע, מסרים מרכזיים, קהל, דגשים..."
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="files" className={labelCls}>
              קבצי רקע (PDF / docx / txt — יומרו לטקסט ויצורפו לקונטקסט)
            </label>
            <input
              id="files" name="files" type="file" multiple
              accept=".pdf,.docx,.txt,.md"
              className="block w-full text-sm text-slate-500 file:me-3 file:rounded-lg file:border-0 file:bg-brand-blue-light file:px-3 file:py-1.5 file:text-brand-blue"
            />
          </div>

          <div>
            <label htmlFor="image-upload" className={labelCls}>תמונות לדף</label>
            <input
              id="image-upload" type="file" accept="image/*"
              disabled={uploadingImage}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadImage(f);
                e.target.value = "";
              }}
              className="block w-full text-sm text-slate-500 file:me-3 file:rounded-lg file:border-0 file:bg-brand-blue-light file:px-3 file:py-1.5 file:text-brand-blue"
            />
            {uploadingImage && <p className="mt-1 text-xs text-slate-400">מעלה…</p>}
            {images.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2">
                {images.map((img, i) => (
                  <li key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="h-16 w-16 rounded-lg object-cover" />
                    <button
                      type="button"
                      aria-label="הסרת תמונה"
                      onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                      className="absolute -top-1 -start-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-brand-orange px-4 py-3 font-bold text-white hover:bg-brand-orange-dark disabled:opacity-50"
      >
        {loading
          ? mode === "ai"
            ? "ה-AI כותב את הדף… (עד דקה)"
            : "יוצר דף…"
          : mode === "ai"
            ? "צור דף עם AI"
            : "צור דף מהתבנית"}
      </button>
    </form>
  );
}
