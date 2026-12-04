/**
 * Hand-drawn SVG objects of the desk: dock app icons, folders, the four desk objects of the
 * table of contents, and the mouse cursor. All decorative (aria-hidden); labels live next to them.
 */
import type { SectionId } from "../content";

interface Props {
  className?: string;
}

/* ---------- dock app icons (rounded squares) ---------- */

const APP_BG: Record<SectionId | "home", string> = {
  performance: "#2f6feb",
  allocation: "#2c9a5c",
  positions: "#f2b532",
  method: "#e9679a",
  home: "#1b1b1f"
};

export function AppIcon({ id, className }: Props & { id: SectionId | "home" }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill={APP_BG[id]} />
      {id === "home" && <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="10.5" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" />}
      <rect x="1" y="1" width="46" height="23" rx="10" fill="#fff" opacity="0.08" />
      {id === "performance" && (
        <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 33 L19 25 L25 29 L36 16" />
          <path d="M30 16 H36 V22" />
          <path d="M11 37 H37" opacity="0.5" strokeWidth="2" />
        </g>
      )}
      {id === "allocation" && (
        <g>
          <circle cx="24" cy="24" r="12" fill="#fff" />
          <path d="M24 24 V12 A12 12 0 0 1 35.4 27.7 Z" fill="#bff0cf" />
          <path d="M24 24 L35.4 27.7 A12 12 0 0 1 21 35.6 Z" fill="#1f6b3f" />
        </g>
      )}
      {id === "positions" && (
        <g>
          <path d="M15 10 H33 V38 L30 36 L27 38 L24 36 L21 38 L18 36 L15 38 Z" fill="#fff" />
          <g stroke="#b07a12" strokeWidth="1.8" strokeLinecap="round">
            <path d="M19 17 H29" />
            <path d="M19 22 H26" />
            <path d="M19 27 H29" />
          </g>
        </g>
      )}
      {id === "method" && (
        <g>
          <rect x="13" y="12" width="22" height="24" rx="2" fill="#fff" />
          <g fill="none" stroke="#b3386b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 19 l2 2 3.5 -4" />
            <path d="M17 27 l2 2 3.5 -4" />
            <path d="M25 19.5 H31" />
            <path d="M25 27.5 H31" />
          </g>
        </g>
      )}
      {id === "home" && (
        <text x="24" y="30.5" textAnchor="middle" fill="#fff" fontFamily="-apple-system, BlinkMacSystemFont, system-ui, sans-serif" fontWeight="600" fontSize="16" letterSpacing="-0.5">
          RN
        </text>
      )}
    </svg>
  );
}

/* ---------- desktop folder ---------- */

export function FolderIcon({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true">
      <path d="M4 8 a4 4 0 0 1 4 -4 h14 l5 5 h29 a4 4 0 0 1 4 4 v4 H4 Z" fill="#5aa6f0" />
      <rect x="4" y="14" width="56" height="34" rx="4" fill="#7dbbf5" />
      <rect x="4" y="14" width="56" height="3" fill="#9ccbf8" />
    </svg>
  );
}

/* ---------- mouse cursor ---------- */

export function Cursor({ className, color = "#111" }: Props & { color?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 28" aria-hidden="true">
      <path d="M2 2 L2 22 L7 17.5 L10.5 25.5 L14 24 L10.5 16 L17 16 Z" fill={color} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- desk objects (table of contents) ---------- */

export function Calculator({ className }: Props) {
  const keys = [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => ({ r, c })));
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <rect x="22" y="10" width="76" height="120" rx="12" fill="#2b2b31" />
      <rect x="22" y="10" width="76" height="60" rx="12" fill="#fff" opacity="0.05" />
      <rect x="31" y="20" width="58" height="26" rx="4" fill="#cfe6c4" />
      <text x="83" y="39" textAnchor="end" fontFamily="-apple-system, BlinkMacSystemFont, system-ui, sans-serif" fontSize="14" fill="#2d4a22">
        100.00
      </text>
      <rect className="loop calc-blink" x="85.5" y="27" width="1.6" height="14" fill="#2d4a22" />
      {keys.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={31 + c * 15}
          y={54 + r * 17}
          width="12"
          height="12"
          rx="3"
          fill={c === 3 ? "#f2a33a" : r === 0 ? "#9a9aa3" : "#4a4a52"}
          className={r === 3 && c === 3 ? "loop calc-key" : undefined}
        />
      ))}
    </svg>
  );
}

