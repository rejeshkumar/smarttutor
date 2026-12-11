import type { BuddyMood } from "@/lib/buddy/lines";

// Tara, SmartTutor's study buddy: a chubby, rosy-cheeked star drawn here in SVG (an original
// character, no outside art). Moods change the eyes and mouth; she bobs gently and blinks, and
// sits still for people who turn motion off.

const CX = 50;
const CY = 57;
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 === 0 ? 40 : 23;
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  return `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

const INK = "#3b2a14";

function Eyes({ mood }: { mood: BuddyMood }) {
  if (mood === "sleepy") {
    return (
      <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M37 56q4 3.5 8 0" />
        <path d="M55 56q4 3.5 8 0" />
      </g>
    );
  }
  if (mood === "cheer") {
    // Happy closed eyes, like a big grin
    return (
      <g stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none">
        <path d="M36.5 56q4.5-5 9 0" />
        <path d="M54.5 56q4.5-5 9 0" />
      </g>
    );
  }
  const look = mood === "think" ? { dx: 1.6, dy: -2 } : { dx: 0, dy: 0.4 };
  return (
    <g className="st-buddy-blink">
      <ellipse cx="41" cy="55" rx="5.2" ry="6.2" fill="#fff" />
      <ellipse cx="59" cy="55" rx="5.2" ry="6.2" fill="#fff" />
      <circle cx={41 + look.dx} cy={55.5 + look.dy} r="3.3" fill={INK} />
      <circle cx={59 + look.dx} cy={55.5 + look.dy} r="3.3" fill={INK} />
      <circle cx={42.2 + look.dx} cy={54 + look.dy} r="1.1" fill="#fff" />
      <circle cx={60.2 + look.dx} cy={54 + look.dy} r="1.1" fill="#fff" />
      {mood === "oops" && (
        <g stroke={INK} strokeWidth="2.2" strokeLinecap="round">
          <path d="M36 48.5l8-3" />
          <path d="M64 48.5l-8-3" />
        </g>
      )}
    </g>
  );
}

function Mouth({ mood }: { mood: BuddyMood }) {
  switch (mood) {
    case "cheer":
      return (
        <g>
          <path d="M42 64.5h16q-1.5 9-8 9t-8-9z" fill={INK} />
          <path d="M45.5 70.5q4.5-3 9 0q-2 2.6-4.5 2.6t-4.5-2.6z" fill="#f87171" />
        </g>
      );
    case "think":
      return <ellipse cx="53" cy="68" rx="2.6" ry="2.2" fill={INK} />;
    case "oops":
      return <path d="M43 69.5q3.5-3 7 0t7 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />;
    case "sleepy":
      return <ellipse cx="50" cy="68" rx="2.4" ry="1.6" fill={INK} />;
    default:
      return <path d="M43.5 66q6.5 6 13 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />;
  }
}

function Extras({ mood }: { mood: BuddyMood }) {
  switch (mood) {
    case "cheer":
      return (
        <g fill="#f59e0b" className="st-buddy-twinkle">
          <path d="M10 22l1.8 4.2 4.2 1.8-4.2 1.8L10 34l-1.8-4.2L4 28l4.2-1.8z" />
          <path d="M90 16l1.4 3.2 3.2 1.4-3.2 1.4L90 25.2l-1.4-3.2-3.2-1.4 3.2-1.4z" />
          <circle cx="88" cy="40" r="2" fill="#fb923c" />
        </g>
      );
    case "think":
      return (
        <g fill="#cbd5e1">
          <circle cx="80" cy="26" r="2.4" />
          <circle cx="87" cy="17" r="3.4" />
          <circle cx="94" cy="7" r="4.4" />
        </g>
      );
    case "sleepy":
      return (
        <g fill="#94a3b8" fontFamily="inherit" fontWeight="700">
          <text x="76" y="26" fontSize="12">z</text>
          <text x="85" y="15" fontSize="9">z</text>
        </g>
      );
    case "wave":
      return (
        <g stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" fill="none" className="st-buddy-twinkle">
          <path d="M90 30q3 4 1 9" />
          <path d="M95 26q4 6 1.5 13" />
        </g>
      );
    case "oops":
      return <path d="M72 40q-3 5 0 7.5q3-2.5 0-7.5z" fill="#7dd3fc" />;
    default:
      return null;
  }
}

/** Tara, sized by the caller through className (e.g. "h-14 w-14"). Decorative unless titled. */
export function Buddy({ mood = "happy", className = "h-14 w-14", title }: { mood?: BuddyMood; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`st-buddy shrink-0 overflow-visible ${className}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      data-mood={mood}
    >
      <g className="st-buddy-body">
        <ellipse cx="50" cy="96" rx="22" ry="3" fill="#0f172a" opacity="0.08" />
        <polygon points={STAR} fill="#fbbf24" stroke="#fbbf24" strokeWidth="11" strokeLinejoin="round" />
        <polygon points={STAR} fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" transform="translate(50 57) scale(1.13) translate(-50 -57)" opacity="0.9" />
        <ellipse cx="40" cy="38" rx="7" ry="4" fill="#fef3c7" opacity="0.8" transform="rotate(-25 40 38)" />
        <circle cx="33.5" cy="64" r="4.2" fill="#fb7185" opacity="0.45" />
        <circle cx="66.5" cy="64" r="4.2" fill="#fb7185" opacity="0.45" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
      </g>
      <Extras mood={mood} />
    </svg>
  );
}
