"use client";

import { useState } from "react";
import type { SubjectFile } from "@/data/types";
import PdfReader from "./PdfReader";

type Props = {
  files: SubjectFile[];
  /** عنوان القسم زي ما هو */
  title: string;
  /** الرسالة اللي بتظهر لو القسم لسه فاضي */
  empty: string;
  /** اسم المادة، بيتحط في وصف صفحة الـ PDF */
  subjectTitle: string;
};

export default function FileSection({ files, title, empty, subjectTitle }: Props) {
  const [active, setActive] = useState(0);

  if (files.length === 0) {
    return (
      <div className="empty">
        <h3>{title}</h3>
        <p>{empty}</p>
      </div>
    );
  }

  const file = files[Math.min(active, files.length - 1)];

  return (
    <div className="files">
      {files.length > 1 ? (
        <div className="file-tabs" role="tablist" aria-label={title}>
          {files.map((item, i) => (
            <button
              key={item.pdf}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={i === active ? "file-tab file-tab-on" : "file-tab"}
              onClick={() => setActive(i)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      {file.toc && file.toc.length > 0 ? (
        <ol className="toc" aria-label="محتوى الملف بالترتيب">
          {file.toc.map((row, i) => (
            <li key={row.label}>
              <span className="toc-n" aria-hidden="true">{i + 1}</span>
              <span className="toc-label">{row.label}</span>
              <span className="toc-pages">{row.pages}</span>
            </li>
          ))}
        </ol>
      ) : null}

      <PdfReader key={file.pdf} src={file.pdf} title={`${subjectTitle} — ${file.label}`} />
    </div>
  );
}
