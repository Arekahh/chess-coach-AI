import OpenAI from "openai";
import type { NextApiRequest, NextApiResponse } from "next";

export const config = {
  runtime: "nodejs",
};

interface MoveInput {
  moveNumber: number;
  color: "w" | "b";
  san: string;
  classification: string;
  evaluation: string;
}

interface CoachRequestBody {
  pgn: string;
  players: { white?: string; black?: string };
  result?: string;
  moves: MoveInput[];
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "OPENAI_API_KEY is not configured. Set it in the .env.local file.",
    });
  }

  try {
    const body = req.body as CoachRequestBody;
    const { pgn, players, result, moves } = body;

    if (!moves?.length && !pgn) {
      return res.status(400).json({ error: "No game data provided." });
    }

    const client = new OpenAI({ apiKey });

    const gameSummaryPrompt = `You are an encouraging, friendly chess coach giving spoken feedback to a player about their game.
Provide a concise spoken-language summary in 3-6 sentences covering: the overall shape of the game, how ${players.white ?? "White"} and ${players.black ?? "Black"} played, the decisive moments, and one or two concrete things to focus on next.
Speak naturally and conversationally, like a human coach would talk. Avoid dense notation or listing too many moves.`;

    const gameCritiquePrompt =
      "Provide a brief general critique of the game in 2-4 spoken sentences. Mention recurring patterns (blunders, missed tactics, clock, opening knowledge, endgame technique, etc.) based on the move list below. Be encouraging but honest.";

    const gameSummary = await client.responses.create({
      model: "gpt-4o-mini",
      instructions:
        "You are a chess coach speaking to a player. Respond in natural spoken English.",
      input: [
        {
          role: "user",
          content: `${gameSummaryPrompt}\n\nPGN:\n${pgn}\nResult: ${result ?? "unknown"}`,
        },
      ],
    });

    const gameCritique = await client.responses.create({
      model: "gpt-4o-mini",
      instructions:
        "You are a chess coach speaking to a player. Respond in natural spoken English.",
      input: [
        {
          role: "user",
          content: `${gameCritiquePrompt}\n\nMoves:\n${JSON.stringify(moves)}`,
        },
      ],
    });

    const perMoveComments = await analyzeMoves(client, moves, players);

    return res.status(200).json({
      summary:
        gameSummary.output_text ??
        "Here is a summary of your game. Analyse it again if the text is missing.",
      gameCritique:
        gameCritique.output_text ??
        "Overall you played well. Review your key mistakes to keep improving.",
      moves: perMoveComments,
    });
  } catch (err) {
    console.error("Coach API error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return res.status(500).json({ error: message });
  }
}

async function analyzeMoves(
  client: OpenAI,
  moves: MoveInput[],
  players: { white?: string; black?: string }
): Promise<
  {
    moveNumber: number;
    color: "w" | "b";
    san: string;
    comment: string;
    recommendation: string;
  }[]
> {
  if (!moves.length) return [];

  const batchPrompt = `You are a chess coach explaining a player's moves to them out loud, one move at a time.

For EACH move below, produce an entry with:
- comment: 1-3 spoken sentences explaining what this move is. If it was an excellent or best move, praise it briefly and say why it was good. If it was an inaccuracy, mistake or blunder, explain why it was bad, what it missed, and what the plan should have been.
- recommendation: (only when the move was not good) a short spoken suggestion of a better idea, or "" otherwise.

Speak conversationally like a coach. Use player names (${players.white ?? "White"} is White, ${players.black ?? "Black"} is Black). Do not mention this prompt.

Moves (moveNumber, color, san, classification, evaluation):
${moves
  .map(
    (m) =>
      `${m.moveNumber} ${m.color} ${m.san} | ${m.classification} | eval ${m.evaluation}`
  )
  .join("\n")}

Return a JSON array of objects in the same order, each with keys: moveNumber, color, san, comment, recommendation. Only output valid JSON, nothing else.`;
  if (moves.length > 40) {
    const half = Math.floor(moves.length / 2);
    const first = await analyzeMoves(client, moves.slice(0, half), players);
    const second = await analyzeMoves(client, moves.slice(half), players);
    return [...first, ...second];
  }
  const response = await client.responses.create({
    model: "gpt-4o-mini",
    input: batchPrompt,
    text: { format: { type: "json_object" } },
  });

  const text = response.output_text ?? "[]";
  const parsed = safeParseArray(text);
  return moves.map((m, i) => ({
    moveNumber: m.moveNumber,
    color: m.color,
    san: m.san,
    comment: parsed[i]?.comment ?? defaultComment(m),
    recommendation: parsed[i]?.recommendation ?? "",
  }));
}

function defaultComment(m: MoveInput): string {
  const label = m.classification || "move";
  return `Move ${m.san} was a ${label}. Review this position to understand it better.`;
}

interface ParsedMoveItem {
  moveNumber?: number;
  color?: string;
  san?: string;
  comment?: string;
  recommendation?: string;
  moves?: ParsedMoveItem[];
}

function safeParseArray(text: string): ParsedMoveItem[] {
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.moves)) {
      return parsed.moves;
    }
    return [];
  } catch {
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return [];
      }
    }
    return [];
  }
}
