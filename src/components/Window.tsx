import type { ReactNode } from "react";
import type { SectionId } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { AppIcon } from "./Objects";
import { Reveal } from "./Reveal";
import { Selection } from "./Selection";
import styles from "./Window.module.css";

interface Props {
  id: SectionId;
  file: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}

/** A section drawn as an app window: title bar with its file name, then the content. */
export function Window({ id, file, title, intro, children, className }: Props) {
  const { t } = usePrefs();
  return (
    <section className="band" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <Reveal className={cx(styles.window, className)}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.file}>
              <AppIcon id={id} className={styles.icon} />
              {file}
            </span>
            <span className={styles.kind}>{t.sections[id]}</span>
          </div>
          <div className={styles.body}>
            <h2 id={`${id}-title`} className={styles.title}>
              <Selection>{title}</Selection>
            </h2>
            {intro && <p className={styles.intro}>{intro}</p>}
            {children}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
