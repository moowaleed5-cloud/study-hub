// أشكال البيانات اللي التطبيق بيقرا منها. عدّل في data/subjects.ts بس.
export type Block =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "note"; text: string }
  | { type: "quote"; text: string };

export type Chapter = {
  id: string;
  title: string;
  blocks: Block[];
};

export type Question = {
  id: string;
  prompt: string;
  options: string[];
  /** ترتيب الاختيار الصح، من صفر */
  answer: number;
  explain: string;
};

/** رسمة الخط الرفيع على غلاف المادة */
export type ArtKind = "chart" | "curve" | "route" | "layers" | "grid";

export type Subject = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  /** لون الغلاف، hex — النص الأبيض عليه لازم يعدّي 4.5:1 */
  cover: string;
  art: ArtKind;
  summary: string;
  /** true معناها محتوى تجريبي مكانه، مش مادة حقيقية */
  sample?: boolean;
  /** مسار ملف الـ PDF جوه public، مثال: /pdfs/sample.pdf */
  pdf: string;
  chapters: Chapter[];
  quiz: Question[];
};
