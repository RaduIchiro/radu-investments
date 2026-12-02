import { useRef, type ElementType, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { cx } from "../lib/css";

interface RevealProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/** Fades its content in the first time it scrolls into view. */
export function Reveal({ as: Tag = "div", className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { threshold: 0.12, once: true });
  return (
    <Tag ref={ref} className={cx("reveal", inView && "is-in", className)}>
      {children}
    </Tag>
  );
}
