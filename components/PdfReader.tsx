"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = { src: string; title: string };

type PdfPage = {
  getOriginalSize: () => { originalWidth: number; originalHeight: number };
  render: (options: { scale: number; colorSpace?: "RGBA" }) => Promise<{
    width: number;
    height: number;
    data: Uint8Array;
  }>;
  close?: () => void;
};

type PdfDoc = {
  getPageCount: () => number;
  getPage: (index: number) => PdfPage;
};

export default function PdfReader({ src, title }: Props) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const url = `${base}${src}`;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const docRef = useRef<PdfDoc | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const renderedRef = useRef<Set<number>>(new Set());
  const visibleRef = useRef<Set<number>>(new Set());

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pages, setPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(element);
    setWidth(Math.round(element.clientWidth));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setPages(0);
    setCurrent(1);
    docRef.current = null;
    renderedRef.current.clear();
    visibleRef.current.clear();

    (async () => {
      try {
        const { PDFiumLibrary } = await import("@hyzyla/pdfium");
        const [library, response] = await Promise.all([
          PDFiumLibrary.init({ wasmUrl: `${base}/pdf/pdfium.wasm` }),
          fetch(url),
        ]);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const document = (await library.loadDocument(bytes)) as unknown as PdfDoc;
        if (cancelled) return;
        docRef.current = document;
        setPages(document.getPageCount());
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [url, base]);

  const drawPage = useCallback(
    async (index: number) => {
      const document = docRef.current;
      const canvas = canvasRefs.current[index];
      if (!document || !canvas) return;
      if (renderedRef.current.has(index)) return;
      renderedRef.current.add(index);
      try {
        const pdfPage = document.getPage(index);
        const { originalWidth } = pdfPage.getOriginalSize();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const available = width > 0 ? width : 640;
        const scale = (available / originalWidth) * zoom * dpr;
        const output = await pdfPage.render({ scale, colorSpace: "RGBA" });
        pdfPage.close?.();
        canvas.width = output.width;
        canvas.height = output.height;
        canvas.style.width = `${Math.round(output.width / dpr)}px`;
        canvas.style.height = `${Math.round(output.height / dpr)}px`;
        const context = canvas.getContext("2d");
        if (!context) return;
        const image = context.createImageData(output.width, output.height);
        image.data.set(output.data);
        context.putImageData(image, 0, 0);
        canvas.dataset.ready = "1";
      } catch {
        renderedRef.current.delete(index);
      }
    },
    [width, zoom],
  );

  useEffect(() => {
    if (status !== "ready") return;
    renderedRef.current.clear();
    canvasRefs.current.forEach((canvas) => {
      if (!canvas) return;
      delete canvas.dataset.ready;
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.width = "0px";
      canvas.style.height = "0px";
    });
    Array.from(visibleRef.current).forEach((index) => {
      void drawPage(index);
    });
  }, [status, zoom, width, drawPage]);

  useEffect(() => {
    if (status !== "ready" || pages === 0) return;
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (Number.isNaN(index)) return;
          if (entry.isIntersecting) {
            visibleRef.current.add(index);
            void drawPage(index);
          } else {
            visibleRef.current.delete(index);
          }
        });
      },
      { root: stage, rootMargin: "700px 0px" },
    );
    stage.querySelectorAll<HTMLElement>("[data-index]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [status, pages, drawPage]);

  useEffect(() => {
    if (status !== "ready") return;
    const stage = stageRef.current;
    if (!stage) return;
    const onScroll = () => {
      const nodes = Array.from(stage.querySelectorAll<HTMLElement>("[data-index]"));
      const top = stage.scrollTop + 48;
      let pageNo = 1;
      for (const node of nodes) {
        if (node.offsetTop <= top) pageNo = Number(node.dataset.index) + 1;
      }
      setCurrent(pageNo);
    };
    onScroll();
    stage.addEventListener("scroll", onScroll, { passive: true });
    return () => stage.removeEventListener("scroll", onScroll);
  }, [status, pages]);

  const goTo = (target: number) => {
    const stage = stageRef.current;
    if (!stage || pages === 0) return;
    const pageNo = Math.min(Math.max(target, 1), pages);
    const node = stage.querySelector<HTMLElement>(`[data-index="${pageNo - 1}"]`);
    if (node) stage.scrollTo({ top: node.offsetTop - 8, behavior: "smooth" });
    setCurrent(pageNo);
  };

  if (status === "error") {
    return (
      <div className="empty">
        <h3>مش قادر يفتح ملف الـ PDF</h3>
        <p>
          اتأكد إن الملف موجود في <code>public/pdfs</code> وإن مساره في <code>data/subjects.ts</code> صح.
        </p>
      </div>
    );
  }

  return (
    <div className="pdf-shell">
      <div className="pdf-stage" ref={stageRef}>
        {status === "loading" ? <div className="pdf-skeleton" aria-label="بيحمّل الملف" /> : null}
        {status === "ready"
          ? Array.from({ length: pages }).map((_, index) => (
              <div
                key={index}
                className="pdf-sheet"
                data-index={index}
                aria-label={`${title} — صفحة ${index + 1} من ${pages}`}
              >
                <canvas
                  className="pdf-page"
                  role="img"
                  ref={(element) => {
                    canvasRefs.current[index] = element;
                  }}
                />
                <span className="pdf-page-n" aria-hidden="true">
                  {index + 1}
                </span>
              </div>
            ))
          : null}
      </div>

      <div className="pdf-bar" role="group" aria-label="التحكم في الصفحات">
        <div className="pdf-group">
          <button
            type="button"
            className="pdf-btn"
            onClick={() => goTo(current - 1)}
            disabled={current <= 1}
            aria-label="الصفحة السابقة"
          >
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true">
              <path d="M2 1l6 7-6 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className="pdf-btn"
            onClick={() => goTo(current + 1)}
            disabled={current >= pages}
            aria-label="الصفحة اللي بعدها"
          >
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true">
              <path d="M8 1L2 8l6 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="pdf-counter">
          <label htmlFor="pdf-page-input" className="visually-hidden">
            رقم الصفحة
          </label>
          <input
            id="pdf-page-input"
            className="pdf-input"
            type="number"
            inputMode="numeric"
            min={1}
            max={pages || 1}
            value={current}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isFinite(next)) goTo(next);
            }}
          />
          <span className="pdf-total">/ {pages || "—"}</span>
        </div>

        <div className="pdf-group pdf-group-zoom">
          <button
            type="button"
            className="pdf-btn"
            onClick={() => setZoom((value) => Math.max(0.5, +(value - 0.25).toFixed(2)))}
            disabled={zoom <= 0.5}
            aria-label="تصغير"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
          <span className="pdf-zoom">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="pdf-btn"
            onClick={() => setZoom((value) => Math.min(2, +(value + 0.25).toFixed(2)))}
            disabled={zoom >= 2}
            aria-label="تكبير"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7h10M7 2v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
