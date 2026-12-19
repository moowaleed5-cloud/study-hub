"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Subject } from "@/data/types";

export default function SubjectCard({ s, i }: { s: Subject; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.06, type: "spring", stiffness: 260, damping: 26 }}
      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
    >
      <Link href={`/subject/${s.slug}`} className="card">
        <div className="ico" style={{ background: s.color + "22" }}>{s.icon}</div>
        <h2>{s.title}</h2>
        <p>{s.subtitle}</p>
        <div className="meta">
          <span className="pill">{s.chapters.length} فصول</span>
          <span className="pill">{s.quiz.length} سؤال</span>
        </div>
      </Link>
    </motion.div>
  );
}
