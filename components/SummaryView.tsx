"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import type { Block, Subject } from "@/data/types";

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h":
            return <h3 key={i}>{block.text}</h3>;
          case "p":
            return <p key={i}>{block.text}</p>;
          case "list":
            return (
              <ul key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          case "note":
            return (
              <p className="note" key={i}>
                {block.text}
              </p>
            );
          case "quote":
            return (
              <blockquote className="quote" key={i}>
                {block.text}
              </blockquote>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export default function SummaryView({ subject }: { subject: Subject }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });
  const scaleX = reduce ? scrollYProgress : smooth;

  if (subject.chapters.length === 0) {
    return (
      <div className="empty">
        <h3>مفيش محتوى لسه</h3>
        <p>
          حط فصول المادة في <code>data/subjects.ts</code> تحت <code>chapters</code>، وهتظهر هنا للقراءة.
        </p>
      </div>
    );
  }

  return (
    <div className="reader" ref={ref}>
      <div className="progress-track" aria-hidden="true">
        <motion.div className="progress-bar" style={{ scaleX }} />
      </div>

      {subject.chapters.length > 1 ? (
        <nav className="toc" aria-label="فصول المادة">
          {subject.chapters.map((chapter) => (
            <a key={chapter.id} href={`#${chapter.id}`}>
              {chapter.title}
            </a>
          ))}
        </nav>
      ) : null}

      <article className="article">
        {subject.chapters.map((chapter) => (
          <section className="chapter" key={chapter.id}>
            <h2 className="chapter-title" id={chapter.id}>
              {chapter.title}
            </h2>
            <Blocks blocks={chapter.blocks} />
          </section>
        ))}
      </article>
    </div>
  );
}
