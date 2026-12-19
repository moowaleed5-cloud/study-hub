import { subjects } from "@/data/subjects";
import SubjectCard from "@/components/SubjectCard";

export default function Home() {
  return (
    <main className="wrap">
      <h1 className="large-title">موادك الدراسية</h1>
      <p className="lead">{subjects.length} مواد. اختار مادة، ذاكر الملخص، وخلّص بالاختبار.</p>
      <div className="grid">
        {subjects.map((s, i) => <SubjectCard key={s.slug} s={s} i={i} />)}
      </div>
    </main>
  );
}
