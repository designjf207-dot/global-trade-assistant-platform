import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { SiteMark } from "@/components/SiteMark";

export const metadata: Metadata = {
  title: "الجسر التجاري العالمي — مساعد التجارة الدولية",
  description:
    "منصة تربط المستوردين والمصدرين والمصانع وشركات الشحن: اكتشاف الموردين، مقارنة العروض، الكلفة الأرضية، مؤشر مخاطر المسار، المستندات، ومتابعة الشحنة.",
};

const NAV = [
  { href: "/", label: "الغلاف" },
  { href: "/discover", label: "اكتشاف الموردين" },
  { href: "/calculator", label: "الكلفة الحقيقية" },
  { href: "/shipment/GS-26-00418", label: "متابعة الشحنة" },
  { href: "/translate", label: "طاولة التفاوض" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <header className="sticky top-0 z-50 border-b border-ink/15 bg-paper/92 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-5 py-3 md:px-8">
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <SiteMark className="h-9 w-9 text-port" />
              <span className="leading-none">
                <span className="block font-display text-[19px] font-bold text-port">الجسر التجاري العالمي</span>
                <span className="doc-label block pt-[3px]">GLOBAL BRIDGE · TRADE DESK</span>
              </span>
            </Link>
            <nav className="hidden flex-1 items-center justify-end gap-1 md:flex">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-none px-3 py-2 text-[13.5px] text-ink2 transition-colors hover:bg-port hover:text-paper"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <a
              href="/discover"
              className="mr-auto border border-stamp bg-stamp px-4 py-2 text-[13px] font-semibold text-paper transition-colors hover:bg-transparent hover:text-stamp md:mr-0"
            >
              اطلب عرضاً موحّداً
            </a>
          </div>
          <div className="border-t border-ink/10 bg-paper2/70">
            <div className="mx-auto flex max-w-[1400px] items-center gap-5 overflow-x-auto px-5 py-1.5 md:px-8">
              <span className="doc-label shrink-0">B/L · HS · INCOTERMS 2020 · CNY/USD 7.18 · EGP 48.50</span>
              <span className="hidden shrink-0 text-[11.5px] text-kraft sm:block">
                أسعار وتقديرات إرشادية للاحتساب الأولي — تُعتمد عند العرض على المخلص الجمركي.
              </span>
            </div>
          </div>
          {/* تنقّل الجوال */}
          <nav className="flex gap-1 overflow-x-auto border-t border-ink/10 bg-card px-3 py-1.5 md:hidden">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="shrink-0 whitespace-nowrap px-3 py-1.5 text-[13px] text-ink2 transition-colors hover:bg-port hover:text-paper"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
        <footer className="mt-20 border-t-2 border-ink bg-deep text-paper">
          <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <SiteMark className="h-10 w-10 text-paper" />
                <span className="font-display text-2xl font-bold">الجسر التجاري العالمي</span>
              </div>
              <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-paper/70">
                ليس سوقاً إلكترونياً آخر، بل مساعداً تجارياً دولياً: من الصورة الأولى للمنتج حتى التخليص والتسليم —
                وكلفة حقيقية محسوبة أمامك بدل سعر معلن.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["اشتراك التجار", "رسوم الصفقات المكتملة", "خدمات التحقق والتوثيق", "عمولات شركات الشحن والتخليص"].map(
                  (r) => (
                    <span key={r} className="border border-paper/25 px-3 py-1 text-[12px] text-paper/75">
                      {r}
                    </span>
                  ),
                )}
              </div>
            </div>
            <div>
              <div className="doc-label text-paper/50">المنصة</div>
              <ul className="mt-4 space-y-2 text-[14px]">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="text-paper/80 transition-colors hover:text-stamp">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="doc-label text-paper/50">مرجعية</div>
              <ul className="mt-4 space-y-2 text-[14px] text-paper/70">
                <li>Incoterms 2020 — شروط التسليم</li>
                <li>النظام المنسق HS — التعريفات</li>
                <li>ISO 2859-1 — حد مقبولية العيوب</li>
                <li>تقرير DHL 2026 — تعقيدات ما بعد الحدود</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-paper/15">
            <div className="mx-auto flex max-w-[1400px] flex-wrap justify-between gap-3 px-5 py-4 md:px-8">
              <span className="doc-label text-paper/45">DOC NO. GB-2026-01 · ISSUED CAIRO</span>
              <span className="doc-label text-paper/45">© 2026 GLOBAL BRIDGE TRADE DESK</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
