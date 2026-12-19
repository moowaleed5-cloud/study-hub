import { subjects } from "@/data/subjects";
import SubjectGrid from "@/components/SubjectGrid";

export default function Home() {
  return (
    <main className="wrap">
      <h1 className="large-title">موادك الدراسية</h1>
      <p className="lead">
        {subjects.length} {subjects.length === 1 ? "مادة" : "مواد"}. اختار مادة، اقرا المحتوى، وخلّص بالاختبار.
      </p>
      <SubjectGrid subjects={subjects} />
    </main>
  );
}
