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

export type Subject = {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  /** لون الكارت، hex */
  tint: string;
  summary: string;
  /** true معناها محتوى تجريبي مكانه، مش مادة حقيقية */
  sample?: boolean;
  chapters: Chapter[];
  quiz: Question[];
};
