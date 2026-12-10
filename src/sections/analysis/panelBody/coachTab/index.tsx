import { Grid2 as Grid, Grid2Props as GridProps } from "@mui/material";
import CoachCoach from "./coachCoach";

export default function CoachTab(props: GridProps) {
  return (
    <Grid
      container
      justifyContent="center"
      alignItems="start"
      size={12}
      flexGrow={1}
      {...props}
      sx={
        props.hidden ? { display: "none" } : { overflow: "hidden", ...props.sx }
      }
    >
      <CoachCoach />
    </Grid>
  );
}
