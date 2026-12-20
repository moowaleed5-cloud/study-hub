import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import SWRegister from "@/components/SWRegister";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "مكتبة المذاكرة",
  description: "مواد دراسية: الكتاب والشيتات والأسئلة المتوقعة، صفحة صفحة",
  manifest: `${base}/manifest.webmanifest`,
  icons: { icon: `${base}/icon-192.png`, apple: `${base}/icon-192.png` },
  appleWebApp: { capable: true, title: "المذاكرة", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="nav">
          <div className="nav-in">
            <Link href="/" className="nav-title">
              مكتبة المذاكرة
            </Link>
            <span className="nav-sub">كتب وشيتات وأسئلة</span>
          </div>
        </header>
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
