"use client";
import { useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import type { Subject } from "@/data/types";
import Quiz from "./Quiz";

const tabs = [["read", "المذاكرة"], ["quiz", "الاختبار"]] as const;

export default function SubjectView({ s }: { s: Subject }) {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("read");
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <>
      {tab === "read" && <motion.div className="progress" style={{ scaleX }} />}
      <div className="seg" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {tab === k && <motion.span layoutId="seg" className="pill-bg" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span style={{ position: "relative" }}>{label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {tab === "read" && (
            <article className="reader">
              {s.chapters.map((c) => (
                <section key={c.title}>
                  <h2>{c.title}</h2>
                  {c.blocks.map((b, i) =>
                    b.type === "h" ? <h3 key={i}>{b.text}</h3> :
                    b.type === "p" ? <p key={i}>{b.text}</p> :
                    b.type === "note" ? <div className="note" key={i}>{b.text}</div> :
                    <ul key={i}>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  )}
                </section>
              ))}
            </article>
          )}
          {tab === "quiz" && <Quiz questions={s.quiz} />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
