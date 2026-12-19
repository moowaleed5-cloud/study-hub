import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import SWRegister from "@/components/SWRegister";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "مكتبة المذاكرة",
  description: "مواد دراسية بشرح فيديو وملخصات واختبارات",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icon-192.png`, apple: `${base}/icon-192.png` },
  appleWebApp: { capable: true, title: "المذاكرة" },
};
export const viewport: Viewport = { themeColor: "#0071e3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="nav"><div className="nav-in"><Link href="/">مكتبة المذاكرة</Link></div></header>
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
