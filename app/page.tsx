import { subjects } from "@/data/subjects";
import BookGrid from "@/components/BookGrid";

export default function Home() {
  return (
    <main className="wrap wrap-home">
      <h1 className="home-title">تبدأ بمذاكرة إيه النهارده؟</h1>
      <p className="home-sub">
        {subjects.length} {subjects.length === 1 ? "مادة" : "مواد"} على الرف. دوس على الغلاف، اقرا الملف، وجرب الاختبار.
      </p>
      <BookGrid subjects={subjects} />
    </main>
  );
}
