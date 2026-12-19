"use client";

import { useEffect, useRef, useState } from "react";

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

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const docRef = useRef<PdfDoc | null>(null);
  const libraryRef = useRef<unknown>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [rendering, setRendering] = useState(false);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = wrapRef.current;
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
    setPage(1);
    setPages(0);
    docRef.current = null;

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
        libraryRef.current = library;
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

  useEffect(() => {
    if (status !== "ready") return;
    const document = docRef.current;
    const canvas = canvasRef.current;
    if (!document || !canvas) return;

    let cancelled = false;
    setRendering(true);

    (async () => {
      try {
        const pdfPage = document.getPage(page - 1);
        const { originalWidth } = pdfPage.getOriginalSize();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const available = width > 0 ? width : 640;
        const scale = (available / originalWidth) * zoom * dpr;
        const output = await pdfPage.render({ scale, colorSpace: "RGBA" });
        pdfPage.close?.();
        if (cancelled) return;

        canvas.width = output.width;
        canvas.height = output.height;
        canvas.style.width = `${Math.round(output.width / dpr)}px`;
        canvas.style.height = `${Math.round(output.height / dpr)}px`;

        const context = canvas.getContext("2d");
        if (!context) return;
        const image = context.createImageData(output.width, output.height);
        image.data.set(output.data);
        context.putImageData(image, 0, 0);
        setRendering(false);
      } catch {
        if (!cancelled) {
          setRendering(false);
          setStatus("error");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, page, zoom, width]);

  const go = (next: number) => {
    if (pages === 0) return;
    setPage(Math.min(Math.max(next, 1), pages));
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
      <div className="pdf-stage" ref={wrapRef}>
        {status === "loading" ? <div className="pdf-skeleton" aria-label="بيحمّل الملف" /> : null}
        <canvas
          ref={canvasRef}
          className="pdf-page"
          style={{ display: status === "ready" ? "block" : "none", opacity: rendering ? 0.72 : 1 }}
          aria-label={`${title} — صفحة ${page} من ${pages || "؟"}`}
          role="img"
        />
      </div>

      <div className="pdf-bar" role="group" aria-label="التحكم في الصفحات">
        <div className="pdf-group">
          <button type="button" className="pdf-btn" onClick={() => go(page - 1)} disabled={page <= 1} aria-label="الصفحة السابقة">
            <svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true">
              <path d="M2 1l6 7-6 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="pdf-btn" onClick={() => go(page + 1)} disabled={page >= pages} aria-label="الصفحة اللي بعدها">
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
            value={page}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isFinite(next)) go(next);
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