export function PieCard({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <g transform="rotate(-6 60 70)">
        <rect x="14" y="20" width="92" height="104" rx="10" fill="#fff" stroke="#e4e4e0" />
        <circle cx="60" cy="62" r="28" fill="#2f6feb" />
        <path d="M60 62 V34 A28 28 0 0 1 86.6 70.6 Z" fill="#2c9a5c" />
        <path d="M60 62 L86.6 70.6 A28 28 0 0 1 48 87.3 Z" fill="#f2b532" />
        <path d="M60 62 L48 87.3 A28 28 0 0 1 34 52 Z" fill="#e9679a" />
        <rect x="30" y="100" width="34" height="5" rx="2.5" fill="#d9d9d4" />
        <rect x="30" y="110" width="52" height="5" rx="2.5" fill="#e8e8e4" />
      </g>
    </svg>
  );
}

export function ReceiptObject({ className }: Props) {
  /* torn bottom edge, drawn from right to left */
  let zig = "";
  for (let x = 94; x > 26; x -= 6) zig += ` L${x - 3} 128 L${x - 6} 124`;
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <g transform="rotate(4 60 70)">
        <path d={`M26 12 H94 V124${zig} Z`} fill="#fffdf6" stroke="#e5e1d4" />
        <rect x="40" y="22" width="40" height="5" rx="2.5" fill="#2a2a2e" />
        <g fill="#b9b6ac">
          {[38, 48, 58, 68, 78].map((y) => (
            <g key={y}>
              <rect x="34" y={y} width="26" height="4" rx="2" />
              <rect x="70" y={y} width="16" height="4" rx="2" />
            </g>
          ))}
        </g>
        <path d="M34 90 H86" stroke="#2a2a2e" strokeDasharray="3 3" />
        <rect x="34" y="96" width="20" height="5" rx="2.5" fill="#2a2a2e" />
        <rect x="66" y="96" width="20" height="5" rx="2.5" fill="#2a2a2e" />
        <g fill="#2a2a2e">
          {[0, 3, 5, 9, 11, 14, 18, 20, 24, 27, 29, 33, 36, 40, 43, 47, 49].map((x) => (
            <rect key={x} x={36 + x} y="106" width={x % 3 ? 1.5 : 2.5} height="11" />
          ))}
        </g>
      </g>
    </svg>
  );
}

export function NotepadObject({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden="true">
      <g transform="rotate(-4 60 70)">
        <rect x="20" y="22" width="78" height="86" rx="3" fill="#ffc8de" />
        <rect x="20" y="22" width="78" height="12" fill="#f7a9c9" />
        <g fill="none" stroke="#9c2f5d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M30 50 l3.5 3.5 6 -7" />
          <path d="M30 68 l3.5 3.5 6 -7" />
          <path d="M30 86 l3.5 3.5 6 -7" />
        </g>
        <g stroke="#c96a92" strokeWidth="3" strokeLinecap="round">
          <path d="M46 51 H86" />
          <path d="M46 69 H80" />
          <path d="M46 87 H84" />
        </g>
      </g>
      <g transform="rotate(38 90 96)">
        <rect x="84" y="56" width="11" height="64" rx="2" fill="#f2b532" />
        <path d="M84 120 L89.5 132 L95 120 Z" fill="#f1d9a8" />
        <path d="M87.6 128 L89.5 132 L91.4 128 Z" fill="#2a2a2e" />
        <rect x="84" y="52" width="11" height="7" rx="2" fill="#e9679a" />
      </g>
    </svg>
  );
}

export const DESK_OBJECT: Record<SectionId, (p: Props) => JSX.Element> = {
  performance: Calculator,
  allocation: PieCard,
  positions: ReceiptObject,
  method: NotepadObject
};
