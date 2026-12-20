import { subjects } from "@/data/subjects";
import BookGrid from "@/components/BookGrid";

export default function Home() {
  return (
    <main className="wrap wrap-home">
      <h1 className="home-title">تبدأ بمذاكرة إيه النهارده؟</h1>
      <p className="home-sub">
        {subjects.length.toLocaleString("ar-EG")} مواد على الرف. دوس على الغلاف، واقرا الكتاب والشيتات والأسئلة المتوقعة.
      </p>
      <BookGrid subjects={subjects} />
    </main>
  );
}
