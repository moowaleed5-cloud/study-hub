"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";
import SegmentedControl from "./SegmentedControl";
import SummaryView from "./SummaryView";
import QuizView from "./QuizView";
import PdfReader from "./PdfReader";

type Tab = "pdf" | "summary" | "quiz";

const EASE = [0.32, 0.72, 0, 1] as const;

export default function SubjectScreen({ subject }: { subject: Subject }) {
  const [tab, setTab] = useState<Tab>("pdf");
  const reduce = useReducedMotion();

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
          <p className="subject-summary">{subject.summary}</p>
        </div>
      </div>

      <SegmentedControl
        items={[
          { value: "pdf", label: "القراءة" },
          { value: "summary", label: "الملخص" },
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
          {tab === "pdf" ? <PdfReader src={subject.pdf} title={subject.title} /> : null}
          {tab === "summary" ? <SummaryView subject={subject} /> : null}
          {tab === "quiz" ? <QuizView subject={subject} /> : null}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
