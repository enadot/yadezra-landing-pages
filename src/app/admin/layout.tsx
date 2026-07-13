import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";

export const metadata = { robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-bold text-brand-blue">
              יד עזרא ושולמית · דפי נחיתה
            </Link>
            <Link href="/admin" className="text-sm text-slate-600 hover:text-brand-blue">
              דפים
            </Link>
            <Link href="/admin/templates" className="text-sm text-slate-600 hover:text-brand-blue">
              תבניות
            </Link>
            <Link
              href="/admin/new"
              className="rounded-lg bg-brand-orange px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-orange-dark"
            >
              + דף חדש
            </Link>
          </div>
          <LogoutButton />
        </div>
      </nav>
      {children}
    </div>
  );
}
