import type { ArtKind } from "@/data/types";

const common = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function Art({ kind }: { kind: ArtKind }) {
  return (
    <svg className="book-art" viewBox="0 0 120 84" aria-hidden="true">
      {kind === "chart" ? (
        <g {...common}>
          <path d="M18 66h84" opacity="0.55" />
          <path d="M18 66V16" opacity="0.55" />
          <path d="M26 56l16-12 14 7 18-22 16-9" />
          <circle cx="42" cy="44" r="2.6" />
          <circle cx="58" cy="51" r="2.6" />
          <circle cx="74" cy="29" r="2.6" />
        </g>
      ) : null}
      {kind === "curve" ? (
        <g {...common}>
          <path d="M20 64c18-2 26-40 44-40s20 30 36 32" />
          <path d="M20 24c18 4 26 36 44 36s22-24 36-26" opacity="0.75" />
          <path d="M58 18v50" strokeDasharray="3 4" opacity="0.5" />
          <path d="M20 62h82" opacity="0.4" />
        </g>
      ) : null}
      {kind === "route" ? (
        <g {...common}>
          <path d="M24 58c14 0 14-22 28-22s14 22 28 22 14-26 26-26" strokeDasharray="4 5" />
          <circle cx="24" cy="58" r="3.4" />
          <circle cx="52" cy="36" r="3.4" />
          <path d="M96 26a8 8 0 0 1 8 8c0 6-8 14-8 14s-8-8-8-14a8 8 0 0 1 8-8z" />
          <circle cx="96" cy="34" r="2.4" />
        </g>
      ) : null}
      {kind === "layers" ? (
        <g {...common}>
          <path d="M60 20l32 15-32 15-32-15z" />
          <path d="M28 47l32 15 32-15" opacity="0.8" />
          <path d="M28 59l32 15 32-15" opacity="0.55" />
        </g>
      ) : null}
      {kind === "grid" ? (
        <g {...common}>
          <rect x="26" y="18" width="30" height="24" rx="3" />
          <rect x="64" y="18" width="30" height="24" rx="3" opacity="0.7" />
          <rect x="26" y="48" width="30" height="24" rx="3" opacity="0.7" />
          <rect x="64" y="48" width="30" height="24" rx="3" />
        </g>
      ) : null}
    </svg>
  );
}
