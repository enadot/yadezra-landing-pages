import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted Heebo (variable weight 100-900, hebrew + latin subsets)
const heebo = localFont({
  src: [
    { path: "./fonts/Heebo-hebrew.woff2" },
    { path: "./fonts/Heebo-latin.woff2" },
  ],
  display: "swap",
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: "יד עזרא ושולמית",
  description: "עמותת יד עזרא ושולמית — ביטחון תזונתי למשפחות בישראל",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={heebo.variable}>
      <body className="font-sans antialiased bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
