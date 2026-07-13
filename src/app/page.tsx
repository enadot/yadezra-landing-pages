import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold text-brand-blue">יד עזרא ושולמית</h1>
      <p className="text-slate-600">מערכת דפי נחיתה</p>
      <Link
        href="/admin"
        className="rounded-lg bg-brand-blue px-5 py-2.5 font-semibold text-white hover:bg-brand-blue-dark"
      >
        כניסה למערכת הניהול
      </Link>
    </main>
  );
}
