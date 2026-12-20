import type { Subject } from "./types";

/*
 * كل مادة هنا بتبقى غلاف كتاب في الصفحة الرئيسية، وعدد الأغلفة = طول المصفوفة.
 *
 * صفحة المادة فيها تلات أقسام، وكل قسم فيه ملفات المادة زي ما هي:
 *   book    = الكتاب
 *   scanned = الشيتات المصورة
 *   retyped = الشيتات المعاد كتابتها
 *
 * ملفات الـ PDF بتتحط في public/pdfs، والمسار هنا بيبدأ بـ /pdfs.
 * مفيش محتوى مكتوب بإيدنا: أي ملف بيوصل بيتحط زي ما هو.
 *
 * ألوان الأغلفة دي متأكد إن النص الأبيض عليها بيعدي 4.5:1.
 */
export const subjects: Subject[] = [
  {
    slug: "ethics",
    title: "أخلاقيات الأعمال والحوكمة",
    subtitle: "الكتاب",
    icon: "⚖️",
    cover: "#6d3fd4",
    art: "layers",
    exam: "الأحد ٢٧ ديسمبر · ١٠–١٢",
    examDate: "2026-12-27",
    book: [{ label: "الكتاب", pdf: "/pdfs/ethics.pdf" }],
    scanned: [
    {
      label: "الشيتات المصورة",
      pdf: "/pdfs/questions/%D8%A3%D8%AE%D9%84%D8%A7%D9%82%D9%8A%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A3%D8%B9%D9%85%D8%A7%D9%84%20%D9%88%D8%A7%D9%84%D8%AD%D9%88%D9%83%D9%85%D8%A9.pdf",
      toc: [
        { label: "النموذج الأول — صواب وغلط ومقالي", pages: "ص 1-2" },
        { label: "النموذج الثاني — صواب وغلط ومقالي", pages: "ص 3-4" },
        { label: "النموذج الثالث — صواب وغلط واختياري ومقالي", pages: "ص 5-8" },
        { label: "النموذج الرابع — صواب وغلط واختياري ومقالي", pages: "ص 9-12" },
        { label: "شيتات اختيار من متعدد عامة", pages: "ص 13-16" }
      ],
    },
  ],
  retyped: [
    {
      label: "الشيتات المعاد كتابتها",
      pdf: "/pdfs/retyped/%D8%A3%D8%AE%D9%84%D8%A7%D9%82%D9%8A%D8%A7%D8%AA%20%D8%A7%D9%84%D8%A3%D8%B9%D9%85%D8%A7%D9%84%20%D9%88%D8%A7%D9%84%D8%AD%D9%88%D9%83%D9%85%D8%A9.pdf",
    },
  ],
  },
  {
    slug: "accounting",
    title: "المحاسبة المتوسطة (١)",
    subtitle: "الكتاب",
    icon: "🧾",
    cover: "#0a5f8c",
    art: "grid",
    exam: "الثلاثاء ٢٩ ديسمبر · ١٠–١٢",
    examDate: "2026-12-29",
    book: [{ label: "الكتاب", pdf: "/pdfs/accounting.pdf" }],
    scanned: [
    {
      label: "الشيتات المصورة",
      pdf: "/pdfs/questions/%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D8%B3%D8%A8%D8%A9%20%D8%A7%D9%84%D9%85%D8%AA%D9%88%D8%B3%D8%B7%D8%A9%20%D9%A1.pdf",
      toc: [
        { label: "النموذج الأول", pages: "ص 1-2" },
        { label: "النموذج الثاني", pages: "ص 3-5" },
        { label: "النموذج الثالث", pages: "ص 6-8" },
        { label: "النموذج الرابع", pages: "ص 9-11" },
        { label: "النموذج الخامس", pages: "ص 12-15" }
      ],
    },
  ],
  retyped: [
    {
      label: "الشيتات المعاد كتابتها",
      pdf: "/pdfs/retyped/%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D8%B3%D8%A8%D8%A9%20%D8%A7%D9%84%D9%85%D8%AA%D9%88%D8%B3%D8%B7%D8%A9%20%D9%A1.pdf",
    },
  ],
  },
  {
    slug: "investment",
    title: "مبدأ الاستثمار",
    subtitle: "الكتاب",
    icon: "📈",
    cover: "#10695a",
    art: "chart",
    exam: "الخميس ٣١ ديسمبر · ١٠–١٢",
    examDate: "2026-12-31",
    book: [{ label: "الكتاب", pdf: "/pdfs/investment.pdf" }],
    scanned: [
    {
      label: "الشيتات المصورة",
      pdf: "/pdfs/questions/%D9%85%D8%A8%D8%AF%D8%A3%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%AB%D9%85%D8%A7%D8%B1.pdf",
      toc: [
        { label: "بنك أسئلة مادة مبادئ الاستثمار وإجاباته", pages: "ص 1-2" },
        { label: "السؤال الأول والثاني — صواب وغلط ومقالي", pages: "ص 3-4" },
        { label: "السؤال الثالث — صواب وغلط", pages: "ص 5-6" },
        { label: "صواب وغلط وجدول", pages: "ص 7" },
        { label: "إجابات بخط الإيد", pages: "ص 8-10" }
      ],
    },
  ],
  retyped: [
    {
      label: "الشيتات المعاد كتابتها",
      pdf: "/pdfs/retyped/%D9%85%D8%A8%D8%AF%D8%A3%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%AB%D9%85%D8%A7%D8%B1.pdf",
    },
  ],
  },
  {
    slug: "macro",
    title: "مبادئ الاقتصاد الكلي",
    subtitle: "الكتاب",
    icon: "🌍",
    cover: "#8a4b12",
    art: "curve",
    exam: "الأحد ٣ يناير · ١٠–١٢",
    examDate: "2027-01-03",
    book: [{ label: "الكتاب", pdf: "/pdfs/macro.pdf" }],
    scanned: [
    {
      label: "الشيتات المصورة",
      pdf: "/pdfs/questions/%D9%85%D8%A8%D8%A7%D8%AF%D8%A6%20%D8%A7%D9%84%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF%20%D8%A7%D9%84%D9%83%D9%84%D9%8A.pdf",
      toc: [
        { label: "صح وغلط 1-45", pages: "ص 1-2" },
        { label: "أسئلة مقالية وتعريفات", pages: "ص 3-6" },
        { label: "صح وغلط ومقالي", pages: "ص 7" },
        { label: "إجابات بخط اليد — السؤال الرابع والخامس", pages: "ص 8" }
      ],
    },
  ],
  retyped: [
    {
      label: "الشيتات المعاد كتابتها",
      pdf: "/pdfs/retyped/%D9%85%D8%A8%D8%A7%D8%AF%D8%A6%20%D8%A7%D9%84%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF%20%D8%A7%D9%84%D9%83%D9%84%D9%8A.pdf",
    },
  ],
  },
  {
    slug: "insurance",
    title: "التأمين وإدارة المخاطر",
    subtitle: "الكتاب",
    icon: "🛡️",
    cover: "#7a2f5e",
    art: "route",
    exam: "الثلاثاء ٥ يناير · ١٠–١٢",
    examDate: "2027-01-05",
    book: [{ label: "الكتاب", pdf: "/pdfs/insurance.pdf" }],
    scanned: [
    {
      label: "الشيتات المصورة",
      pdf: "/pdfs/questions/%D8%A7%D9%84%D8%AA%D8%A3%D9%85%D9%8A%D9%86%20%D9%88%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9%20%D8%A7%D9%84%D9%85%D8%AE%D8%A7%D8%B7%D8%B1.pdf",
      toc: [
        { label: "شيت مادة التأمين — صح وغلط 1-60", pages: "ص 1-2" },
        { label: "التطبيقات", pages: "ص 3-8" },
        { label: "صح وغلط ومسألة تعويض", pages: "ص 9" },
        { label: "جدول حسابي بخط الإيد", pages: "ص 10" }
      ],
    },
  ],
  retyped: [
    {
      label: "الشيتات المعاد كتابتها",
      pdf: "/pdfs/retyped/%D8%A7%D9%84%D8%AA%D8%A3%D9%85%D9%8A%D9%86%20%D9%88%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9%20%D8%A7%D9%84%D9%85%D8%AE%D8%A7%D8%B7%D8%B1.pdf",
    },
  ],
  },
];
