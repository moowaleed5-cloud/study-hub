// أشكال البيانات اللي التطبيق بيقرا منها. عدّل في data/subjects.ts بس.

/** ملف واحد جوه قسم من أقسام المادة (كتاب، شيت، أسئلة متوقعة) */
export type SubjectFile = {
  /** الاسم اللي بيظهر على الزرار لو القسم فيه أكتر من ملف */
  label: string;
  /** مسار ملف الـ PDF جوه public، مثال: /pdfs/ethics.pdf */
  pdf: string;
  /** ترتيب اللي جوه الملف، بالظبط زي ما هو مرتب في الـ PDF */
  toc?: { label: string; pages: string }[];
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
  /** يوم وساعة الامتحان زي ما هو مكتوب */
  exam: string;
  /** تاريخ الامتحان ISO (سنة-شهر-يوم) علشان يحسب باقي كام يوم */
  examDate: string;
  /** الكتاب — ملفات المادة الأصلية زي ما هي */
  book: SubjectFile[];
  /** الشيتات المصورة — صوره اللي هو مصورها */
  scanned: SubjectFile[];
  /** الشيتات المعاد كتابتها — نفس المحتوى مكتوب تاني */
  retyped: SubjectFile[];
};
