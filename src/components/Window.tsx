import type { ReactNode } from "react";
import { SECTION_ORDER, type SectionId } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { SectionIcon } from "./Objects";
import { Reveal } from "./Reveal";
import styles from "./Window.module.css";

interface Props {
  id: SectionId;
  /** kept for the copy file; no longer shown */
  file?: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}

/**
 * A section, as a sheet of paper torn along the top and pasted on the page: a strip of washi tape
 * carries its name and a small cut-out of the landscape, then the title, then the content.
 */
export function Window({ id, title, intro, children, className }: Props) {
  const { t } = usePrefs();
  const ink = SECTION_ORDER.find((s) => s.id === id)?.ink ?? "yellow";
  const sticker = (
    <span className={cx(styles.sticker, styles[`st-${id}`])} aria-hidden="true">
      <SectionIcon id={id} className={styles.stickerArt} />
      <span className={cx("tape", styles.stickerTape)} />
    </span>
  );
  return (
    <section className="band" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <Reveal className={cx(styles.sheet, className)}>
          {/* still outline that casts the sheet's shadow (see Window.module.css) */}
          <span className={styles.shadow} aria-hidden="true">
            <span className={cx("torn-top", styles.outline)} />
            {sticker}
          </span>
          <div className={cx("torn-top", styles.paper)}>
            <p className={styles.kicker}>
              <SectionIcon id={id} className={styles.icon} />
              <span className={`hl hl-${ink} ${styles.label}`}>{t.sections[id]}</span>
            </p>
            <h2 id={`${id}-title`} className={styles.title}>
              {title}
            </h2>
            {intro && <p className={styles.intro}>{intro}</p>}
            {children}
          </div>
          {sticker}
        </Reveal>
      </div>
    </section>
  );
}
