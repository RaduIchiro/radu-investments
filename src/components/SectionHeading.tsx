import styles from "./SectionHeading.module.css";
import { Reveal } from "./Reveal";
import { cx } from "../lib/css";

interface Props {
  id?: string;
  kicker: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
}

export function SectionHeading({ id, kicker, title, intro, align = "center" }: Props) {
  return (
    <Reveal className={cx(styles.heading, align === "left" && styles.left)}>
      <div className="eyebrow">{kicker}</div>
      <h2 id={id}>{title}</h2>
      {intro && <p>{intro}</p>}
    </Reveal>
  );
}
