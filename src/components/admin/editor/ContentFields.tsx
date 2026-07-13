"use client";

import ImageField from "./ImageField";

/**
 * Generic inline editor for a section's content object.
 * Renders inputs by value type: string → text/textarea, number → number,
 * boolean → checkbox, array → editable item list. "image" keys get an
 * upload widget. Field labels come from FIELD_LABELS with a fallback.
 */

const FIELD_LABELS: Record<string, string> = {
  headline: "כותרת ראשית",
  subheadline: "תת-כותרת",
  ctaLabel: "טקסט כפתור",
  title: "כותרת",
  paragraphs: "פסקאות",
  items: "פריטים",
  value: "ערך",
  label: "תווית",
  tiers: "סכומים",
  amount: "סכום (₪)",
  description: "תיאור",
  highlighted: "מובלט",
  quote: "ציטוט",
  name: "שם",
  role: "תפקיד",
  steps: "שלבים",
  question: "שאלה",
  answer: "תשובה",
  subtext: "טקסט משנה",
  aboutText: "על הארגון",
  legalText: "שורת זכויות",
  image: "תמונה",
};

function labelFor(key: string): string {
  return FIELD_LABELS[key] || key;
}

const LONG_FIELDS = new Set([
  "quote",
  "answer",
  "description",
  "aboutText",
  "subheadline",
  "subtext",
]);

type Value = string | number | boolean | Value[] | { [k: string]: Value };

function cloneItem(item: Value): Value {
  return JSON.parse(JSON.stringify(item));
}

function FieldInput({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: Value;
  onChange: (v: Value) => void;
}) {
  if (typeof value === "string") {
    if (fieldKey === "image" || fieldKey.toLowerCase().endsWith("image")) {
      return <ImageField value={value} onChange={onChange} label={labelFor(fieldKey)} />;
    }
    const long = LONG_FIELDS.has(fieldKey) || value.length > 80;
    return (
      <label className="block">
        <span className="mb-0.5 block text-xs font-medium text-slate-500">
          {labelFor(fieldKey)}
        </span>
        {long ? (
          <textarea
            value={value}
            rows={Math.min(6, Math.max(2, Math.ceil(value.length / 70)))}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
          />
        )}
      </label>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block">
        <span className="mb-0.5 block text-xs font-medium text-slate-500">
          {labelFor(fieldKey)}
        </span>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-32 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
        />
      </label>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {labelFor(fieldKey)}
      </label>
    );
  }

  if (Array.isArray(value)) {
    return (
      <fieldset className="space-y-2">
        <legend className="text-xs font-medium text-slate-500">{labelFor(fieldKey)}</legend>
        {value.map((item, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-1 flex justify-end gap-2 text-xs">
              <button
                type="button"
                disabled={value.length <= 1}
                onClick={() => {
                  const next = [...value];
                  next.splice(i, 1);
                  onChange(next);
                }}
                className="text-red-600 hover:underline disabled:opacity-40"
              >
                מחיקה
              </button>
            </div>
            <FieldInput
              fieldKey={`${fieldKey}[]`}
              value={item}
              onChange={(v) => {
                const next = [...value];
                next[i] = v;
                onChange(next);
              }}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            const template = value.length
              ? cloneItem(value[value.length - 1])
              : "";
            onChange([...value, template]);
          }}
          className="rounded-lg border border-dashed border-slate-300 px-3 py-1 text-xs text-slate-500 hover:border-brand-blue hover:text-brand-blue"
        >
          + הוספת פריט
        </button>
      </fieldset>
    );
  }

  // object
  return (
    <div className="space-y-2">
      {Object.entries(value).map(([k, v]) => (
        <FieldInput
          key={k}
          fieldKey={k}
          value={v}
          onChange={(nv) => onChange({ ...value, [k]: nv })}
        />
      ))}
    </div>
  );
}

export default function ContentFields({
  content,
  onChange,
}: {
  content: Record<string, Value>;
  onChange: (content: Record<string, Value>) => void;
}) {
  return (
    <div className="space-y-3">
      {Object.entries(content).map(([key, value]) => (
        <FieldInput
          key={key}
          fieldKey={key}
          value={value}
          onChange={(v) => onChange({ ...content, [key]: v })}
        />
      ))}
    </div>
  );
}
