"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Question } from "@/data/types";

export default function Quiz({ questions }: { questions: Question[] }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  if (!questions.length) return <p className="empty">مفيش أسئلة للمادة دي لسه.</p>;

  if (i >= questions.length)
    return (
      <div className="quiz">
        <p className="q">النتيجة: {score} من {questions.length}</p>
        <button className="btn" onClick={() => { setI(0); setPick(null); setScore(0); }}>ابدأ من جديد</button>
      </div>
    );

  const q = questions[i];
  const choose = (n: number) => { if (pick !== null) return; setPick(n); if (n === q.answer) setScore((x) => x + 1); };

  return (
    <div className="quiz">
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.2 }}>
          <p className="pill" style={{ display: "inline-block" }}>سؤال {i + 1} من {questions.length}</p>
          <p className="q" style={{ marginTop: 12 }}>{q.q}</p>
          {q.options.map((o, n) => (
            <button key={o} onClick={() => choose(n)}
              className={"opt" + (pick !== null ? (n === q.answer ? " ok" : n === pick ? " no" : "") : "")}>{o}</button>
          ))}
          {pick !== null && (
            <>
              <p className="note" style={{ marginTop: 16 }}>{q.explain}</p>
              <button className="btn" onClick={() => { setI(i + 1); setPick(null); }}>
                {i + 1 === questions.length ? "شوف النتيجة" : "السؤال التالي"}
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
