import type { Subject } from "./types";

/*
 * كل مادة هنا بتبقى غلاف كتاب في الصفحة الرئيسية، وعدد الأغلفة = طول المصفوفة.
 *
 * صفحة المادة فيها تلات أقسام، وكل قسم فيه ملفات المادة زي ما هي:
 *   book      = الكتاب
 *   sheets    = الشيتات
 *   questions = الأسئلة المتوقعة في الميد تيرم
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
    sheets: [],
    questions: [{ label: "الأسئلة المتوقعة", pdf: "/pdfs/questions/ethics.pdf" }],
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
    sheets: [],
    questions: [{ label: "الأسئلة المتوقعة", pdf: "/pdfs/questions/accounting.pdf" }],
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
    sheets: [],
    questions: [{ label: "الأسئلة المتوقعة", pdf: "/pdfs/questions/investment.pdf" }],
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
    sheets: [],
    questions: [{ label: "الأسئلة المتوقعة", pdf: "/pdfs/questions/macro.pdf" }],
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
    sheets: [],
    questions: [{ label: "الأسئلة المتوقعة", pdf: "/pdfs/questions/insurance.pdf" }],
  },
];
