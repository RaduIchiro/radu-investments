import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { DecoDivider } from "./DecoDivider";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import styles from "./Method.module.css";

const ROMAN = ["I", "II", "III", "IV"];

export function Method() {
  const { t } = usePrefs();
  return (
    <section className="band" id="method" aria-labelledby="method-title">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading id="method-title" kicker={t.method.kicker} title={t.method.title} align="left" />
        <Reveal as="ol" className={styles.list}>
          {t.method.items.map((item, i) => (
            <li key={item.title} style={{ "--i": i } as CSSVars}>
              <span className={cx(styles.n)} aria-hidden="true">
                {ROMAN[i]}
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
