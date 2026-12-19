"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";
import SegmentedControl from "./SegmentedControl";
import ReaderView from "./ReaderView";
import QuizView from "./QuizView";

type Tab = "read" | "quiz";

const EASE = [0.32, 0.72, 0, 1] as const;

export default function SubjectScreen({ subject }: { subject: Subject }) {
  const [tab, setTab] = useState<Tab>("read");
  const reduce = useReducedMotion();

  return (
    <main className="wrap">
      <Link href="/" className="back">
        <svg width="9" height="14" viewBox="0 0 9 14" fill="none" aria-hidden="true">
          <path d="M7.5 1L1.5 7l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        كل المواد
      </Link>

      <div className="subject-head" style={{ marginTop: "var(--space-3)" }}>
        <span className="subject-icon" style={{ background: `${subject.tint}1f`, color: subject.tint }} aria-hidden="true">
          {subject.icon}
        </span>
        <div>
          <h1 className="subject-title">{subject.title}</h1>
          <p className="subject-summary">{subject.summary}</p>
        </div>
      </div>

      <SegmentedControl
        items={[
          { value: "read", label: "القراءة" },
          { value: "quiz", label: "الاختبار" },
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
          {tab === "read" ? <ReaderView subject={subject} /> : <QuizView subject={subject} />}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
