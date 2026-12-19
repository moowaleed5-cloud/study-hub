"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";

const EASE = [0.32, 0.72, 0, 1] as const;
const KEYS = ["أ", "ب", "ج", "د", "هـ"];

export default function QuizView({ subject }: { subject: Subject }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const total = subject.quiz.length;

  if (total === 0) {
    return (
      <div className="empty">
        <h3>مفيش أسئلة لسه</h3>
        <p>
          حط أسئلة المادة في <code>data/subjects.ts</code> تحت <code>quiz</code>: نص السؤال، الاختيارات، رقم الاختيار
          الصح في <code>answer</code>، وشرح قصير.
        </p>
      </div>
    );
  }

  const question = subject.quiz[index];
  const answered = picked !== null;

  function pick(option: number) {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) setScore((value) => value + 1);
  }

  function next() {
    if (index + 1 >= total) {
      setDone(true);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    const perfect = score === total;
    return (
      <div className="quiz-card">
        <div className="result">
          <p className="result-score">
            {score}/{total}
          </p>
          <p className="result-label">{perfect ? "كل الأسئلة صح" : "نتيجتك في الاختبار"}</p>
          <p className="result-note">
            {perfect
              ? "خلصت المادة كاملة صح. تقدر ترجع تقرا أي فصل من تبويب القراءة."
              : "ارجع للفصل اللي غلطت فيه من تبويب القراءة، وبعدين جرب تاني."}
          </p>
        </div>
        <div className="quiz-actions" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={restart}>
            جرب تاني
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-card">
      <div className="quiz-meta">
        <span className="quiz-count">
          سؤال {index + 1} من {total}
        </span>
        <span className="quiz-score">صح {score}</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={index}
          initial={reduce ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
        >
          <h2 className="quiz-prompt">{question.prompt}</h2>
          <div className="options">
            {question.options.map((option, i) => {
              const isPicked = picked === i;
              const isCorrect = i === question.answer;
              const className = [
                "option",
                answered && isCorrect ? "option-correct" : "",
                answered && isPicked && !isCorrect ? "option-wrong" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <motion.button
                  key={i}
                  type="button"
                  className={className}
                  onClick={() => pick(i)}
                  disabled={answered}
                  whileTap={answered || reduce ? undefined : { scale: 0.99 }}
                >
                  <span className="option-key" aria-hidden="true">
                    {KEYS[i] ?? i + 1}
                  </span>
                  <span>{option}</span>
                </motion.button>
              );
            })}
          </div>

          {answered ? (
            <motion.div
              className="explain"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
            >
              <strong>{picked === question.answer ? "صح. " : "الإجابة الصح غير كده. "}</strong>
              {question.explain}
            </motion.div>
          ) : null}

          <div className="quiz-actions">
            <button type="button" className="btn btn-primary" onClick={next} disabled={!answered}>
              {index + 1 >= total ? "شوف النتيجة" : "السؤال اللي بعده"}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
