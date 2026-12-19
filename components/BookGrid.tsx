"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Subject } from "@/data/types";
import Art from "./Art";

const EASE = [0.32, 0.72, 0, 1] as const;

export default function BookGrid({ subjects }: { subjects: Subject[] }) {
  const reduce = useReducedMotion();

  return (
    <div className="shelf">
      {subjects.map((s, i) => (
        <motion.div
          key={s.slug}
          className="shelf-item"
          initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE, delay: reduce ? 0 : Math.min(i * 0.06, 0.36) }}
          whileHover={reduce ? undefined : { y: -8 }}
          whileTap={reduce ? undefined : { scale: 0.98 }}
        >
          <Link
            href={`/subject/${s.slug}/`}
            className="book"
            style={{ background: s.cover }}
            aria-label={`${s.title} — ${s.chapters.length} فصول، ${s.quiz.length} أسئلة`}
          >
            <span className="book-spine" aria-hidden="true" />
            <h2 className="book-title">{s.title}</h2>
            <Art kind={s.art} />
            <span className="book-foot">
              {s.sample ? "تجريبي" : "قراءة واختبار"} · {s.chapters.length} فصول
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
