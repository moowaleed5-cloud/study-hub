import type { Subject } from "./types";

// أضف كل مادة كعنصر جديد هنا. عدد الكروت في الصفحة الرئيسية = عدد العناصر.
export const subjects: Subject[] = [
  {
    slug: "sample",
    title: "مادة تجريبية",
    subtitle: "استبدلها بأول مادة عندك",
    icon: "📘",
    color: "#0071e3",
    chapters: [
      {
        title: "الفصل الأول",
        blocks: [
          { type: "h", text: "مقدمة" },
          { type: "p", text: "هنا يتحط محتوى الـ PDF بعد إعادة صياغته بشكل مبسط ومنظم." },
          { type: "list", items: ["نقطة أولى", "نقطة تانية", "نقطة تالتة"] },
          { type: "note", text: "ملحوظة مهمة بتظهر في صندوق مميز." },
        ],
      },
    ],
    quiz: [
      {
        q: "سؤال تجريبي: كام عدد أيام الأسبوع؟",
        options: ["5", "6", "7", "8"],
        answer: 2,
        explain: "الأسبوع 7 أيام.",
      },
    ],
  },
];
