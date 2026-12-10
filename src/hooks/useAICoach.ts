import { useState } from "react";
import { Chess } from "chess.js";
import { GameEval } from "@/types/eval";
import { CoachResponse } from "@/types/coach";
import { MoveClassification } from "@/types/enums";
import { getLineEvalLabel } from "@/lib/chess";

interface CoachInput {
  game: Chess;
  gameEval?: GameEval;
  whiteName: string;
  blackName: string;
}

interface CoachResult {
  data: CoachResponse | null;
  loading: boolean;
  error: string | null;
  generate: () => Promise<void>;
}

export const useAICoach = ({
  game,
  gameEval,
  whiteName,
  blackName,
}: CoachInput): CoachResult => {
  const [data, setData] = useState<CoachResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    if (!gameEval) {
      setError("Analyse the game with the engine first, then ask the coach.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const history = game.history();
      const moves = history.map((san, i) => {
        const position = gameEval.positions[i + 1];
        const color = i % 2 === 0 ? "w" : "b";
        const classification =
          position?.moveClassification ?? MoveClassification.Okay;
        const evalLabel = position?.lines?.[0]
          ? getLineEvalLabel(position.lines[0])
          : "0.0";
        return {
          moveNumber: Math.floor(i / 2) + 1,
          color,
          san,
          classification,
          evaluation: evalLabel,
        };
      });

      const body = {
        pgn: game.pgn(),
        players: { white: whiteName, black: blackName },
        result: game.getHeaders().Result,
        moves,
      };

      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(
          err.error || `Coach request failed with status ${response.status}`
        );
      }

      const json = (await response.json()) as CoachResponse;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, generate };
};

export const speakText = (text: string) => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
};

export const stopSpeaking = () => {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
};
