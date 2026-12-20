"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";
import SegmentedControl from "./SegmentedControl";
import FileSection from "./FileSection";

type Tab = "book" | "sheets" | "questions";

const EASE = [0.32, 0.72, 0, 1] as const;

/** باقي كام يوم على الامتحان، بيتحسب في المتصفح بعد ما الصفحة تفتح */
function useDaysLeft(examDate: string) {
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const [year, month, day] = examDate.split("-").map(Number);
    const exam = new Date(year, month - 1, day).getTime();
    setDays(Math.round((exam - start) / 86400000));
  }, [examDate]);

  return days;
}

export default function SubjectScreen({ subject }: { subject: Subject }) {
  const [tab, setTab] = useState<Tab>("book");
  const reduce = useReducedMotion();
  const days = useDaysLeft(subject.examDate);

  const countdown =
    days === null
      ? null
      : days > 10
        ? `باقي ${days.toLocaleString("ar-EG")} يوم`
        : days >= 3
          ? `باقي ${days.toLocaleString("ar-EG")} أيام`
          : days === 2
            ? "باقي يومين"
            : days === 1
              ? "باقي يوم"
              : days === 0
                ? "الامتحان النهارده"
                : null;

  return (
    <main className="wrap">
      <Link href="/" className="back">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true">
          <path d="M8 1L2 8l6 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        كل المواد
      </Link>

      <div className="subject-head">
        <span className="subject-swatch" style={{ background: subject.cover }} aria-hidden="true">
          {subject.icon}
        </span>
        <div>
          <h1 className="subject-title">{subject.title}</h1>
          <p className="exam">
            <span className="exam-label">الامتحان</span>
            <span className="exam-when">{subject.exam}</span>
            {countdown ? <span className="exam-days">{countdown}</span> : null}
          </p>
        </div>
      </div>

      <SegmentedControl
        items={[
          { value: "book", label: "الكتاب" },
          { value: "sheets", label: "الشيتات" },
          { value: "questions", label: "الأسئلة المتوقعة في الميد تيرم" },
        ]}
        value={tab}
        onChange={setTab}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
          role="tabpanel"
        >
          {tab === "book" ? (
            <FileSection
              files={subject.book}
              title="الكتاب"
              empty="لسه مفيش كتاب وصل للمادة دي."
              subjectTitle={subject.title}
            />
          ) : null}
          {tab === "sheets" ? (
            <FileSection
              files={subject.sheets}
              title="الشيتات"
              empty="لسه مفيش شيتات وصلت للمادة دي. أول ما تبعتهم، هيتحطوا هنا زي الكتاب."
              subjectTitle={subject.title}
            />
          ) : null}
          {tab === "questions" ? (
            <FileSection
              files={subject.questions}
              title="الأسئلة المتوقعة في الميد تيرم"
              empty="لسه مفيش أسئلة متوقعة وصلت للمادة دي. أول ما تبعتهم، هيتحطوا هنا زي الكتاب."
              subjectTitle={subject.title}
            />
          ) : null}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
