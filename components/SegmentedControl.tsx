"use client";

import { motion, useReducedMotion } from "framer-motion";

type Props<T extends string> = {
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

const EASE = [0.32, 0.72, 0, 1] as const;

export default function SegmentedControl<T extends string>({ items, value, onChange }: Props<T>) {
  const reduce = useReducedMotion();

  return (
    <div className="segment" role="tablist" aria-label="أقسام المادة">
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(item.value)}
          >
            {selected ? (
              <motion.span
                layoutId="segment-pill"
                className="segment-pill"
                transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
              />
            ) : null}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
