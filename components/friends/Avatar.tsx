/** A round initial in a colour picked from the name, so friends look different without photos. */
const AVATAR_TONES = [
  "from-sky-400 to-blue-600",
  "from-emerald-400 to-teal-600",
  "from-amber-400 to-orange-600",
  "from-pink-400 to-rose-600",
  "from-violet-400 to-purple-600",
  "from-lime-400 to-green-600",
];

export function Avatar({ name, small }: { name: string; small?: boolean }) {
  const tone = AVATAR_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white ${tone} ${small ? "h-8 w-8 text-sm" : "h-10 w-10"}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
