import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { TONE_COLOURS } from "@/lib/motivation/badges";
import { parseChallenge } from "@/lib/motivation/challenge";
import { levelProgress } from "@/lib/motivation/levels";
import { loadMotivation } from "@/lib/motivation/load";
import { getActiveStudent } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

// Story-sized share cards (1080 x 1920) for WhatsApp status and Instagram stories. Each card is
// drawn from the learner's own data on the server, so a card always shows a real win. Only the
// first name goes on the card.

type Card = { eyebrow: string; big: string; title: string; line: string; colours: [string, string]; medal?: string };

// Lexend, the app's font (SIL Open Font License, assets/fonts/LEXEND-OFL.txt).
const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/lexend-latin-400-normal.woff")),
  readFile(join(process.cwd(), "assets/fonts/lexend-latin-800-normal.woff")),
]);

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

export async function GET(req: Request) {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return new Response("Sign in first", { status: 401 });
  const active = await getActiveStudent(supabase);
  if (!active) return new Response("No learner", { status: 404 });

  const params = new URL(req.url).searchParams;
  const kind = params.get("kind");
  const name = firstName(active.displayName);
  let card: Card | null = null;

  if (kind === "level" || kind === "streak" || kind === "badge") {
    const m = await loadMotivation(supabase, active.id);
    if (!m) return new Response("Not available", { status: 503 });
    if (kind === "level") {
      const lvl = levelProgress(m.xp);
      card = {
        eyebrow: `${name} reached`,
        big: String(lvl.level),
        title: `Level ${lvl.level} · ${lvl.title}`,
        line: `${m.xp} XP${m.streak > 1 ? ` · ${m.streak}-day streak` : ""}`,
        colours: ["#7c3aed", "#312e81"],
        medal: "linear-gradient(140deg, #fcd34d, #ea580c)",
      };
    } else if (kind === "streak") {
      card = {
        eyebrow: `${name} is on fire`,
        big: String(m.streak),
        title: `${m.streak}-day learning streak`,
        line: `Best ever: ${m.bestStreak} days`,
        colours: ["#f97316", "#9f1239"],
        medal: "linear-gradient(140deg, #fde68a, #f97316)",
      };
    } else {
      const earned = m.badges.find((b) => b.badge.key === params.get("badge"));
      if (!earned) return new Response("Badge not earned yet", { status: 404 });
      const [light, dark] = TONE_COLOURS[earned.badge.tone];
      card = {
        eyebrow: `${name} earned a badge`,
        big: earned.badge.mark,
        title: earned.badge.name,
        line: earned.badge.how,
        colours: [dark, "#1e1b4b"],
        medal: `linear-gradient(140deg, ${light}, ${dark})`,
      };
    }
  } else if (kind === "challenge") {
    const { data } = await supabase.rpc("start_daily_challenge", { p_student_id: active.id });
    const view = parseChallenge(data);
    if (!view?.result) return new Response("Play today's challenge first", { status: 404 });
    card = view.result.correct
      ? {
          eyebrow: `${name} cracked today's challenge`,
          big: `${Math.round(view.result.seconds)}s`,
          title: "60-second challenge",
          line: `${view.chapter.subject} · Can you beat that?`,
          colours: ["#c026d3", "#3730a3"],
          medal: "linear-gradient(140deg, #fde68a, #f59e0b)",
        }
      : {
          eyebrow: `${name} took today's challenge`,
          big: "60s",
          title: "60-second challenge",
          line: `${view.chapter.subject} · Think you can do it?`,
          colours: ["#c026d3", "#3730a3"],
          medal: "linear-gradient(140deg, #c4b5fd, #6d28d9)",
        };
  } else if (kind === "test") {
    const { data: attempt } = await supabase
      .from("exam_attempts")
      .select("score, total_marks, student_id, chapters(chapter_number, title)")
      .eq("id", params.get("attempt") ?? "")
      .maybeSingle();
    if (!attempt || attempt.score === null || attempt.student_id !== active.id) {
      return new Response("Test not marked yet", { status: 404 });
    }
    const pct = Math.round((Number(attempt.score) / attempt.total_marks) * 100);
    card = {
      eyebrow: `${name} scored`,
      big: `${pct}%`,
      title: `Chapter ${attempt.chapters?.chapter_number ?? ""} test`,
      line: attempt.chapters?.title ?? "",
      colours: ["#0e9384", "#134e4a"],
      medal: "linear-gradient(140deg, #5eead4, #0f766e)",
    };
  }
  if (!card) return new Response("Unknown card", { status: 400 });

  const [regular, bold] = await fonts;
  const bigSize = card.big.length <= 2 ? 300 : card.big.length <= 3 ? 220 : 170;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "140px 80px 120px",
          color: "white",
          backgroundImage: `linear-gradient(160deg, ${card.colours[0]}, ${card.colours[1]})`,
          fontFamily: "Lexend",
        }}
      >
        <div style={{ display: "flex", fontSize: 48, fontWeight: 800, letterSpacing: 2, opacity: 0.95 }}>SmartTutor</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "flex", fontSize: 54, opacity: 0.9, marginBottom: 60 }}>{card.eyebrow}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 560,
              height: 560,
              borderRadius: 280,
              backgroundImage: card.medal,
              border: "18px solid rgba(255,255,255,0.55)",
              fontSize: bigSize,
              fontWeight: 800,
              boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
            }}
          >
            {card.big}
          </div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, marginTop: 70, lineHeight: 1.1 }}>{card.title}</div>
          <div style={{ display: "flex", fontSize: 48, opacity: 0.88, marginTop: 28, maxWidth: 880 }}>{card.line}</div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 42,
            fontWeight: 800,
            padding: "26px 52px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.18)",
            border: "3px solid rgba(255,255,255,0.4)",
          }}
        >
          Learn with me on SmartTutor
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: [
        { name: "Lexend", data: regular, weight: 400, style: "normal" },
        { name: "Lexend", data: bold, weight: 800, style: "normal" },
      ],
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
