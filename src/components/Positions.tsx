import { Fragment, useState } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { Position, ThesisPart } from "../data/types";
import { usePrefs } from "../hooks/usePrefs";
import { pct, signedPct } from "../lib/format";
import { cx } from "../lib/css";
import { DecoDivider } from "./DecoDivider";
import { ChevronIcon } from "./Icons";
import { SectionHeading } from "./SectionHeading";
import styles from "./Positions.module.css";

const PARTS: ThesisPart[] = ["why", "risk", "sell"];

function ThesisView({ position }: { position: Position }) {
  const { t, lang } = usePrefs();
  const thesis = position.thesis;
  if (!thesis || !thesis.approved) return <p className={styles.pending}>{t.positions.pending}</p>;
  return (
    <div className={styles.thesis}>
      {PARTS.map((part) => (
        <div key={part} className={styles.part}>
          <h4>{t.positions.parts[part]}</h4>
          <ul>
            {thesis.points
              .filter((p) => p.part === part)
              .map((p, i) => (
                <li key={i}>
                  <span className={cx(styles.kind, styles[p.kind])}>{t.positions.kinds[p.kind]}</span> {p.text[lang]}
                  {p.source && <span className={styles.source}> — {p.source}</span>}
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Positions() {
  const { t, lang } = usePrefs();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section className="band" id="positions" aria-labelledby="positions-title">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading id="positions-title" kicker={t.positions.kicker} title={t.positions.title} intro={t.positions.intro} align="left" />
        <p className={cx("note", styles.hint)}>{t.positions.scrollHint}</p>
        <div className={styles.scroller} tabIndex={0} role="region" aria-labelledby="positions-title">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col" className={styles.toggleCol}>
                  <span className="sr-only">{t.positions.open}</span>
                </th>
                <th scope="col">{t.positions.ticker}</th>
                <th scope="col">{t.positions.name}</th>
                <th scope="col">{t.positions.type}</th>
                <th scope="col" className={styles.right}>
                  {t.positions.weight}
                </th>
                <th scope="col" className={styles.right}>
                  {t.positions.performance}
                </th>
              </tr>
            </thead>
            <tbody>
              {PORTFOLIO.positions.map((p) => {
                const isOpen = open === p.ticker;
                const rowId = `thesis-${p.ticker}`;
                const perf = p.performance;
                return (
                  <Fragment key={p.ticker}>
                    <tr className={cx(styles.row, isOpen && styles.openRow)}>
                      <td className={styles.toggleCol}>
                        {p.thesis && (
                          <button
                            type="button"
                            className={styles.toggle}
                            aria-expanded={isOpen}
                            aria-controls={rowId}
                            aria-label={`${isOpen ? t.positions.close : t.positions.open} — ${p.ticker}`}
                            onClick={() => setOpen(isOpen ? null : p.ticker)}
                          >
                            <ChevronIcon />
                          </button>
                        )}
                      </td>
                      <th scope="row" className={cx("num", styles.ticker)}>
                        {p.ticker}
                      </th>
                      <td>{p.name[lang]}</td>
                      <td className={styles.type}>{t.positions.types[p.type]}</td>
                      <td className={cx("num", styles.right)}>{pct(p.weight, lang)}</td>
                      <td className={cx("num", styles.right, perf !== null && (perf > 0 ? "up" : perf < 0 ? "down" : undefined))}>
                        {perf === null ? "—" : signedPct(perf, lang)}
                      </td>
                    </tr>
                    {p.thesis && (
                      <tr id={rowId} className={styles.detail} hidden={!isOpen}>
                        <td colSpan={6}>
                          <ThesisView position={p} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="note">{t.positions.note}</p>
      </div>
    </section>
  );
}
