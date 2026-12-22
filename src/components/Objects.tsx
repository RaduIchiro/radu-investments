/**
 * Small cut-out pictures of the landscape, one per section: a summit under the sun (performance),
 * rock strata (allocation), pines (positions), a tent pitched at the end of a stage (closed
 * positions), a compass (method), and the way back home.
 * Decorative (aria-hidden); the labels live next to them. Colours follow the theme.
 */
import type { SectionId } from "../content";

interface Props {
  className?: string;
}

export function SectionIcon({ id, className }: Props & { id: SectionId | "home" }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="var(--l-sky2)" stroke="var(--l-cut)" strokeWidth="2" />
      {id === "performance" && (
        <g>
          <circle cx="31" cy="17" r="6" fill="var(--l-sun1)" />
          <path d="M6 36 L17 19 L22 25 L28 16 L42 36 Z" fill="var(--l-rock)" stroke="var(--l-cut)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M28 16 L24 26 L30 36 L42 36 Z" fill="var(--l-rock2)" opacity="0.6" />
          <path d="M27.5 16.5 v-4 l3 1.2 l-3 1.2" fill="var(--l-figure)" stroke="var(--l-figure)" strokeWidth="0.8" />
        </g>
      )}
      {id === "allocation" && (
        <g stroke="var(--l-cut)" strokeWidth="1.2">
          <path d="M5 22 C12 19 18 23 24 21 C31 19 37 22 43 20 L43 28 C36 30 31 27 24 29 C17 31 11 28 5 30 Z" fill="var(--l-canyon3)" />
          <path d="M5 30 C11 28 17 31 24 29 C31 27 36 30 43 28 L43 35 C36 37 30 34 24 36 C17 38 11 35 5 37 Z" fill="var(--l-canyon)" />
          <path d="M5 37 C11 35 17 38 24 36 C30 34 36 37 43 35 L41 40 C34 44 14 44 7 40 Z" fill="var(--l-canyon2)" />
          <path d="M5 22 C12 19 18 23 24 21 C31 19 37 22 43 20 L41 14 C33 6 15 6 7 14 Z" fill="var(--l-rock3)" />
        </g>
      )}
      {id === "positions" && (
        <g stroke="var(--l-cut)" strokeWidth="1.2" strokeLinejoin="round">
          <rect x="3" y="34" width="42" height="9" fill="var(--l-grass)" stroke="none" />
          <path d="M15 8 L23 22 L19 22 L25 32 L19 32 L19 38 L11 38 L11 32 L5 32 L11 22 L7 22 Z" fill="var(--l-pine3)" />
          <path d="M33 12 L40 25 L37 25 L42 34 L36 34 L36 39 L30 39 L30 34 L24 34 L29 25 L26 25 Z" fill="var(--l-pine)" />
        </g>
      )}
      {id === "closed" && (
        <g stroke="var(--l-cut)" strokeWidth="1.2" strokeLinejoin="round">
          <rect x="3" y="35" width="42" height="8" fill="var(--l-grass)" stroke="none" />
          <path d="M8 36 L22 13 L36 36 Z" fill="var(--l-autumn)" />
          <path d="M22 13 L18 36 L26 36 Z" fill="var(--l-rock2)" />
          <path d="M22 13 L22 9" stroke="var(--l-figure)" strokeWidth="1.4" />
          <path d="M22 9 L27 10.5 L22 12" fill="var(--l-sun1)" />
          <circle cx="38" cy="31" r="2.4" fill="var(--l-sun1)" stroke="none" />
          <path d="M34.5 36 L41.5 36" stroke="var(--l-rock2)" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      {id === "method" && (
        <g>
          <circle cx="24" cy="24" r="13" fill="var(--surface)" stroke="var(--l-rock2)" strokeWidth="2" />
          <path d="M24 12 L27.5 24 L24 36 L20.5 24 Z" fill="var(--l-rock)" />
          <path d="M24 24 L27.5 24 L24 36 Z" fill="var(--l-snow3)" />
          <circle cx="24" cy="24" r="2" fill="var(--l-figure)" />
        </g>
      )}
      {id === "home" && (
        <g stroke="var(--l-cut)" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M12 24 L24 13 L36 24 L36 37 L12 37 Z" fill="var(--l-autumn)" />
          <path d="M9 25 L24 11 L39 25" fill="none" stroke="var(--l-rock2)" strokeWidth="3" strokeLinecap="round" />
          <rect x="21" y="28" width="6" height="9" fill="var(--l-sun1)" stroke="none" />
        </g>
      )}
    </svg>
  );
}

/** the same pictures under their former names (dock and contents) */
export const AppIcon = SectionIcon;
export const DESK_OBJECT: Record<SectionId, (p: Props) => JSX.Element> = {
  performance: (p) => <SectionIcon id="performance" {...p} />,
  allocation: (p) => <SectionIcon id="allocation" {...p} />,
  positions: (p) => <SectionIcon id="positions" {...p} />,
  closed: (p) => <SectionIcon id="closed" {...p} />,
  method: (p) => <SectionIcon id="method" {...p} />
};
