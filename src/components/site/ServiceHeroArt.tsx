import type { ReactNode } from "react";
import { Halo } from "./decor";

/**
 * Service page hero illustrations, one per service, drawn in the same parts as
 * the "What we do" stack (ServicesStack.tsx): the AI glass layer, the lilac
 * software panel, the outlined cloud instances and the hardware block with the
 * logo's cut corner. Decorative (the H1 and lead carry the meaning), so they
 * are aria-hidden. Shown from 1024px with the page's halo behind it; hidden on
 * smaller screens like the homepage hero graphic.
 */

const LILAC = "#C496C4";
const MAUVE = "#A879B1";
const PURPLE = "#453A7D";
const INK = "#150F33";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 480 420"
      width="480"
      height="420"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function AIArt() {
  const nodes: [number, number][] = [
    [96, 140],
    [168, 96],
    [168, 184],
    [312, 96],
    [312, 184],
    [384, 140],
  ];
  return (
    <Frame>
      {/* Glass model layer with the node network */}
      <rect
        x="40"
        y="40"
        width="400"
        height="200"
        rx="14"
        fill="#FFFFFF"
        fillOpacity="0.07"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
      />
      <g stroke={LILAC} strokeOpacity="0.55" strokeWidth="1.5">
        <line x1="96" y1="140" x2="168" y2="96" />
        <line x1="96" y1="140" x2="168" y2="184" />
        <line x1="168" y1="96" x2="240" y2="140" />
        <line x1="168" y1="184" x2="240" y2="140" />
        <line x1="168" y1="96" x2="168" y2="184" strokeOpacity="0.3" />
        <line x1="240" y1="140" x2="312" y2="96" />
        <line x1="240" y1="140" x2="312" y2="184" />
        <line x1="312" y1="96" x2="312" y2="184" strokeOpacity="0.3" />
        <line x1="312" y1="96" x2="384" y2="140" />
        <line x1="312" y1="184" x2="384" y2="140" />
      </g>
      <g fill={LILAC}>
        {nodes.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />
        ))}
      </g>
      <circle cx="240" cy="140" r="9" fill="#FFFFFF" />

      {/* Thread from the model to the conversation */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        <line x1="96" y1="240" x2="96" y2="268" />
        <line x1="384" y1="240" x2="384" y2="336" />
      </g>

      {/* Assistant reply */}
      <path
        d="M52,268 H300 Q312,268 312,280 V316 Q312,328 300,328 H76 L56,344 V328 Q40,328 40,316 V280 Q40,268 52,268 Z"
        fill={PURPLE}
      />
      <rect
        x="62"
        y="284"
        width="190"
        height="10"
        rx="5"
        fill={LILAC}
        fillOpacity="0.7"
      />
      <rect
        x="62"
        y="302"
        width="130"
        height="10"
        rx="5"
        fill={LILAC}
        fillOpacity="0.4"
      />

      {/* User message */}
      <path
        d="M200,336 H428 Q440,336 440,348 V380 Q440,392 428,392 V408 L408,392 H200 Q188,392 188,380 V348 Q188,336 200,336 Z"
        fill={MAUVE}
      />
      <rect
        x="210"
        y="352"
        width="170"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.45"
      />
      <rect
        x="210"
        y="370"
        width="110"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />

      <rect x="412" y="12" width="44" height="44" fill="#FFFFFF" />
    </Frame>
  );
}

