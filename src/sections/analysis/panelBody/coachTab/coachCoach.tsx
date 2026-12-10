import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import { useAtomValue } from "jotai";
import { useMemo, useState } from "react";
import { boardAtom, gameAtom, gameEvalAtom } from "../../states";
import { useAICoach, speakText, stopSpeaking } from "@/hooks/useAICoach";
import { usePlayersData } from "@/hooks/usePlayersData";
import { useChessActions } from "@/hooks/useChessActions";
import { CoachMoveAnalysis } from "@/types/coach";
import { MoveClassification } from "@/types/enums";
import { CLASSIFICATION_COLORS } from "@/constants";
import Image from "next/image";

export default function CoachCoach() {
  const game = useAtomValue(gameAtom);
  const gameEval = useAtomValue(gameEvalAtom);
  const { goToMove } = useChessActions(boardAtom);
  const { white, black } = usePlayersData(gameAtom);

  const { data, loading, error, generate } = useAICoach({
    game,
    gameEval,
    whiteName: white.name,
    blackName: black.name,
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const movesBySan = useMemo(() => {
    const map = new Map<number, CoachMoveAnalysis>();
    data?.moves.forEach((m) => map.set(m.moveNumber, m));
    return map;
  }, [data]);

  const speak = (text: string) => {
    stopSpeaking();
    speakText(text);
    setIsSpeaking(true);
  };

  const speakMove = (moveNumber: number) => {
    const m = movesBySan.get(moveNumber);
    if (!m) return;
    const text = `${m.san}. ${m.comment}${
      m.recommendation ? ` Consider ${m.recommendation}.` : ""
    }`;
    speak(text);
  };

  const generateCoach = async () => {
    setCurrentIdx(0);
    await generate();
  };

  return (
    <Grid
      container
      size={12}
      spacing={2}
      justifyContent="center"
      alignItems="start"
      padding={2}
      sx={{ maxHeight: "100%", overflowY: "auto", scrollbarWidth: "thin" }}
    >
      <Paper
        variant="outlined"
        sx={{ p: 2, width: "100%", maxWidth: "60rem", borderRadius: 2 }}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography variant="h6">AI Coach</Typography>
          <Button
            variant="contained"
            onClick={generateCoach}
            disabled={loading || !gameEval}
            startIcon={
              loading ? (
                <CircularProgress size={16} />
              ) : (
                <Icon icon="mdi:robot-outline" height={18} />
              )
            }
          >
            {gameEval ? "Review my game" : "Analyse first with engine"}
          </Button>
        </Stack>

        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}

        {data && (
          <>
            <Divider sx={{ my: 2 }} />

            <Box>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 0.5 }}
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  Review
                </Typography>
                <Button
                  size="small"
                  onClick={() => speak(`${data.summary} ${data.gameCritique}`)}
                  startIcon={
                    <Icon
                      icon={isSpeaking ? "mdi:volume-off" : "mdi:volume-high"}
                      height={18}
                    />
                  }
                >
                  {isSpeaking ? "Stop" : "Speak review"}
                </Button>
              </Stack>

              <Typography variant="subtitle2" color="text.secondary">
                Summary
              </Typography>
              <Typography>{data.summary}</Typography>

              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ mt: 2 }}
              >
                General critique
              </Typography>
              <Typography>{data.gameCritique}</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
                Move by move
              </Typography>
              <Grid container spacing={1}>
                {data.moves.map((m, idx) => {
                  const classification = m.classification as MoveClassification;
                  const color = CLASSIFICATION_COLORS[classification];
                  return (
                    <Grid
                      size={{ xs: 12, sm: 6 }}
                      key={`${m.moveNumber}-${m.color}`}
                      onClick={() => {
                        setCurrentIdx(idx);
                        goToMove(idx + 1, game);
                      }}
                      sx={{
                        cursor: "pointer",
                        borderRadius: 1,
                        border: 1,
                        borderColor:
                          currentIdx === idx ? "primary.main" : "divider",
                        p: 1,
                        backgroundColor:
                          currentIdx === idx ? "action.hover" : "transparent",
                      }}
                    >
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          {m.moveNumber}.{m.color === "w" ? "" : ".."}
                        </Typography>
                        {color && (
                          <Image
                            src={`/icons/${classification}.png`}
                            alt="classification"
                            width={14}
                            height={14}
                          />
                        )}
                        <Typography
                          variant="body2"
                          fontWeight="bold"
                          sx={{
                            textDecoration:
                              m.color === "w" ? "none" : "underline",
                          }}
                        >
                          {m.san}
                        </Typography>
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakMove(m.moveNumber);
                          }}
                        >
                          <Icon icon="mdi:volume-high" height={16} />
                        </Button>
                      </Stack>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {m.comment}
                      </Typography>
                      {m.recommendation && (
                        <Typography
                          variant="body2"
                          color="primary"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          Better: {m.recommendation}
                        </Typography>
                      )}
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </>
        )}

        {!data && !error && (
          <Typography color="text.secondary" sx={{ mt: 2 }}>
            Analyse your game with the engine, then press “Review my game” to
            get a spoken analysis from your AI coach.
          </Typography>
        )}
      </Paper>
    </Grid>
  );
}
