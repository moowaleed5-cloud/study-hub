"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";

const EASE = [0.32, 0.72, 0, 1] as const;

export default function SubjectGrid({ subjects }: { subjects: Subject[] }) {
  const reduce = useReducedMotion();

  return (
    <div className="grid">
      {subjects.map((s, i) => (
        <motion.div
          key={s.slug}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE, delay: reduce ? 0 : Math.min(i * 0.05, 0.3) }}
        >
          <Link href={`/subject/${s.slug}/`} className="card" aria-label={s.title}>
            <div className="card-top">
              <span
                className="card-icon"
                style={{ background: `${s.tint}1f`, color: s.tint }}
                aria-hidden="true"
              >
                {s.icon}
              </span>
              <div>
                <h2 className="card-title">{s.title}</h2>
                <p className="card-sub">{s.subtitle}</p>
              </div>
            </div>
            <p className="card-summary">{s.summary}</p>
            <div className="card-foot">
              <span className="chip">{s.chapters.length} فصول</span>
              <span className="chip">{s.quiz.length} أسئلة</span>
              {s.sample ? <span className="chip chip-sample">تجريبي</span> : null}
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
