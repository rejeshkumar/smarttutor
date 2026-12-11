// Squad names come from these words only, so nobody can type a rude name. Must match
// public.squad_name_ok() in the friends migration.

export const SQUAD_ADJECTIVES = [
  "Brainy", "Swift", "Mighty", "Clever", "Cosmic", "Fearless", "Golden", "Lucky", "Bright", "Turbo", "Super", "Daring",
] as const;

export const SQUAD_NOUNS = [
  "Tigers", "Rockets", "Owls", "Comets", "Dolphins", "Falcons", "Pandas", "Wizards", "Lions", "Peacocks", "Elephants", "Stars",
] as const;

export function squadNameOk(name: string): boolean {
  const [a, n, extra] = name.split(" ");
  return extra === undefined && (SQUAD_ADJECTIVES as readonly string[]).includes(a) && (SQUAD_NOUNS as readonly string[]).includes(n);
}

const ICONS: Record<string, string> = {
  Tigers: "🐯", Rockets: "🚀", Owls: "🦉", Comets: "☄️", Dolphins: "🐬", Falcons: "🦅",
  Pandas: "🐼", Wizards: "🧙", Lions: "🦁", Peacocks: "🦚", Elephants: "🐘", Stars: "🌟",
};

export function squadIcon(name: string): string {
  return ICONS[name.split(" ")[1] ?? ""] ?? "⭐";
}
