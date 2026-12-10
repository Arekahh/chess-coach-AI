export interface CoachMoveAnalysis {
  moveNumber: number;
  color: "w" | "b";
  san: string;
  classification: string;
  evaluation: string;
  comment: string;
  recommendation?: string;
}

export interface CoachResponse {
  summary: string;
  gameCritique: string;
  moves: CoachMoveAnalysis[];
}