function SoftwareArt() {
  // Code lines: [indent, width, lilac?]
  const lines: [number, number, boolean][] = [
    [0, 120, true],
    [24, 160, false],
    [24, 96, false],
    [48, 140, true],
    [48, 84, false],
    [24, 120, false],
    [0, 60, true],
  ];
  return (
    <Frame>
      {/* Browser window */}
      <rect x="24" y="40" width="352" height="272" rx="14" fill={PURPLE} />
      <rect
        x="24"
        y="40"
        width="352"
        height="40"
        rx="14"
        fill={INK}
        fillOpacity="0.35"
      />
      <rect
        x="24"
        y="66"
        width="352"
        height="14"
        fill={INK}
        fillOpacity="0.35"
      />
      <g fill={LILAC}>
        <circle cx="48" cy="60" r="5" />
        <circle cx="66" cy="60" r="5" fillOpacity="0.6" />
        <circle cx="84" cy="60" r="5" fillOpacity="0.35" />
      </g>
      <rect
        x="112"
        y="54"
        width="180"
        height="12"
        rx="6"
        fill="#FFFFFF"
        fillOpacity="0.12"
      />
      {lines.map(([indent, width, lilac], i) => (
        <rect
          key={i}
          x={52 + indent}
          y={104 + i * 26}
          width={width}
          height="10"
          rx="5"
          fill={lilac ? LILAC : INK}
          fillOpacity={lilac ? 0.75 : 0.5}
        />
      ))}

      {/* Phone */}
      <rect x="316" y="128" width="140" height="264" rx="20" fill={MAUVE} />
      <rect
        x="330"
        y="150"
        width="112"
        height="104"
        rx="8"
        fill={INK}
        fillOpacity="0.22"
      />
      <rect
        x="330"
        y="270"
        width="96"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.45"
      />
      <rect
        x="330"
        y="290"
        width="112"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="330"
        y="310"
        width="72"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="330"
        y="340"
        width="112"
        height="28"
        rx="6"
        fill="#FFFFFF"
        fillOpacity="0.85"
      />

      {/* API thread between the two */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        <line x1="24" y1="340" x2="24" y2="380" />
        <line x1="24" y1="380" x2="316" y2="380" />
      </g>
      <circle cx="24" cy="380" r="5" fill={LILAC} />
      <circle cx="170" cy="380" r="5" fill={LILAC} />

      <rect x="420" y="40" width="40" height="40" fill="#FFFFFF" />
    </Frame>
  );
}

function CloudArt() {
  const cols = [72, 148, 224, 300, 376];
  const rows = [104, 184, 264];
  // f = filled, o = outlined, w = white (the one highlighted instance)
  const pattern = ["ffofo", "ofwfo", "ffofo"];
  return (
    <Frame>
      <rect
        x="32.75"
        y="64.75"
        width="414.5"
        height="286.5"
        rx="14"
        fill="none"
        stroke={LILAC}
        strokeWidth="1.5"
      />

      {/* Network between instances */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        {rows.map((y) => (
          <line
            key={`r${y}`}
            x1={cols[0] + 22}
            y1={y + 22}
            x2={cols[4] + 22}
            y2={y + 22}
          />
        ))}
        {cols.map((x) => (
          <line
            key={`c${x}`}
            x1={x + 22}
            y1={rows[0] + 22}
            x2={x + 22}
            y2={rows[2] + 22}
          />
        ))}
      </g>

      {rows.map((y, r) =>
        cols.map((x, c) => {
          const kind = pattern[r][c];
          if (kind === "o") {
            return (
              <rect
                key={`${r}${c}`}
                x={x + 0.75}
                y={y + 0.75}
                width="42.5"
                height="42.5"
                rx="4"
                fill="#150F33"
                stroke={LILAC}
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
            );
          }
          return (
            <rect
              key={`${r}${c}`}
              x={x}
              y={y}
              width="44"
              height="44"
              rx="4"
              fill={kind === "w" ? "#FFFFFF" : LILAC}
            />
          );
        }),
      )}

      {/* Uplink from the environment */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        <line x1="240" y1="352" x2="240" y2="392" />
        <line x1="120" y1="392" x2="360" y2="392" />
      </g>
      <g fill={LILAC}>
        <circle cx="120" cy="392" r="5" />
        <circle cx="240" cy="392" r="5" />
        <circle cx="360" cy="392" r="5" />
      </g>

      {/* Glass tab: the provider console */}
      <rect
        x="56"
        y="24"
        width="168"
        height="28"
        rx="8"
        fill="#FFFFFF"
        fillOpacity="0.07"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
      />
      <rect
        x="72"
        y="34"
        width="96"
        height="8"
        rx="4"
        fill={LILAC}
        fillOpacity="0.6"
      />
      <rect x="412" y="16" width="40" height="40" fill="#FFFFFF" />
    </Frame>
  );
}

function EquipmentArt() {
  const units = [0, 1, 2, 3, 4];
  return (
    <Frame>
      {/* Server rack with the logo's cut corner */}
      <path
        d="M52,24 H284 Q296,24 296,36 V396 H96 L44,344 Q40,340 40,332 V36 Q40,24 52,24 Z"
        fill={PURPLE}
      />
      {units.map((i) => {
        const y = 52 + i * 62;
        return (
          <g key={i}>
            <rect
              x="64"
              y={y}
              width="208"
              height="46"
              rx="5"
              fill={INK}
              fillOpacity="0.45"
            />
            <rect
              x="80"
              y={y + 12}
              width="120"
              height="8"
              rx="4"
              fill={INK}
              fillOpacity="0.6"
            />
            <rect
              x="80"
              y={y + 26}
              width="84"
              height="8"
              rx="4"
              fill={INK}
              fillOpacity="0.6"
            />
            <circle
              cx="242"
              cy={y + 23}
              r="5"
              fill={i === 0 ? "#FFFFFF" : LILAC}
              fillOpacity={i === 0 ? 1 : 0.8}
            />
            <circle cx="256" cy={y + 23} r="5" fill={LILAC} fillOpacity="0.4" />
          </g>
        );
      })}

      {/* Laptop */}
      <rect x="312" y="232" width="148" height="104" rx="8" fill={MAUVE} />
      <rect
        x="324"
        y="244"
        width="124"
        height="80"
        rx="4"
        fill={INK}
        fillOpacity="0.22"
      />
      <rect
        x="336"
        y="258"
        width="72"
        height="8"
        rx="4"
        fill={INK}
        fillOpacity="0.45"
      />
      <rect
        x="336"
        y="274"
        width="96"
        height="8"
        rx="4"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="336"
        y="296"
        width="52"
        height="16"
        rx="4"
        fill="#FFFFFF"
        fillOpacity="0.85"
      />
      <path d="M302,340 H470 L460,358 H312 Z" fill={LILAC} />

      {/* Delivery thread from rack to desk */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        <line x1="296" y1="100" x2="386" y2="100" />
        <line x1="386" y1="100" x2="386" y2="232" />
      </g>
      <circle cx="386" cy="100" r="5" fill={LILAC} />

      <rect x="420" y="24" width="40" height="40" fill="#FFFFFF" />
    </Frame>
  );
}

function LicensingArt() {
  return (
    <Frame>
      {/* Seat licences behind (glass), the licence in front */}
      <rect
        x="112"
        y="28"
        width="328"
        height="208"
        rx="14"
        fill="#FFFFFF"
        fillOpacity="0.07"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
      />
      <g fill={LILAC} fillOpacity="0.55">
        <circle cx="356" cy="52" r="5" />
        <circle cx="376" cy="52" r="5" />
        <circle cx="396" cy="52" r="5" />
        <circle cx="416" cy="52" r="5" />
      </g>

      <rect x="40" y="84" width="340" height="216" rx="14" fill={MAUVE} />
      <rect
        x="68"
        y="114"
        width="150"
        height="12"
        rx="6"
        fill={INK}
        fillOpacity="0.45"
      />
      <rect
        x="68"
        y="144"
        width="232"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="68"
        y="164"
        width="190"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="68"
        y="184"
        width="120"
        height="10"
        rx="5"
        fill={INK}
        fillOpacity="0.28"
      />
      <rect
        x="68"
        y="244"
        width="96"
        height="28"
        rx="6"
        fill="#FFFFFF"
        fillOpacity="0.85"
      />
      {/* Seal with a check */}
      <circle cx="318" cy="240" r="34" fill={INK} fillOpacity="0.22" />
      <path
        d="M302,240 L314,252 L336,228"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Key */}
      <g fill="none" stroke={LILAC} strokeWidth="10" strokeLinecap="round">
        <circle cx="300" cy="356" r="26" />
        <line x1="326" y1="356" x2="440" y2="356" />
        <line x1="412" y1="356" x2="412" y2="380" />
        <line x1="436" y1="356" x2="436" y2="374" />
      </g>

      {/* Renewal thread */}
      <g stroke={LILAC} strokeOpacity="0.35" strokeWidth="1.5">
        <line x1="72" y1="300" x2="72" y2="356" />
        <line x1="72" y1="356" x2="262" y2="356" />
      </g>
      <circle cx="72" cy="356" r="5" fill={LILAC} />

      <rect x="24" y="28" width="40" height="40" fill="#FFFFFF" />
    </Frame>
  );
}

const ART: Record<string, () => ReactNode> = {
  ai: AIArt,
  "software-development": SoftwareArt,
  cloud: CloudArt,
  "it-equipment": EquipmentArt,
  "software-licensing": LicensingArt,
};

export default function ServiceHeroArt({ slug }: { slug: string }) {
  const Art = ART[slug];
  if (!Art) return null;
  return (
    // Layout lives in utilities, not globals.css, so it hot-reloads in next dev.
    // From 1024px the page's halo sits here, centred behind the art; below
    // that the art is hidden and ServicePage shows the corner halo instead.
    <div className="relative hidden lg:block [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
      <Halo
        size={860}
        className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      />
      <Art />
    </div>
  );
}
