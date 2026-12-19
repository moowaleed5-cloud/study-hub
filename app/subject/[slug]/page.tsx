import Link from "next/link";
import { notFound } from "next/navigation";
import { subjects } from "@/data/subjects";
import SubjectView from "@/components/SubjectView";

export function generateStaticParams() { return subjects.map((s) => ({ slug: s.slug })); }

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = subjects.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <main className="wrap">
      <Link href="/" className="back">‹ كل المواد</Link>
      <h1 className="large-title">{s.title}</h1>
      <SubjectView s={s} />
    </main>
  );
}
