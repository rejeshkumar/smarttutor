import type { AvatarInfo } from "@/lib/look/catalogue";

const SIZES = { sm: "h-9 w-9 text-xl", md: "h-14 w-14 text-3xl", lg: "h-24 w-24 text-6xl" } as const;

/** The learner's avatar in a round badge, or their initial when they haven't picked one. */
export function Avatar({
  avatar,
  name,
  size = "sm",
  className = "",
}: {
  avatar: AvatarInfo | null;
  name?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const initial = name?.trim().charAt(0).toUpperCase();
  if (!avatar) {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center rounded-full bg-brand-100 font-semibold text-brand-700 ring-2 ring-brand-600/40 ${SIZES[size]} ${className}`}
      >
        <span className={size === "sm" ? "text-base" : size === "md" ? "text-2xl" : "text-5xl"}>{initial ?? "?"}</span>
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full leading-none shadow-sm ring-2 ring-white ${SIZES[size]} ${className}`}
      style={{ background: `linear-gradient(135deg, ${avatar.from}, ${avatar.to})` }}
    >
      <span className="translate-y-[1px]">{avatar.emoji}</span>
    </span>
  );
}
