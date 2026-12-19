import { notFound } from "next/navigation";
import { subjects } from "@/data/subjects";
import SubjectScreen from "@/components/SubjectScreen";

export function generateStaticParams() {
  return subjects.map((s) => ({ slug: s.slug }));
}

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const subject = subjects.find((s) => s.slug === slug);
  if (!subject) notFound();
  return <SubjectScreen subject={subject} />;
}
